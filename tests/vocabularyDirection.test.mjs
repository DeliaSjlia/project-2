import test from 'node:test';
import assert from 'node:assert/strict';
import { mockExerciseContent } from '../src/data/mockExerciseContent.js';
import { getVocabularySides } from '../src/utils/vocabularyDirection.js';
import { createRound, exerciseRoundReducer } from '../src/utils/exerciseRound.js';

for (const code of ['ja', 'es', 'it']) {
  test(`${code} vocabulary can be practised in both directions without changing the source data`, () => {
    for (const word of mockExerciseContent[code].vocabulary) {
      const original = structuredClone(word);
      const forward = getVocabularySides(word);
      const reverse = getVocabularySides(word, 'reverse');
      assert.equal(forward.front.text, word.sourceText);
      assert.equal(forward.front.language, 'de');
      assert.equal(forward.back.text, word.targetText);
      assert.equal(forward.back.language, code);
      assert.deepEqual(reverse.front, forward.back);
      assert.deepEqual(reverse.back, forward.front);
      assert.deepEqual(word, original);
    }
  });
}

test('Japanese reading help follows the Japanese side in both directions', () => {
  const word = mockExerciseContent.ja.vocabulary.find(item => item.targetText === '水');
  const forward = getVocabularySides(word);
  const reverse = getVocabularySides(word, 'reverse');
  assert.equal(forward.back.reading, 'みず');
  assert.equal(reverse.front.reading, 'みず');
  assert.equal(forward.front.reading, undefined);
  assert.equal(reverse.back.reading, undefined);
});

test('reverse vocabulary stays reversed when repeating mistakes or restarting a round', () => {
  const items = mockExerciseContent.ja.vocabulary.slice(0, 2);
  let state = createRound(items);
  state = exerciseRoundReducer(state, { type: 'answerAndNext', correct: false });
  state = exerciseRoundReducer(state, { type: 'answerAndNext', correct: true });
  state = exerciseRoundReducer(state, { type: 'repeatMistakes' });
  assert.equal(state.items.length, 1);
  assert.equal(getVocabularySides(state.items[0], 'reverse').front.text, items[0].targetText);
  state = exerciseRoundReducer(state, { type: 'restart', items });
  assert.equal(state.items.length, 2);
  assert.equal(getVocabularySides(state.items[0], 'reverse').front.text, items[0].targetText);
  assert.equal(state.items[0].targetLanguage, 'ja');
});
