// Words a user adds for themselves, stored in users/{userId}/vocabulary/{wordId}:
//   sourceText (German), targetText, targetLanguage, hiragana? (Japanese only), createdAt,
//   updatedAt? (after the first edit)
// The limits here must match the rules for that path in firestore.rules.

import { languages } from "../data/languages.js";
import { containsKanji } from "./japaneseReading.js";

export const maxWordLength = 200;

function getText(value, label) {
  const text = typeof value === "string" ? value.trim() : "";
  if (text.length > maxWordLength) {
    throw new Error(`${label}: höchstens ${maxWordLength} Zeichen.`);
  }
  return text;
}

// Turns form input into the data to store. Throws an error with a message for the user.
export function getUserWordData({ sourceText, targetText, targetLanguage, hiragana }) {
  const language = languages.find((entry) => entry.code === targetLanguage);
  if (!language) throw new Error("Unbekannte Sprache.");

  const data = {
    sourceText: getText(sourceText, "Deutsch"),
    targetText: getText(targetText, language.label),
    targetLanguage,
  };
  if (!data.sourceText || !data.targetText) {
    throw new Error(`Bitte fülle die Felder Deutsch und ${language.label} aus.`);
  }

  const reading = targetLanguage === "ja" ? getText(hiragana, "Hiragana") : "";
  if (containsKanji(reading)) {
    throw new Error("Die Lesung in Hiragana darf keine Kanji enthalten.");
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
