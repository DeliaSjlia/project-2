import test from 'node:test';
import assert from 'node:assert/strict';
import { fixtureBackup } from './fixtures/exerciseContent.js';
import {
  compareDocuments,
  itemFromFlags,
  FLAG_TYPES,
  TEXT_FIELDS,
  nextItemId,
  prepareNewItems,
  toBackup,
  validateBackup,
} from '../scripts/lib/contentChanges.mjs';

// The content as the scripts read it from Firestore: { id, ...data }.
const existing = { groups: fixtureBackup.learningGroups, items: fixtureBackup.exerciseItems };

test('a new item continues the ID sequence and goes to the end of its list', () => {
  const { documents: added, problems } = prepareNewItems(
    [{ type: 'vocabulary', groupId: 'es-beginner-food', sourceText: 'das Haus', targetText: 'la casa' }],
    existing,
  );

  assert.deepEqual(problems, []);
  assert.deepEqual(added, [{
    id: 'es-013',
    data: {
      groupId: 'es-beginner-food',
      sourceText: 'das Haus',
      targetText: 'la casa',
      type: 'vocabulary',
      sourceLanguage: 'de',
      targetLanguage: 'es',
      order: 12,
    },
  }]);
});

test('several new items get consecutive IDs and orders', () => {
  const { documents: added, problems } = prepareNewItems(
    [
      { type: 'translation', groupId: 'ja-beginner-food', prompt: 'Tee, bitte.', acceptedAnswers: ['お茶をください'], acceptedRomaji: ['ocha o kudasai'], hiragana: 'おちゃをください。' },
      { type: 'translation', groupId: 'ja-medium-travel', prompt: 'Wo ist das Hotel?', acceptedAnswers: ['ホテルはどこですか'], acceptedRomaji: ['hoteru wa doko desu ka'] },
    ],
    existing,
  );

  assert.deepEqual(problems, []);
  assert.deepEqual(added.map(({ id, data }) => [id, data.order]), [['ja-t-012', 11], ['ja-t-013', 12]]);
});

test('the ID sequence of each language and type continues after the highest number, gaps stay free', () => {
  const taken = new Set();
  assert.equal(nextItemId(existing.items, 'translation', 'es', taken), 'translation-011');
  assert.equal(nextItemId(existing.items, 'translation', 'it', taken), 'it-t-010');
  assert.equal(nextItemId([], 'missingWord', 'fr', taken), 'fr-m-001');
  assert.equal(nextItemId([], 'missingWord', 'fr', new Set(['fr-m-001'])), 'fr-m-002');
});

test('existing content is never part of the result', () => {
  const { documents: added } = prepareNewItems(
    [{ type: 'vocabulary', groupId: 'it-beginner-food', sourceText: 'die Milch', targetText: 'il latte' }],
    existing,
  );
  const existingIds = new Set(existing.items.map((item) => item.id));

  assert.equal(added.length, 1);
  assert.ok(added.every(({ id }) => !existingIds.has(id)));
});

test('invalid new items are reported and nothing is prepared for them', () => {
  const { documents: added, problems } = prepareNewItems(
    [
      { type: 'word', groupId: 'es-beginner-food' },
      { type: 'vocabulary', groupId: 'es-nowhere', sourceText: 'a', targetText: 'b' },
      { type: 'vocabulary', groupId: 'es-beginner-food', sourceText: 'a', targetText: 'b', acceptedAnswers: ['b'] },
      { id: 'es-001', type: 'vocabulary', groupId: 'es-beginner-food', sourceText: 'a', targetText: 'b' },
      { id: 'es-new', type: 'missingWord', groupId: 'es-beginner-food', title: 'Agua', text: 'Quiero {{0}}.' },
    ],
    existing,
  );

  assert.deepEqual(added, []);
  assert.deepEqual(problems, [
    'new item 1: type must be one of vocabulary, translation, missingWord, got "word"',
    'new item 2: learning group "es-nowhere" does not exist',
    'new item 3: unknown field(s) acceptedAnswers; a vocabulary may have sourceText, targetText, hiragana',
    'new item 4 (es-001): ID "es-001" already exists',
    'missingWord es-new: missing gaps',
  ]);
});

test('a cloze text from a JSON file is prepared like any other item', () => {
  const { documents: added, problems } = prepareNewItems(
    [{
      id: 'es-cloze-water', type: 'missingWord', groupId: 'es-beginner-food', title: 'Agua',
      text: 'Tengo sed. Quiero {{0}}.', gaps: [{ answer: 'agua', options: ['pan', 'agua'] }],
    }],
    existing,
  );

  assert.deepEqual(problems, []);
  assert.equal(added[0].id, 'es-cloze-water');
  assert.deepEqual(added[0].data.gaps, [{ answer: 'agua', options: ['pan', 'agua'] }]);
  assert.equal(added[0].data.targetLanguage, 'es');
});

test('command line flags become one item', () => {
  assert.deepEqual(
    itemFromFlags({ type: 'translation', group: 'es-beginner-food', prompt: 'Wasser', acceptedAnswers: ['agua', 'el agua'], 'dry-run': true }),
    { type: 'translation', groupId: 'es-beginner-food', prompt: 'Wasser', acceptedAnswers: ['agua', 'el agua'] },
  );
  // Cloze texts (gaps with options) only come from a JSON file.
  assert.deepEqual(FLAG_TYPES, ['vocabulary', 'translation']);
  assert.equal(TEXT_FIELDS.includes('gaps'), false);
});

test('the backup is sorted by ID and field name, whatever order Firestore returns', () => {
  const backup = toBackup(
    [{ title: 'B', id: 'g-2' }, { title: 'A', id: 'g-1' }],
    [{ targetText: 'b', id: 'i-2', acceptedAnswers: ['x'] }, { id: 'i-1' }],
  );

  assert.deepEqual(backup.learningGroups.map((group) => group.id), ['g-1', 'g-2']);
  assert.deepEqual(Object.keys(backup.exerciseItems[1]), ['acceptedAnswers', 'id', 'targetText']);
});

test('the test fixture is a valid backup', () => {
  assert.deepEqual(validateBackup(fixtureBackup), []);
});

test('a broken backup is reported instead of restored', () => {
  assert.deepEqual(validateBackup({ learningGroups: [] }), [
    'not a backup: learningGroups and exerciseItems must be lists',
  ]);
  assert.deepEqual(
    validateBackup({
      learningGroups: [{ id: 'es-g', title: 'Gruppe', difficulty: 'beginner', sourceLanguage: 'de', targetLanguage: 'es', order: 0 }],
      exerciseItems: [
        { id: 'es-1', type: 'word', groupId: 'es-g', targetLanguage: 'es', order: 0 },
        { id: 'es-2', type: 'vocabulary', groupId: 'es-g', sourceText: 'Haus', targetLanguage: 'es' },
      ],
    }),
    ['item es-1: unknown type "word"', 'item es-2: missing order'],
  );
  assert.deepEqual(
    validateBackup({
      learningGroups: [],
      exerciseItems: [{ id: 'es-1', type: 'vocabulary', groupId: 'es-g', sourceText: 'Haus', targetText: 'casa', targetLanguage: 'es', order: 0 }],
    }),
    ['vocabulary es-1: group "es-g" does not exist in "es"'],
  );
});

test('a restore only writes what differs and lists what is not in the backup', () => {
  const comparison = compareDocuments(
    [
      { id: 'a', text: 'same', list: ['x'] },
      { id: 'b', text: 'new version' },
      { id: 'c', text: 'missing in Firestore' },
    ],
    [
      { id: 'a', list: ['x'], text: 'same' },
      { id: 'b', text: 'edited in the console' },
      { id: 'd', text: 'added after the export' },
    ],
  );

  assert.deepEqual(comparison, {
    created: [{ id: 'c', data: { text: 'missing in Firestore' } }],
    changed: [{ id: 'b', data: { text: 'new version' } }],
    unchanged: [{ id: 'a', data: { text: 'same', list: ['x'] } }],
    extra: ['d'],
  });
});
