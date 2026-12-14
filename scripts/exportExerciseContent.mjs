// Writes all exercise content from Firestore to a JSON file, as a backup.
//
//   npm run content:export                       → content-backup/exercise-content.json
//   npm run content:export -- --out <file.json>  → another file
//
// The file is sorted by ID and field name, so two exports can be compared with
// a plain diff. content-backup/ is ignored by git: the content stays out of the repo.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { parseArgs } from "node:util";
import { EXERCISE_ITEMS, LEARNING_GROUPS } from "../src/utils/exerciseContent.js";
import { toBackup, validateBackup, warnAboutGaps } from "./lib/contentChanges.mjs";
import { connectToFirestore, fail, readAll } from "./lib/firebaseAdmin.mjs";

let values;
try {
  ({ values } = parseArgs({ options: { out: { type: "string" } } }));
} catch (error) {
  fail(`${error.message}\n\nUsage: npm run content:export [-- --out <file.json>]`);
}
const out = values.out ?? "content-backup/exercise-content.json";

const db = connectToFirestore();
const [groups, items] = await Promise.all([readAll(db, LEARNING_GROUPS), readAll(db, EXERCISE_ITEMS)]);

if (groups.length === 0 && items.length === 0) {
  fail("Firestore has no exercise content. The export was not written, so no backup gets overwritten.");
}

const backup = toBackup(groups, items);
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, `${JSON.stringify(backup, null, 2)}\n`);
console.log(`\n✔ Exported ${groups.length} learning groups and ${items.length} exercise items to ${out}`);

// The export is written in any case: a backup of broken content is still a backup.
const problems = validateBackup(backup);
if (problems.length > 0) {
  console.warn(
    `\n⚠ The content in Firestore is invalid; fix it in the Firebase console.` +
      `\n  content:restore refuses this backup until then:\n  - ${problems.join("\n  - ")}`,
  );
} else {
  warnAboutGaps(backup);
}
