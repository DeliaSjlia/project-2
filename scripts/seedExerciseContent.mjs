// Imports the exercise content from src/data into Firestore.
//
//   npm run seed:check   validate and compare with Firestore, write nothing
//   npm run seed         validate and write
//
// Setup and credentials: see docs/exercise-content-firestore.md.
// Writing by ID makes the import repeatable: existing documents are overwritten,
// documents that no longer exist in src/data are only reported, never deleted.

import { applicationDefault, initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { mockExerciseContent } from "../src/data/mockExerciseContent.js";
import {
  EXERCISE_ITEMS,
  LEARNING_GROUPS,
  toFirestoreDocuments,
  validateExerciseContent,
} from "../src/utils/exerciseContent.js";

const dryRun = process.argv.includes("--dry-run");
const BATCH_LIMIT = 500;

function fail(message) {
  console.error(`\n✖ ${message}\n`);
  process.exit(1);
}

if (!process.env.GOOGLE_APPLICATION_CREDENTIALS) {
  fail(
    "GOOGLE_APPLICATION_CREDENTIALS is not set.\n" +
      "  Copy .env.seed.example to .env.seed.local and enter the path to your\n" +
      "  service account key (see docs/exercise-content-firestore.md).",
  );
}

const problems = validateExerciseContent(mockExerciseContent);
if (problems.length > 0) {
  fail(`The content in src/data is invalid, nothing was imported:\n  - ${problems.join("\n  - ")}`);
}

const app = initializeApp({
  credential: applicationDefault(),
  projectId: process.env.FIREBASE_PROJECT_ID || undefined,
});
const db = getFirestore(app);
const { groups, items } = toFirestoreDocuments(mockExerciseContent);

async function findStaleIds(collectionName, documents) {
  const wanted = new Set(documents.map((document) => document.id));
  const existing = await db.collection(collectionName).listDocuments();
  return existing.map((reference) => reference.id).filter((id) => !wanted.has(id));
}

async function write(collectionName, documents) {
  for (let start = 0; start < documents.length; start += BATCH_LIMIT) {
    const batch = db.batch();
    for (const { id, data } of documents.slice(start, start + BATCH_LIMIT)) {
      batch.set(db.collection(collectionName).doc(id), data);
    }
    await batch.commit();
  }
}

console.log(`Project: ${app.options.projectId ?? "(from the service account key)"}`);
console.log(`Content: ${groups.length} learning groups, ${items.length} exercise items`);

const stale = {
  [LEARNING_GROUPS]: await findStaleIds(LEARNING_GROUPS, groups),
  [EXERCISE_ITEMS]: await findStaleIds(EXERCISE_ITEMS, items),
};

if (dryRun) {
  console.log("\nCheck only (--dry-run): nothing was written.");
} else {
  await write(LEARNING_GROUPS, groups);
  await write(EXERCISE_ITEMS, items);
  console.log("\n✔ Import finished.");
}

for (const [collectionName, ids] of Object.entries(stale)) {
  if (ids.length > 0) {
    console.warn(
      `\n⚠ ${ids.length} document(s) in ${collectionName} no longer exist in src/data.` +
        `\n  Delete them in the Firebase console if they are obsolete: ${ids.join(", ")}`,
    );
  }
}
