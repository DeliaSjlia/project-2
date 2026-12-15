// Shared setup of the content scripts (add, export, restore): credentials and Admin SDK.
// See docs/exercise-content-firestore.md for the key file and .env.content.local.

import { applicationDefault, initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

export function fail(message) {
  console.error(`\n✖ ${message}\n`);
  process.exit(1);
}

export function connectToFirestore() {
  if (!process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    fail(
      "GOOGLE_APPLICATION_CREDENTIALS is not set.\n" +
        "  Copy .env.content.example to .env.content.local and enter the path to your\n" +
        "  service account key (see docs/exercise-content-firestore.md).",
    );
  }

  const app = initializeApp({
    credential: applicationDefault(),
    projectId: process.env.FIREBASE_PROJECT_ID || undefined,
  });
  console.log(`Project: ${app.options.projectId ?? "(from the service account key)"}`);
  return getFirestore(app);
}

// All documents of a collection as plain objects: { id, ...data }.
export async function readAll(db, collectionName) {
  const snapshot = await db.collection(collectionName).get();
  return snapshot.docs.map((entry) => ({ id: entry.id, ...entry.data() }));
}
