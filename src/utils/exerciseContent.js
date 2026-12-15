// Exercise content as stored in Firestore and as used by the exercise pages.
//
// Firestore:
//   learningGroups/{groupId}  title, difficulty, sourceLanguage, targetLanguage, order
//   exerciseItems/{itemId}    type, groupId, sourceLanguage, targetLanguage, order
//                             + the fields of that type (see requiredItemFields)
//
// App (one language): { groups, vocabulary, translations, missingWords }

import { learningDifficulties } from "../data/learningDifficulties.js";
import { containsKanji } from "./japaneseReading.js";
import { getClozeParts } from "./clozeExercise.js";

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
  missingWord: ["title", "text"],
};
// Text around the gap: must exist, but may be empty (gap at the start or end).
const requiredTextFields = {
  vocabulary: [],
  translation: [],
  missingWord: [],
};
// Fields with nested values (lists of objects, maps), checked separately.
// missingWord is a cloze text: "text" marks gap N with {{N}}, and
// gaps[N] = { answer, options: [..., answer, ...], readings?: { option: hiragana } }.
const structuredItemFields = {
  vocabulary: [],
  translation: [],
  missingWord: ["gaps"],
};
// Japanese extras; any language may leave them out.
const optionalItemFields = {
  vocabulary: ["hiragana"],
  translation: ["acceptedRomaji", "hiragana"],
  // kanjiReadings: { word in title or text: hiragana }
  missingWord: ["kanjiReadings"],
};

// The content fields an item of this type may have (without id, groupId and the
// fields the import derives: type, languages, order).
export function contentFieldsOf(type) {
  return [
    ...requiredItemFields[type],
    ...requiredTextFields[type],
    ...structuredItemFields[type],
    ...optionalItemFields[type],
  ];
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
        if (type === "missingWord") problems.push(...checkClozeItem(item, label));
        if (item.targetLanguage && item.targetLanguage !== language) {
          problems.push(`${label}: listed under "${language}" but targets "${item.targetLanguage}"`);
        }
        if (language === "ja") problems.push(...checkJapaneseItem(type, item, label));
      }
    }
  }

  return problems;
}

const isPlainObject = (value) => value !== null && typeof value === "object" && !Array.isArray(value);

// A map of readings ({ word: hiragana }) with filled words and readings.
function checkReadings(readings, label, field) {
  if (readings === undefined) return [];
  if (!isPlainObject(readings) || !Object.entries(readings).every(([word, reading]) => isFilled(word) && isFilled(reading))) {
    return [`${label}: ${field} must map words to readings`];
  }
  return [];
}

// A cloze text: one {{N}} per gap, in order, and each gap offers its answer among
// at least two different options.
function checkClozeItem(item, label) {
  if (!Array.isArray(item.gaps) || item.gaps.length === 0) return [`${label}: missing gaps`];

  const problems = [];
  if (typeof item.text === "string") {
    const gapsInText = getClozeParts(item.text)
      .filter((part) => part.gapIndex !== undefined)
      .map((part) => part.gapIndex);
    if (gapsInText.join() !== item.gaps.map((_, index) => index).join()) {
      problems.push(`${label}: text must mark the gaps {{0}} to {{${item.gaps.length - 1}}} once each and in order`);
    }
  }
  item.gaps.forEach((gap, index) => {
    const gapLabel = `${label}: gap ${index}`;
    if (!isPlainObject(gap) || !isFilled(gap.answer)) {
      problems.push(`${gapLabel}: missing answer`);
      return;
    }
    if (!isFilled(gap.options) || gap.options.length < 2) {
      problems.push(`${gapLabel}: needs at least two options`);
    } else {
      if (new Set(gap.options).size !== gap.options.length) problems.push(`${gapLabel}: options must differ`);
      if (!gap.options.includes(gap.answer)) problems.push(`${gapLabel}: options must include the answer`);
    }
    problems.push(...checkReadings(gap.readings, gapLabel, "readings"));
  });
  problems.push(...checkReadings(item.kanjiReadings, label, "kanjiReadings"));
  return problems;
}

// Every kanji in the text has a reading: nothing with kanji is left once the
// words with a reading are taken out (longest first, as the app shows them).
function hasReadingsForAllKanji(text, readings = {}) {
  const words = Object.keys(readings).sort((a, b) => b.length - a.length);
  return !containsKanji(words.reduce((rest, word) => rest.replaceAll(word, ""), text));
}

function readingsWithKanji(readings = {}) {
  return Object.values(readings).filter((reading) => typeof reading === "string" && containsKanji(reading));
}

// Japanese items can be answered in Romaji and show a reading for every kanji.
function checkJapaneseItem(type, item, label) {
  const problems = [];

  if (type === "missingWord") {
    if (!isPlainObject(item.kanjiReadings ?? {}) || !Array.isArray(item.gaps)) return problems;
    if (!hasReadingsForAllKanji(`${item.title ?? ""} ${item.text ?? ""}`, item.kanjiReadings)) {
      problems.push(`${label}: kanji in title or text without an entry in kanjiReadings`);
    }
    if (readingsWithKanji(item.kanjiReadings).length > 0) {
      problems.push(`${label}: kanjiReadings must not contain kanji`);
    }
    item.gaps.forEach((gap, index) => {
      if (!isPlainObject(gap) || !Array.isArray(gap.options) || !isPlainObject(gap.readings ?? {})) return;
      for (const option of gap.options) {
        if (typeof option === "string" && containsKanji(option) && !isFilled(gap.readings?.[option])) {
          problems.push(`${label}: gap ${index}: option "${option}" contains kanji, so it needs a reading`);
        }
      }
      if (readingsWithKanji(gap.readings).length > 0) {
        problems.push(`${label}: gap ${index}: readings must not contain kanji`);
      }
    });
    return problems;
  }

  const solution = type === "vocabulary" ? item.targetText ?? "" : item.acceptedAnswers?.[0] ?? "";
  if (type === "translation" && !isFilled(item.acceptedRomaji)) {
    problems.push(`${label}: missing acceptedRomaji`);
  }
  if (typeof solution === "string" && containsKanji(solution) && !isFilled(item.hiragana)) {
    problems.push(`${label}: contains kanji, so it needs a hiragana reading`);
  }
  if (typeof item.hiragana === "string" && containsKanji(item.hiragana)) {
    problems.push(`${label}: hiragana must not contain kanji`);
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
