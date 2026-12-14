import test from 'node:test';
import assert from 'node:assert/strict';
import { exerciseContent, fixtureBackup } from './fixtures/exerciseContent.js';
import { findContentGaps, toExerciseContent, validateExerciseContent } from '../src/utils/exerciseContent.js';

test('the test fixture is valid content', () => {
  assert.deepEqual(validateExerciseContent(exerciseContent), []);
});

test('items loaded from Firestore lose the storage fields type and order', () => {
  const translation = exerciseContent.es.translations.find((item) => item.id === 'translation-002');

  assert.deepEqual(translation, {
    id: 'translation-002',
    groupId: 'es-beginner-greetings',
    prompt: 'Wie geht es dir?',
    acceptedAnswers: ['¿Cómo estás?', '¿Cómo está usted?'],
    sourceLanguage: 'de',
    targetLanguage: 'es',
  });
});

test('content is sorted by order, whatever order Firestore returns', () => {
  const groups = fixtureBackup.learningGroups.filter((group) => group.targetLanguage === 'ja');
  const items = fixtureBackup.exerciseItems.filter((item) => item.targetLanguage === 'ja');
  const loaded = toExerciseContent([...groups].reverse(), [...items].reverse());
  const idsByOrder = (entries) => [...entries].sort((a, b) => a.order - b.order).map((entry) => entry.id);

  assert.deepEqual(loaded.groups.map((group) => group.id), idsByOrder(groups));
  assert.deepEqual(
    loaded.vocabulary.map((item) => item.id),
    idsByOrder(items.filter((item) => item.type === 'vocabulary')),
  );
  assert.equal(loaded.vocabulary[0].id, 'ja-v-001');
  for (const list of ['vocabulary', 'translations', 'missingWords']) {
    assert.ok(loaded[list].every((item) => !('type' in item) && !('order' in item)), list);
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
      missingWords: [{ id: 'es-m', groupId: 'es-g', text: 'Digo {{0}}.', gaps: [] }],
    },
  };

  assert.deepEqual(validateExerciseContent(broken), [
    'group es-g: listed under "es" but targets "it"',
    'vocabulary es-v: missing targetText',
    'vocabulary es-v: duplicate ID "es-v"',
    'vocabulary es-v: group "missing-group" does not exist in "es"',
    'translation bad id!: invalid ID "bad id!"',
    'translation bad id!: missing acceptedAnswers',
    'missingWord es-m: missing title',
    'missingWord es-m: missing gaps',
  ]);
});

test('a cloze text marks each gap once and in order, and each gap offers its answer', () => {
  const group = { id: 'it-g', title: 'Gruppe', difficulty: 'beginner', sourceLanguage: 'de', targetLanguage: 'it' };
  const cloze = (id, fields) => ({ id, groupId: 'it-g', title: 'Al bar', ...fields });
  const content = {
    it: {
      groups: [group], vocabulary: [], translations: [],
      missingWords: [
        cloze('it-ok', { text: 'Un {{0}} e un {{1}}.', gaps: [{ answer: 'caffè', options: ['caffè', 'pane'] }, { answer: 'cornetto', options: ['tè', 'cornetto'] }] }),
        cloze('it-order', { text: 'Un {{1}} e un {{0}}.', gaps: [{ answer: 'a', options: ['a', 'b'] }, { answer: 'c', options: ['c', 'd'] }] }),
        cloze('it-count', { text: 'Un {{0}}.', gaps: [{ answer: 'a', options: ['a', 'b'] }, { answer: 'c', options: ['c', 'd'] }] }),
        cloze('it-gaps', {
          text: '{{0}} {{1}} {{2}} {{3}}',
          gaps: [
            { answer: 'a', options: ['b', 'c'] },
            { answer: 'a', options: ['a'] },
            { answer: 'a', options: ['a', 'a'] },
            { options: ['a', 'b'] },
          ],
        }),
        cloze('it-readings', { text: '{{0}}', gaps: [{ answer: 'a', options: ['a', 'b'], readings: ['a'] }], kanjiReadings: { a: '' } }),
      ],
    },
  };

  assert.deepEqual(validateExerciseContent(content), [
    'missingWord it-order: text must mark the gaps {{0}} to {{1}} once each and in order',
    'missingWord it-count: text must mark the gaps {{0}} to {{1}} once each and in order',
    'missingWord it-gaps: gap 0: options must include the answer',
    'missingWord it-gaps: gap 1: needs at least two options',
    'missingWord it-gaps: gap 2: options must differ',
    'missingWord it-gaps: gap 3: missing answer',
    'missingWord it-readings: gap 0: readings must map words to readings',
    'missingWord it-readings: kanjiReadings must map words to readings',
  ]);
});

const japaneseGroup = { id: 'ja-g', title: 'Gruppe', difficulty: 'beginner', sourceLanguage: 'de', targetLanguage: 'ja' };

test('Japanese items need Romaji answers and a kana reading for every kanji', () => {
  const content = {
    ja: {
      groups: [japaneseGroup],
      vocabulary: [
        { id: 'ja-v1', groupId: 'ja-g', sourceText: 'Wasser', targetText: '水' },
        { id: 'ja-v2', groupId: 'ja-g', sourceText: 'Kaffee', targetText: 'コーヒー' },
        { id: 'ja-v3', groupId: 'ja-g', sourceText: 'Bahnhof', targetText: '駅', hiragana: '駅' },
      ],
      translations: [
        { id: 'ja-t1', groupId: 'ja-g', prompt: 'Wasser, bitte.', acceptedAnswers: ['水をください'], hiragana: 'みずをください。' },
      ],
      missingWords: [
        {
          id: 'ja-m1', groupId: 'ja-g', title: '駅で', text: '駅で{{0}}を買います。', kanjiReadings: { 駅: 'えき' },
          gaps: [{ answer: '切符', options: ['切符', 'パン'], readings: { パン: 'ぱん' } }],
        },
        {
          id: 'ja-m2', groupId: 'ja-g', title: 'カフェで', text: '{{0}}をください。',
          gaps: [{ answer: 'コーヒー', options: ['コーヒー', 'みず'] }],
        },
        {
          id: 'ja-m3', groupId: 'ja-g', title: '旅行', text: '{{0}}に行きます。', kanjiReadings: { 旅行: '旅こう' },
          gaps: [{ answer: '京都', options: ['京都', 'パリ'], readings: { 京都: '京と' } }],
        },
      ],
    },
  };

  assert.deepEqual(validateExerciseContent(content), [
    'vocabulary ja-v1: contains kanji, so it needs a hiragana reading',
    'vocabulary ja-v3: hiragana must not contain kanji',
    'translation ja-t1: missing acceptedRomaji',
    'missingWord ja-m1: kanji in title or text without an entry in kanjiReadings',
    'missingWord ja-m1: gap 0: option "切符" contains kanji, so it needs a reading',
    'missingWord ja-m3: kanji in title or text without an entry in kanjiReadings',
    'missingWord ja-m3: kanjiReadings must not contain kanji',
    'missingWord ja-m3: gap 0: readings must not contain kanji',
  ]);
});

test('the Japanese rules do not apply to other languages', () => {
  const content = {
    es: {
      groups: [{ ...japaneseGroup, id: 'es-g', targetLanguage: 'es' }],
      vocabulary: [{ id: 'es-v', groupId: 'es-g', sourceText: 'Wasser', targetText: 'agua' }],
      translations: [{ id: 'es-t', groupId: 'es-g', prompt: 'Wasser.', acceptedAnswers: ['agua'] }],
      missingWords: [],
    },
  };

  assert.deepEqual(validateExerciseContent(content), []);
});

test('missing difficulties and empty exercises are reported as gaps, not as invalid content', () => {
  const content = {
    ja: {
      groups: [japaneseGroup, { ...japaneseGroup, id: 'ja-h', difficulty: 'hard' }],
      vocabulary: [{ id: 'ja-v', groupId: 'ja-g', sourceText: 'Kaffee', targetText: 'コーヒー' }],
      translations: [],
      missingWords: [],
    },
  };

  assert.deepEqual(validateExerciseContent(content), []);
  assert.deepEqual(findContentGaps(content), [
    '"ja" has no medium learning group',
    'group ja-g has no translation, missingWord items',
    'group ja-h has no vocabulary, translation, missingWord items',
  ]);
});
