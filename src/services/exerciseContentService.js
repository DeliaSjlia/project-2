import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "../firebase.js";
import {
  EXERCISE_ITEMS,
  LEARNING_GROUPS,
  toExerciseContent,
} from "../utils/exerciseContent.js";

// Content rarely changes, so each language is loaded once per visit.
const cache = new Map();

async function loadEntries(collectionName, language) {
  const snapshot = await getDocs(
    query(collection(db, collectionName), where("targetLanguage", "==", language)),
  );
  return snapshot.docs.map((entry) => ({ id: entry.id, ...entry.data() }));
}

async function fetchExerciseContent(language) {
  const [groups, items] = await Promise.all([
    loadEntries(LEARNING_GROUPS, language),
    loadEntries(EXERCISE_ITEMS, language),
  ]);

  if (groups.length === 0) {
    throw new Error(`Für die Sprache "${language}" gibt es noch keine Übungen.`);
  }

  return toExerciseContent(groups, items);
}

export function loadExerciseContent(language) {
  if (!cache.has(language)) {
    const loading = fetchExerciseContent(language);
    // A failed load must not stick: the next call tries again.
    loading.catch(() => cache.delete(language));
    cache.set(language, loading);
  }
  return cache.get(language);
}
