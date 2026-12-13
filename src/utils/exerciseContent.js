// Exercise content as stored in Firestore and as used by the exercise pages.
//
// Firestore:
//   learningGroups/{groupId}  title, difficulty, sourceLanguage, targetLanguage, order
//   exerciseItems/{itemId}    type, groupId, sourceLanguage, targetLanguage, order
//                             + the fields of that type (see requiredItemFields)
//
// App (one language): { groups, vocabulary, translations, missingWords }

import { learningDifficulties } from "../data/learningDifficulties.js";
import { containsKanji, getMissingWordReading } from "./japaneseReading.js";

export const LEARNING_GROUPS = "learningGroups";
export const EXERCISE_ITEMS = "exerciseItems";

// Item type in Firestore → list name in the app's content object.
export const contentListByType = {
  vocabulary: "vocabulary",
  translation: "translations",
  missingWord: "missingWords",
};

const requiredGroupFields = ["title", "difficulty", "sourceLanguage", "targetLanguage"];
const requiredItemFields = {
  vocabulary: ["sourceText", "targetText"],
  translation: ["prompt", "acceptedAnswers"],
  missingWord: ["hint", "acceptedAnswers"],
};
// Text around the gap: must exist, but may be empty (gap at the start or end).
const requiredTextFields = {
  vocabulary: [],
  translation: [],
  missingWord: ["before", "after"],
};
// Japanese extras; any language may leave them out.
const optionalItemFields = {
  vocabulary: ["hiragana"],
  translation: ["acceptedRomaji", "hiragana"],
  missingWord: ["acceptedRomaji", "hiragana", "hiraganaBefore", "hiraganaAfter"],
};

// The content fields an item of this type may have (without id, groupId and the
// fields the import derives: type, languages, order).
export function contentFieldsOf(type) {
  return [...requiredItemFields[type], ...requiredTextFields[type], ...optionalItemFields[type]];
}

const byOrder = (a, b) => a.order - b.order;

function stripStorageFields(entry) {
  const { type, order, ...rest } = entry;
  void type;
  void order;
  return rest;
}

// Turns the Firestore documents of one language back into the app's shape.
// Entries are plain objects: { id, ...documentData }.
export function toExerciseContent(groupEntries, itemEntries) {
  const content = {
    groups: [...groupEntries].sort(byOrder).map(stripStorageFields),
  };

  for (const [type, list] of Object.entries(contentListByType)) {
    content[list] = itemEntries
      .filter((item) => item.type === type)
      .sort(byOrder)
      .map(stripStorageFields);
  }

  return content;
}

function isFilled(value) {
  if (Array.isArray(value)) return value.length > 0 && value.every(isFilled);
  return typeof value === "string" && value.trim() !== "";
}

// Lists everything that would make the content unusable. An empty list means valid.
export function validateExerciseContent(contentByLanguage) {
  const problems = [];
  const seenIds = new Set();

  function checkId(id, label) {
    if (!/^[a-zA-Z0-9_-]{1,100}$/.test(id ?? "")) problems.push(`${label}: invalid ID "${id}"`);
    else if (seenIds.has(id)) problems.push(`${label}: duplicate ID "${id}"`);
    seenIds.add(id);
  }

  for (const [language, content] of Object.entries(contentByLanguage)) {
    const groupsById = new Map();

    for (const group of content.groups) {
      checkId(group.id, `group ${group.id}`);
      groupsById.set(group.id, group);
      for (const field of requiredGroupFields) {
        if (!isFilled(group[field])) problems.push(`group ${group.id}: missing ${field}`);
      }
      if (group.targetLanguage !== language) {
        problems.push(`group ${group.id}: listed under "${language}" but targets "${group.targetLanguage}"`);
      }
    }

    for (const [type, list] of Object.entries(contentListByType)) {
      for (const item of content[list] ?? []) {
        const label = `${type} ${item.id}`;
        checkId(item.id, label);
        if (!groupsById.has(item.groupId)) {
          problems.push(`${label}: group "${item.groupId}" does not exist in "${language}"`);
        }
        for (const field of requiredItemFields[type]) {
          if (!isFilled(item[field])) problems.push(`${label}: missing ${field}`);
        }
        for (const field of requiredTextFields[type]) {
          if (typeof item[field] !== "string") problems.push(`${label}: missing ${field}`);
        }
        if (item.targetLanguage && item.targetLanguage !== language) {
          problems.push(`${label}: listed under "${language}" but targets "${item.targetLanguage}"`);
        }
        if (language === "ja") problems.push(...checkJapaneseItem(type, item, label));
      }
    }
  }

  return problems;
}

// The full solution text, the one that needs a reading when it contains kanji.
function solutionOf(type, item) {
  const firstAnswer = Array.isArray(item.acceptedAnswers) ? item.acceptedAnswers[0] ?? "" : "";
  if (type === "vocabulary") return item.targetText ?? "";
  if (type === "translation") return firstAnswer;
  return `${item.before ?? ""}${firstAnswer}${item.after ?? ""}`;
}

// Japanese items can be answered in Romaji and show a reading for every kanji.
function checkJapaneseItem(type, item, label) {
  const problems = [];

  if (type !== "vocabulary" && !isFilled(item.acceptedRomaji)) {
    problems.push(`${label}: missing acceptedRomaji`);
  }
  if (containsKanji(solutionOf(type, item)) && !isFilled(item.hiragana)) {
    problems.push(`${label}: contains kanji, so it needs a hiragana reading`);
  }
  for (const field of ["hiragana", "hiraganaBefore", "hiraganaAfter"]) {
    if (typeof item[field] === "string" && containsKanji(item[field])) {
      problems.push(`${label}: ${field} must not contain kanji`);
    }
  }
  if (type === "missingWord" && containsKanji(`${item.before ?? ""}${item.after ?? ""}`)) {
    if (getMissingWordReading(item) === null) {
      problems.push(`${label}: kanji around the gap, so it needs hiraganaBefore and hiraganaAfter`);
    }
  }

  return problems;
}

// Lists what learners would miss, without making the content invalid: groups
// without items of a type (they are hidden in that exercise) and difficulties
// without any group. Shown as warnings by content:export and content:restore.
export function findContentGaps(contentByLanguage) {
  const gaps = [];

  for (const [language, content] of Object.entries(contentByLanguage)) {
    for (const difficulty of learningDifficulties) {
      if (!content.groups.some((group) => group.difficulty === difficulty.id)) {
        gaps.push(`"${language}" has no ${difficulty.id} learning group`);
      }
    }
    for (const group of content.groups) {
      const missing = Object.entries(contentListByType)
        .filter(([, list]) => !(content[list] ?? []).some((item) => item.groupId === group.id))
        .map(([type]) => type);
      if (missing.length > 0) gaps.push(`group ${group.id} has no ${missing.join(", ")} items`);
    }
  }

  return gaps;
}
