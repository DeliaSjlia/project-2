import test from 'node:test';
import assert from 'node:assert/strict';
import { languages } from '../src/data/languages.js';
import { exerciseContent, learningGroups } from './fixtures/exerciseContent.js';
import { checkAnswer, checkExerciseAnswer } from '../src/utils/checkAnswer.js';
import { getAvailableGroups, getSelectedGroupItems } from '../src/utils/learningGroups.js';
import { containsKanji, defaultHiraganaHelp, getMissingWordReading } from '../src/utils/japaneseReading.js';
import { createRound, exerciseRoundReducer, getMistakes } from '../src/utils/exerciseRound.js';
import { findContentGaps } from '../src/utils/exerciseContent.js';

test('each selectable language has content for every exercise type and difficulty', () => {
  assert.deepEqual(languages.map(language => language.code).sort(), ['es', 'it', 'ja']);
  assert.deepEqual(Object.keys(exerciseContent).sort(), ['es', 'it', 'ja']);
  // The real content is checked by content:export and content:restore (findContentGaps).
  assert.deepEqual(findContentGaps(exerciseContent), []);
});

test('group filtering keeps Spanish, Italian and Japanese separate even with mixed data', () => {
  const items = Object.values(exerciseContent).flatMap(content => content.translations);
  for (const { code } of languages) {
    const available = getAvailableGroups(items, learningGroups, code);
    assert.ok(available.length > 0);
    assert.ok(available.every(group => group.targetLanguage === code));
    // Deliberately submit IDs from every language and difficulty.
    const selected = getSelectedGroupItems(items, learningGroups, 'beginner', learningGroups.map(group => group.id), code);
    assert.ok(selected.length > 0);
    assert.ok(selected.every(item => available.some(group => group.id === item.groupId && group.difficulty === 'beginner')));
  }
});

test('Japanese native answers and Romaji work at every difficulty without an opt-in', () => {
  const content = exerciseContent.ja;
  for (const item of [...content.translations, ...content.missingWords]) {
    for (const answer of [...item.acceptedAnswers, ...item.acceptedRomaji]) {
      assert.equal(checkExerciseAnswer(answer, item, { ignoreAccents: false }), true, `${item.id}: ${answer}`);
    }
  }
  const water = content.missingWords.find(item => item.id === 'ja-m-003');
  for (const answer of ['水', 'みず', 'mizu', 'ＭＩＺＵ']) {
    assert.equal(checkExerciseAnswer(answer, water), true);
  }
  const coffee = content.missingWords.find(item => item.id === 'ja-m-004');
  assert.equal(checkExerciseAnswer('コーヒー', coffee), true);
  assert.equal(checkExerciseAnswer('koohii', coffee), true);
  assert.equal(checkExerciseAnswer('こーひー', coffee), false);
});

test('Japanese checking ignores punctuation/spacing but preserves meaningful kana differences', () => {
  const item = exerciseContent.ja.translations.find(item => item.id === 'ja-t-005');
  assert.equal(checkExerciseAnswer('えき は どこ ですか？', item), true);
  assert.equal(checkExerciseAnswer('EKIWADOKODESUKA', item), true);
  assert.equal(checkAnswer('か', ['が'], { targetLanguage: 'ja' }), false);
  assert.equal(checkAnswer('が', ['か\u3099'], { targetLanguage: 'ja' }), true);
  assert.equal(checkAnswer('きつぷ', ['きっぷ'], { targetLanguage: 'ja' }), false);
  assert.equal(checkAnswer('！？', ['です'], { targetLanguage: 'ja' }), false);
});

test('Italian accent checking is optional and existing Spanish rules still apply', () => {
  assert.equal(checkAnswer('caffe', ['caffè'], { targetLanguage: 'it' }), true);
  assert.equal(checkAnswer('caffe', ['caffè'], { targetLanguage: 'it', ignoreAccents: false }), false);
  assert.equal(checkAnswer('dias', ['días']), true);
  assert.equal(checkAnswer('ano', ['año']), false);
});

test('Hiragana help defaults on only for Beginner and does not control accepted answers', () => {
  assert.equal(defaultHiraganaHelp('beginner'), true);
  assert.equal(defaultHiraganaHelp('medium'), false);
  assert.equal(defaultHiraganaHelp('hard'), false);
  const item = exerciseContent.ja.translations.find(item => item.id === 'ja-t-011');
  assert.equal(checkExerciseAnswer(item.acceptedRomaji[0], item, { showHiragana: false }), true);
  assert.equal(checkExerciseAnswer(item.acceptedRomaji[0], item, { showHiragana: true }), true);
  assert.equal(containsKanji('私は水を飲みます。'), true);
  assert.equal(containsKanji('みず'), false);
  assert.equal(containsKanji('コーヒー'), false);
});

// That every kanji text has a reading is a content rule: see validateExerciseContent.
test('cloze prompt readings keep their gap and never reveal the answer', () => {
  const content = exerciseContent.ja;
  const student = content.missingWords.find(item => item.id === 'ja-m-002');
  assert.equal(getMissingWordReading(student), 'わたしは＿＿＿です。');
  assert.equal(getMissingWordReading(student).includes('がくせい'), false);
  assert.equal(getMissingWordReading({ before: '私', after: '。' }), null);
});

test('mistake retries work with Japanese items and Romaji results', () => {
  const items = exerciseContent.ja.translations.slice(0, 2);
  let state = createRound(items);
  state = exerciseRoundReducer(state, { type: 'answerAndNext', correct: false, answer: 'wrong' });
  state = exerciseRoundReducer(state, { type: 'answerAndNext', correct: true, answer: items[1].acceptedRomaji[0] });
  assert.deepEqual(getMistakes(state).map(item => item.id), [items[0].id]);
  state = exerciseRoundReducer(state, { type: 'repeatMistakes' });
  assert.equal(state.items.length, 1);
  assert.equal(state.items[0].targetLanguage, 'ja');
  const answer = state.items[0].acceptedRomaji[0];
  state = exerciseRoundReducer(state, { type: 'answerAndNext', correct: checkExerciseAnswer(answer, state.items[0]), answer });
  assert.equal(state.results[0].correct, true);
});
