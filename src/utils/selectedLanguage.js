import { mockExerciseContent } from "../data/mockExerciseContent.js";

const STORAGE_KEY = "selectedLanguage";
const DEFAULT_LANGUAGE = "es";

function isAvailable(language) {
  return Object.hasOwn(mockExerciseContent, language);
}

// The learner's language survives page changes and reloads, like the theme.
export function loadSelectedLanguage(storage = globalThis.localStorage) {
  const saved = storage?.getItem(STORAGE_KEY);
  return isAvailable(saved) ? saved : DEFAULT_LANGUAGE;
}

export function saveSelectedLanguage(language, storage = globalThis.localStorage) {
  if (isAvailable(language)) {
    storage?.setItem(STORAGE_KEY, language);
  }
}
