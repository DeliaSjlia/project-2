// Restores the exercise content in Firestore from a backup made by content:export.
//
//   npm run content:restore:check                    compare only, write nothing
//   npm run content:restore                          write content-backup/exercise-content.json
//   npm run content:restore -- --file <backup.json>  another backup
//   add --delete-extra to also delete documents that are not in the backup
//
// Only documents that differ from the backup are written. Documents that exist in
// Firestore but not in the backup (e.g. added after the export) are kept and
// listed, unless --delete-extra is given.

import { readFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { EXERCISE_ITEMS, LEARNING_GROUPS } from "../src/utils/exerciseContent.js";
import { compareDocuments, validateBackup, warnAboutGaps } from "./lib/contentChanges.mjs";
import { connectToFirestore, fail, readAll } from "./lib/firebaseAdmin.mjs";

const BATCH_LIMIT = 500;
const USAGE = "Usage: npm run content:restore[:check] [-- --file <backup.json>] [--delete-extra]";

let values;
try {
  ({ values } = parseArgs({
    options: {
      file: { type: "string", default: "content-backup/exercise-content.json" },
      "dry-run": { type: "boolean" },
      "delete-extra": { type: "boolean" },
    },
  }));
} catch (error) {
  fail(`${error.message}\n\n${USAGE}`);
}
const dryRun = values["dry-run"];
const deleteExtra = values["delete-extra"];

let backup;
try {
  backup = JSON.parse(readFileSync(values.file, "utf8"));
} catch (error) {
  fail(`Could not read ${values.file}: ${error.message}`);
}
const problems = validateBackup(backup);
if (problems.length > 0) {
  fail(`The backup ${values.file} is invalid, nothing was restored:\n  - ${problems.join("\n  - ")}`);
}
warnAboutGaps(backup);

const db = connectToFirestore();
console.log(`Backup:  ${values.file}`);

const plans = [];
for (const [collectionName, wanted] of [
  [LEARNING_GROUPS, backup.learningGroups],
  [EXERCISE_ITEMS, backup.exerciseItems],
]) {
  const comparison = compareDocuments(wanted, await readAll(db, collectionName));
  plans.push({ collectionName, ...comparison });

  const { created, changed, unchanged, extra } = comparison;
  console.log(
    `\n${collectionName}: ${created.length} to create, ${changed.length} to overwrite, ` +
      `${unchanged.length} unchanged, ${extra.length} not in the backup`,
  );
  if (created.length > 0) console.log(`  create:    ${created.map(({ id }) => id).join(", ")}`);
  if (changed.length > 0) console.log(`  overwrite: ${changed.map(({ id }) => id).join(", ")}`);
  if (extra.length > 0) {
    console.log(`  ${deleteExtra ? "delete" : "keep"}:      ${extra.join(", ")}`);
  }
}

if (dryRun) {
  console.log("\nCheck only: nothing was written.");
  process.exit(0);
}

const operations = plans.flatMap(({ collectionName, created, changed, extra }) => [
  ...[...created, ...changed].map(({ id, data }) => (batch) => batch.set(db.collection(collectionName).doc(id), data)),
  ...(deleteExtra ? extra.map((id) => (batch) => batch.delete(db.collection(collectionName).doc(id))) : []),
]);

for (let start = 0; start < operations.length; start += BATCH_LIMIT) {
  const batch = db.batch();
  for (const apply of operations.slice(start, start + BATCH_LIMIT)) apply(batch);
  await batch.commit();
}
console.log(`\n✔ Restore finished: ${operations.length} document(s) written or deleted.`);
