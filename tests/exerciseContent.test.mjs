import test from 'node:test';
import assert from 'node:assert/strict';
import { mockExerciseContent } from '../src/data/mockExerciseContent.js';
import {
  toExerciseContent,
  toFirestoreDocuments,
  validateExerciseContent,
} from '../src/utils/exerciseContent.js';

// What the app would receive from Firestore: { id, ...data }.
function asEntries(documents) {
  return documents.map(({ id, data }) => ({ id, ...data }));
}

function forLanguage(entries, language) {
  return entries.filter((entry) => entry.targetLanguage === language);
}

test('the content that gets imported into Firestore is valid', () => {
  assert.deepEqual(validateExerciseContent(mockExerciseContent), []);
});

test('every item gets its type, languages and position from the source', () => {
  const { items } = toFirestoreDocuments(mockExerciseContent);
  const translation = items.find((item) => item.id === 'translation-002');

  assert.deepEqual(translation.data, {
    groupId: 'es-beginner-greetings',
    prompt: 'Wie geht es dir?',
    acceptedAnswers: ['¿Cómo estás?', '¿Cómo está usted?'],
    type: 'translation',
    sourceLanguage: 'de',
    targetLanguage: 'es',
    order: 1,
  });
});

test('content loaded back from Firestore matches the source, whatever order Firestore returns', () => {
  const { groups, items } = toFirestoreDocuments(mockExerciseContent);

  for (const [language, source] of Object.entries(mockExerciseContent)) {
    const loaded = toExerciseContent(
      forLanguage(asEntries(groups), language).reverse(),
      forLanguage(asEntries(items), language).reverse(),
    );

    assert.deepEqual(loaded.groups, source.groups, `${language} groups`);
    for (const list of ['vocabulary', 'translations', 'missingWords']) {
      assert.deepEqual(
        loaded[list].map(({ id, groupId }) => ({ id, groupId })),
        source[list].map(({ id, groupId }) => ({ id, groupId })),
        `${language} ${list}`,
      );
      assert.ok(loaded[list].every((item) => !('type' in item) && !('order' in item)));
    }
  }
});

test('broken content is reported instead of imported', () => {
  const broken = {
    es: {
      groups: [{ id: 'es-g', title: 'Gruppe', difficulty: 'beginner', sourceLanguage: 'de', targetLanguage: 'it' }],
      vocabulary: [
        { id: 'es-v', groupId: 'es-g', sourceText: 'Haus', targetText: '' },
        { id: 'es-v', groupId: 'missing-group', sourceText: 'Hund', targetText: 'perro' },
      ],
      translations: [{ id: 'bad id!', groupId: 'es-g', prompt: 'Hallo', acceptedAnswers: [] }],
      missingWords: [{ id: 'es-m', groupId: 'es-g', before: '', hint: 'Hinweis', acceptedAnswers: ['sí'] }],
    },
  };

  assert.deepEqual(validateExerciseContent(broken), [
    'group es-g: listed under "es" but targets "it"',
    'vocabulary es-v: missing targetText',
    'vocabulary es-v: duplicate ID "es-v"',
    'vocabulary es-v: group "missing-group" does not exist in "es"',
    'translation bad id!: invalid ID "bad id!"',
    'translation bad id!: missing acceptedAnswers',
    'missingWord es-m: missing after',
  ]);
});
