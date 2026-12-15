// Fixed exercise content for the tests, in the format of content:export.
// A frozen copy: the real content lives in Firestore and grows independently,
// so tests that rely on specific IDs or counts keep working.
import { readFileSync } from 'node:fs';
import { backupToContentByLanguage } from '../../scripts/lib/contentChanges.mjs';
import { toExerciseContent } from '../../src/utils/exerciseContent.js';

export const fixtureBackup = JSON.parse(
  readFileSync(new URL('./exerciseContent.json', import.meta.url), 'utf8'),
);

// As the app gets it per language: { es: { groups, vocabulary, translations, missingWords }, ... }
export const exerciseContent = backupToContentByLanguage(fixtureBackup);

// The learning groups of all languages, in their display order.
export const learningGroups = toExerciseContent(fixtureBackup.learningGroups, []).groups;
