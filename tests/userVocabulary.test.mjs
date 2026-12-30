import test from 'node:test';
import assert from 'node:assert/strict';
import { getUserWordData, maxWordLength, toUserWord } from '../src/utils/userVocabulary.js';
import { getVocabularySides } from '../src/utils/vocabularyDirection.js';

const word = { sourceText: 'das Haus', targetText: 'la casa', targetLanguage: 'es' };

test('a word is trimmed and contains only the stored fields', () => {
  assert.deepEqual(
    getUserWordData({ ...word, sourceText: '  das Haus ', targetText: ' la casa\n', extra: 'x' }),
    word,
  );
});

test('both texts are required', () => {
  for (const invalid of [{ sourceText: '' }, { sourceText: '   ' }, { targetText: '' }, { targetText: undefined }]) {
    assert.throws(() => getUserWordData({ ...word, ...invalid }), /Deutsch und Spanisch/);
  }
});

test('texts may have up to the maximum length', () => {
  const longest = 'a'.repeat(maxWordLength);
  assert.equal(getUserWordData({ ...word, sourceText: longest }).sourceText, longest);
  assert.throws(() => getUserWordData({ ...word, sourceText: `${longest}a` }), /Deutsch: höchstens 200/);
  assert.throws(() => getUserWordData({ ...word, targetText: `${longest}a` }), /Spanisch: höchstens 200/);
  assert.throws(
    () => getUserWordData({ sourceText: 'Katze', targetText: '猫', targetLanguage: 'ja', hiragana: 'ね'.repeat(maxWordLength + 1) }),
    /Hiragana: höchstens 200/,
  );
});

test('unknown languages are rejected', () => {
  assert.throws(() => getUserWordData({ ...word, targetLanguage: 'fr' }), /Unbekannte Sprache/);
});

test('the Hiragana reading is optional, Japanese only and free of kanji', () => {
  const cat = { sourceText: 'Katze', targetText: '猫', targetLanguage: 'ja' };
  assert.deepEqual(getUserWordData({ ...cat, hiragana: ' ねこ ' }), { ...cat, hiragana: 'ねこ' });
  assert.deepEqual(getUserWordData({ ...cat, hiragana: ' ' }), cat);
  assert.deepEqual(getUserWordData(cat), cat);
  assert.deepEqual(getUserWordData({ ...word, hiragana: 'ねこ' }), word);
  assert.throws(() => getUserWordData({ ...cat, hiragana: '猫' }), /keine Kanji/);
});

test('a stored word can be practised in both directions', () => {
  const stored = toUserWord('w1', { ...word, createdAt: 'ignored' });
  assert.deepEqual(stored, { id: 'w1', ...word, sourceLanguage: 'de' });
  assert.equal(getVocabularySides(stored).front.language, 'de');
  assert.equal(getVocabularySides(stored, 'reverse').front.text, 'la casa');
});

test('an error names the inputs it is about', () => {
  const fieldsOf = (input) => {
    try { getUserWordData(input); } catch (error) { return error.fields; }
    return null;
  };
  assert.deepEqual(fieldsOf({ ...word, sourceText: ' ' }), ['sourceText']);
  assert.deepEqual(fieldsOf({ ...word, sourceText: '', targetText: '' }), ['sourceText', 'targetText']);
  assert.deepEqual(fieldsOf({ ...word, targetText: 'a'.repeat(maxWordLength + 1) }), ['targetText']);
  const cat = { sourceText: 'Katze', targetText: '猫', targetLanguage: 'ja' };
  assert.deepEqual(fieldsOf({ ...cat, hiragana: '猫' }), ['hiragana']);
  assert.deepEqual(fieldsOf({ ...cat, hiragana: 'ね'.repeat(maxWordLength + 1) }), ['hiragana']);
});
