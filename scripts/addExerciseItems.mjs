// Adds new exercise items to Firestore without changing any existing document.
//
//   npm run content:add -- --type vocabulary --group es-beginner-food \
//     --sourceText "das Haus" --targetText "la casa"
//   npm run content:add -- --file new-items.json      several items from a JSON file
//                                                     (the only way for missingWord cloze texts)
//   add --dry-run to check and preview, nothing is written
//
// ID and order are taken from the existing content (next number, end of the
// list), languages from the learning group. Items are written with create(),
// all in one batch: if any ID exists already, nothing is written.

import { readFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { EXERCISE_ITEMS, LEARNING_GROUPS } from "../src/utils/exerciseContent.js";
import {
  FILE_ONLY_TYPES,
  FLAG_TYPES,
  LIST_FIELDS,
  TEXT_FIELDS,
  itemFromFlags,
  prepareNewItems,
} from "./lib/contentChanges.mjs";
import { connectToFirestore, fail, readAll } from "./lib/firebaseAdmin.mjs";

const BATCH_LIMIT = 500;
const USAGE = `Usage:
  npm run content:add -- --type <${FLAG_TYPES.join("|")}> --group <learning group ID> [fields] [--id <ID>] [--dry-run]
  npm run content:add -- --file <items.json> [--dry-run]

Fields: ${TEXT_FIELDS.map((field) => `--${field}`).join(" ")}
Lists (repeat the flag for each answer): ${LIST_FIELDS.map((field) => `--${field}`).join(" ")}
${FILE_ONLY_TYPES.join(", ")} items (cloze texts) only with --file, see docs/exercise-content-firestore.md`;

let values;
try {
  ({ values } = parseArgs({
    options: {
      type: { type: "string" },
      group: { type: "string" },
      id: { type: "string" },
      file: { type: "string" },
      "dry-run": { type: "boolean" },
      ...Object.fromEntries(TEXT_FIELDS.map((field) => [field, { type: "string" }])),
      ...Object.fromEntries(LIST_FIELDS.map((field) => [field, { type: "string", multiple: true }])),
    },
  }));
} catch (error) {
  fail(`${error.message}\n\n${USAGE}`);
}

let newItems;
if (values.file) {
  const { file, "dry-run": _dryRun, ...rest } = values;
  void _dryRun;
  if (Object.keys(rest).length > 0) fail(`Use either --file or the item flags, not both.\n\n${USAGE}`);
  try {
    const parsed = JSON.parse(readFileSync(file, "utf8"));
    newItems = Array.isArray(parsed) ? parsed : [parsed];
  } catch (error) {
    fail(`Could not read ${file}: ${error.message}`);
  }
} else if (FILE_ONLY_TYPES.includes(values.type)) {
  fail(`A ${values.type} item can only be added with --file.\n\n${USAGE}`);
} else if (values.type || values.group) {
  newItems = [itemFromFlags(values)];
} else {
  fail(USAGE);
}

if (newItems.length === 0) fail("There is nothing to add.");
if (newItems.length > BATCH_LIMIT) fail(`At most ${BATCH_LIMIT} items per run, got ${newItems.length}.`);

const db = connectToFirestore();
const [groups, items] = await Promise.all([readAll(db, LEARNING_GROUPS), readAll(db, EXERCISE_ITEMS)]);
const { documents, problems } = prepareNewItems(newItems, { groups, items });

if (problems.length > 0) {
  fail(`Nothing was added:\n  - ${problems.join("\n  - ")}`);
}

for (const { id, data } of documents) {
  console.log(`\n+ ${EXERCISE_ITEMS}/${id}\n${JSON.stringify(data, null, 2)}`);
}

if (values["dry-run"]) {
  console.log(`\nCheck only (--dry-run): ${documents.length} item(s) would be added, nothing was written.`);
  process.exit(0);
}

const batch = db.batch();
for (const { id, data } of documents) {
  batch.create(db.collection(EXERCISE_ITEMS).doc(id), data);
}
try {
  await batch.commit();
} catch (error) {
  // 6 = ALREADY_EXISTS: someone added the same ID since the content was read.
  if (error.code === 6) fail(`An ID was taken in the meantime, nothing was added. Run the command again.`);
  throw error;
}
console.log(`\n✔ Added ${documents.length} item(s). Users see them after reloading the app.`);
