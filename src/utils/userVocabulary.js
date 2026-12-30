// Words a user adds for themselves, stored in users/{userId}/vocabulary/{wordId}:
//   sourceText (German), targetText, targetLanguage, hiragana? (Japanese only), createdAt,
//   updatedAt? (after the first edit)
// The limits here must match the rules for that path in firestore.rules.

import { languages } from "../data/languages.js";
import { containsKanji } from "./japaneseReading.js";

export const maxWordLength = 200;

// An error for the user. fields names the inputs it is about, so a form can mark them.
function wordError(message, fields) {
  return Object.assign(new Error(message), { fields });
}

function getText(value, label, field) {
  const text = typeof value === "string" ? value.trim() : "";
  if (text.length > maxWordLength) {
    throw wordError(`${label}: höchstens ${maxWordLength} Zeichen.`, [field]);
  }
  return text;
}

// Turns form input into the data to store. Throws an error with a message for the user
// and, where it is about inputs, their names in error.fields.
export function getUserWordData({ sourceText, targetText, targetLanguage, hiragana }) {
  const language = languages.find((entry) => entry.code === targetLanguage);
  if (!language) throw new Error("Unbekannte Sprache.");

  const data = {
    sourceText: getText(sourceText, "Deutsch", "sourceText"),
    targetText: getText(targetText, language.label, "targetText"),
    targetLanguage,
  };
  if (!data.sourceText || !data.targetText) {
    const empty = ["sourceText", "targetText"].filter((field) => !data[field]);
    throw wordError(`Bitte fülle die Felder Deutsch und ${language.label} aus.`, empty);
  }

  const reading = targetLanguage === "ja" ? getText(hiragana, "Hiragana", "hiragana") : "";
  if (containsKanji(reading)) {
    throw wordError("Die Lesung in Hiragana darf keine Kanji enthalten.", ["hiragana"]);
  }
  return reading ? { ...data, hiragana: reading } : data;
}

// Turns a stored word into the shape the vocabulary exercise practises.
export function toUserWord(id, { sourceText, targetText, targetLanguage, hiragana }) {
  return {
    id,
    sourceText,
    targetText,
    sourceLanguage: "de",
    targetLanguage,
    ...(hiragana ? { hiragana } : {}),
  };
}

// In the vocabulary exercise, own words are one learning group with a level of its own
// next to the difficulties. It is not in learningDifficulties, because the content
// scripts expect shared learning groups for each of those.
export const ownLevelId = "own";

export function getOwnGroup(targetLanguage) {
  return { id: ownLevelId, title: "Eigene Vokabeln", difficulty: ownLevelId, sourceLanguage: "de", targetLanguage };
}

export function toOwnGroupItems(words) {
  return words.map((word) => ({ ...word, groupId: ownLevelId }));
}
