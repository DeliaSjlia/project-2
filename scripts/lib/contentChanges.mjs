// Pure logic of the content scripts, kept apart from Firestore so it can be tested.

import {
  contentFieldsOf,
  contentListByType,
  findContentGaps,
  toExerciseContent,
  validateExerciseContent,
} from "../../src/utils/exerciseContent.js";

export const ITEM_TYPES = Object.keys(contentListByType);
// Cloze texts (gaps with options and readings) do not fit on the command line:
// they are added from a JSON file (--file) only.
export const FILE_ONLY_TYPES = ["missingWord"];
export const FLAG_TYPES = ITEM_TYPES.filter((type) => !FILE_ONLY_TYPES.includes(type));
export const LIST_FIELDS = ["acceptedAnswers", "acceptedRomaji"];
export const TEXT_FIELDS = [
  ...new Set(FLAG_TYPES.flatMap(contentFieldsOf).filter((field) => !LIST_FIELDS.includes(field))),
];

// Used when a language has no item of this type yet.
const idPrefixByType = { vocabulary: "v", translation: "t", missingWord: "m" };

const sameList = (type, language) => (item) =>
  item.type === type && item.targetLanguage === language;

// Continues the ID sequence of this language and type, e.g. "it-v-024" → "it-v-025".
export function nextItemId(items, type, language, takenIds) {
  const numbered = items
    .filter(sameList(type, language))
    .map((item) => item.id.match(/^(.*?)(\d+)$/))
    .filter(Boolean);

  const countByPrefix = new Map();
  for (const [, prefix] of numbered) countByPrefix.set(prefix, (countByPrefix.get(prefix) ?? 0) + 1);
  const [prefix] = [...countByPrefix].sort((a, b) => b[1] - a[1])[0] ?? [
    `${language}-${idPrefixByType[type]}-`,
  ];

  const ofPrefix = numbered.filter((match) => match[1] === prefix);
  const width = Math.max(3, ...ofPrefix.map((match) => match[2].length));
  let number = Math.max(0, ...ofPrefix.map((match) => Number(match[2]))) + 1;

  let id;
  do {
    id = `${prefix}${String(number++).padStart(width, "0")}`;
  } while (takenIds.has(id));
  return id;
}

// New items go to the end of their list (same language and type).
export function nextItemOrder(items, type, language) {
  return Math.max(-1, ...items.filter(sameList(type, language)).map((item) => item.order ?? -1)) + 1;
}

// Turns new items ({ type, groupId, id?, ...content fields }) into Firestore
// documents next to the existing content ({ id, ...data } entries). Nothing is
// changed in the existing content: new items get a free ID and the next order.
export function prepareNewItems(newItems, { groups, items }) {
  const problems = [];
  const documents = [];
  const known = [...items];
  const takenIds = new Set([...groups, ...items].map((entry) => entry.id));

  newItems.forEach((newItem, index) => {
    const { type, groupId, id: givenId, ...fields } = newItem ?? {};
    const label = `new item ${index + 1}${givenId ? ` (${givenId})` : ""}`;

    if (!ITEM_TYPES.includes(type)) {
      problems.push(`${label}: type must be one of ${ITEM_TYPES.join(", ")}, got "${type}"`);
      return;
    }
    const group = groups.find((entry) => entry.id === groupId);
    if (!group) {
      problems.push(`${label}: learning group "${groupId}" does not exist`);
      return;
    }
    const allowed = contentFieldsOf(type);
    const unknown = Object.keys(fields).filter((field) => !allowed.includes(field));
    if (unknown.length > 0) {
      problems.push(`${label}: unknown field(s) ${unknown.join(", ")}; a ${type} may have ${allowed.join(", ")}`);
      return;
    }
    if (givenId && takenIds.has(givenId)) {
      problems.push(`${label}: ID "${givenId}" already exists`);
      return;
    }

    const language = group.targetLanguage;
    const id = givenId || nextItemId(known, type, language, takenIds);
    const content = { groups: [group], vocabulary: [], translations: [], missingWords: [] };
    content[contentListByType[type]] = [{ id, groupId, ...fields }];
    const invalid = validateExerciseContent({ [language]: content });
    if (invalid.length > 0) {
      problems.push(...invalid);
      return;
    }

    const data = {
      groupId,
      ...fields,
      type,
      sourceLanguage: group.sourceLanguage,
      targetLanguage: language,
      order: nextItemOrder(known, type, language),
    };
    documents.push({ id, data });
    known.push({ id, ...data });
    takenIds.add(id);
  });

  return { documents, problems };
}

// Reads one item from the command line flags of content:add (util.parseArgs values).
export function itemFromFlags(values) {
  const item = { type: values.type, groupId: values.group };
  if (values.id) item.id = values.id;
  for (const field of [...TEXT_FIELDS, ...LIST_FIELDS]) {
    if (values[field] !== undefined) item[field] = values[field];
  }
  return item;
}

function sortKeys(value) {
  if (Array.isArray(value)) return value.map(sortKeys);
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.keys(value)
        .sort()
        .map((key) => [key, sortKeys(value[key])]),
    );
  }
  return value;
}

// The backup file: sorted by ID and by field name, so git diffs show only real changes.
export function toBackup(groups, items) {
  const byId = (a, b) => a.id.localeCompare(b.id);
  return {
    learningGroups: [...groups].sort(byId).map(sortKeys),
    exerciseItems: [...items].sort(byId).map(sortKeys),
  };
}

// The content of a backup in the app's shape, per language: { es: { groups, vocabulary, ... } }.
export function backupToContentByLanguage({ learningGroups, exerciseItems }) {
  const languages = new Set([...learningGroups, ...exerciseItems].map((entry) => entry.targetLanguage));
  return Object.fromEntries(
    [...languages].map((language) => [
      language,
      toExerciseContent(
        learningGroups.filter((group) => group.targetLanguage === language),
        exerciseItems.filter((item) => item.targetLanguage === language),
      ),
    ]),
  );
}

// Lists everything that would make a backup unsafe to restore. Empty means valid.
export function validateBackup(backup) {
  if (!Array.isArray(backup?.learningGroups) || !Array.isArray(backup?.exerciseItems)) {
    return ["not a backup: learningGroups and exerciseItems must be lists"];
  }

  const problems = [];
  for (const [kind, entries] of [["group", backup.learningGroups], ["item", backup.exerciseItems]]) {
    for (const entry of entries) {
      const label = `${kind} ${entry?.id}`;
      if (typeof entry?.targetLanguage !== "string") problems.push(`${label}: missing targetLanguage`);
      if (typeof entry?.order !== "number") problems.push(`${label}: missing order`);
      if (kind === "item" && !ITEM_TYPES.includes(entry?.type)) problems.push(`${label}: unknown type "${entry?.type}"`);
    }
  }
  if (problems.length > 0) return problems;

  return validateExerciseContent(backupToContentByLanguage(backup));
}

// Prints the gaps of a valid backup (see findContentGaps) as warnings.
export function warnAboutGaps(backup) {
  const gaps = findContentGaps(backupToContentByLanguage(backup));
  if (gaps.length > 0) {
    console.warn(`\n⚠ Learners will miss some content:\n  - ${gaps.join("\n  - ")}`);
  }
}

const sameData =(a, b) => JSON.stringify(sortKeys(a)) === JSON.stringify(sortKeys(b));

// What restoring `wanted` would do to `current` (both lists of { id, ...data }).
export function compareDocuments(wanted, current) {
  const currentById = new Map(current.map(({ id, ...data }) => [id, data]));
  const wantedIds = new Set(wanted.map((entry) => entry.id));
  const result = { created: [], changed: [], unchanged: [], extra: [] };

  for (const { id, ...data } of wanted) {
    if (!currentById.has(id)) result.created.push({ id, data });
    else if (!sameData(data, currentById.get(id))) result.changed.push({ id, data });
    else result.unchanged.push({ id, data });
  }
  result.extra = current.map((entry) => entry.id).filter((id) => !wantedIds.has(id));
  return result;
}
