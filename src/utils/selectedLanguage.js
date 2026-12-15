import { languages } from "../data/languages.js";

const STORAGE_KEY = "selectedLanguage";
const DEFAULT_LANGUAGE = "es";

// The languages the app offers; their content is loaded from Firestore.
export function isAvailableLanguage(language) {
  return languages.some((entry) => entry.code === language);
}

// The learner's language survives page changes and reloads, like the theme.
export function loadSelectedLanguage(storage = globalThis.localStorage) {
  const saved = storage?.getItem(STORAGE_KEY);
  return isAvailableLanguage(saved) ? saved : DEFAULT_LANGUAGE;
}

export function saveSelectedLanguage(language, storage = globalThis.localStorage) {
  if (isAvailableLanguage(language)) {
    storage?.setItem(STORAGE_KEY, language);
  }
}
