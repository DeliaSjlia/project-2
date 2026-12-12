import test from 'node:test';
import assert from 'node:assert/strict';
import { mockExerciseContent } from '../src/data/mockExerciseContent.js';
import { evaluateClozeAnswers, fillClozeText, getClozeParts } from '../src/utils/clozeExercise.js';
import { containsKanji, hasKanjiContent } from '../src/utils/japaneseReading.js';
import { createRound, exerciseRoundReducer as reduce, getMistakes } from '../src/utils/exerciseRound.js';

test('every topic has a connected passage with increasing gap and option counts', () => {
  const levels = { beginner: [3, 2], medium: [4, 3], hard: [6, 4] };
  for (const content of Object.values(mockExerciseContent)) {
    for (const item of content.missingWords) {
      const group = content.groups.find(group => group.id === item.groupId);
      const [gapCount, optionCount] = levels[group.difficulty];
      assert.equal(item.gaps.length, gapCount, item.id);
      assert.ok(item.title);
      assert.ok(item.text.split(/[。.!?]/u).length >= 4, item.id);
      const gapsInText = getClozeParts(item.text).filter(part => part.gapIndex !== undefined).map(part => part.gapIndex);
      assert.deepEqual(gapsInText, item.gaps.map((_, index) => index), item.id);
      for (const gap of item.gaps) {
        assert.equal(gap.options.length, optionCount, item.id);
        assert.equal(new Set(gap.options).size, optionCount, item.id);
        assert.ok(gap.options.every(option => typeof option === 'string' && option.trim()), item.id);
        assert.ok(gap.options.includes(gap.answer), item.id);
      }
    }
  }
});

test('all gaps need a valid selection before a passage can be checked', () => {
  const item = mockExerciseContent.es.missingWords[0];
  for (const answers of [[], ['', '', ''], [item.gaps[0].answer], ['not-an-option', item.gaps[1].answer, item.gaps[2].answer]]) {
    const result = evaluateClozeAnswers(item, answers);
    assert.equal(result.complete, false);
    assert.equal(result.correct, false);
  }
  assert.equal(evaluateClozeAnswers({ gaps: [] }, []).correct, false);
});

test('each passage reports correct gaps individually and requires all of them for a correct task', () => {
  for (const content of Object.values(mockExerciseContent)) {
    for (const item of content.missingWords) {
      const answers = item.gaps.map(gap => gap.answer);
      assert.deepEqual(evaluateClozeAnswers(item, answers), {
        complete: true, correct: true, correctCount: item.gaps.length, correctGaps: item.gaps.map(() => true),
      });
      answers[1] = item.gaps[1].options.find(option => option !== item.gaps[1].answer);
      const result = evaluateClozeAnswers(item, answers);
      assert.equal(result.complete, true);
      assert.equal(result.correct, false);
      assert.equal(result.correctCount, item.gaps.length - 1);
      assert.equal(result.correctGaps[1], false);
    }
  }
});

test('inline gaps preserve punctuation, spacing and Japanese text without adding spaces', () => {
  assert.deepEqual(getClozeParts('¿{{0}}, {{1}}?'), [
    { text: '¿' }, { gapIndex: 0 }, { text: ', ' }, { gapIndex: 1 }, { text: '?' },
  ]);
  assert.equal(fillClozeText('¿{{0}}, {{1}}?', ['Hola', 'Ana']), '¿Hola, Ana?');
  assert.equal(fillClozeText('{{0}}を{{1}}。', ['水', '飲みます']), '水を飲みます。');
  assert.equal(fillClozeText('{{0}}を{{1}}。', []), '＿＿＿を＿＿＿。');
  assert.deepEqual(getClozeParts('そのまま。'), [{ text: 'そのまま。' }]);
});

test('Japanese beginner passages, headings, choices and solutions are readable without Kanji', () => {
  const content = mockExerciseContent.ja;
  const beginnerGroupIds = new Set(content.groups.filter(group => group.difficulty === 'beginner').map(group => group.id));
  const passages = content.missingWords.filter(item => beginnerGroupIds.has(item.groupId));
  assert.ok(passages.length > 0);
  for (const item of passages) {
    for (const text of [item.title, item.text, ...item.gaps.flatMap(gap => gap.options), fillClozeText(item.text, item.gaps.map(gap => gap.answer))]) {
      assert.equal(containsKanji(text), false, `${item.id}: ${text}`);
    }
  }
});

test('Japanese reading help covers every visible Kanji word without revealing gap solutions', () => {
  for (const item of mockExerciseContent.ja.missingWords) {
    const visibleText = `${item.title} ${item.text}`;
    let remainingText = visibleText;
    const readings = Object.entries(item.kanjiReadings ?? {}).sort(([a], [b]) => b.length - a.length);
    for (const [word, reading] of readings) {
      assert.ok(visibleText.includes(word), `${item.id}: reading for a word missing from the prompt: ${word}`);
      assert.equal(containsKanji(word), true, `${item.id}: ${word}`);
      assert.ok(reading.trim(), `${item.id}: ${word}`);
      assert.equal(containsKanji(reading), false, `${item.id}: ${reading}`);
      remainingText = remainingText.replaceAll(word, '');
    }
    assert.equal(containsKanji(remainingText), false, `${item.id}: missing readings: ${remainingText}`);
    for (const gap of item.gaps) {
      for (const option of gap.options) {
        if (containsKanji(option)) assert.ok(gap.readings?.[option], `${item.id}: ${option}`);
      }
    }
  }
});

test('Kanji help is unnecessary for beginner cloze texts but available for Kanji in any visible content', () => {
  const content = mockExerciseContent.ja;
  for (const group of content.groups) {
    const items = content.missingWords.filter(item => item.groupId === group.id);
    assert.equal(items.some(hasKanjiContent), group.difficulty !== 'beginner', group.id);
  }
  assert.equal(hasKanjiContent({ title: '漢字', text: 'かな' }), true);
  assert.equal(hasKanjiContent({ text: 'かな', gaps: [{ options: ['水', 'パン'] }] }), true);
  assert.equal(hasKanjiContent({ targetText: '水' }), true);
  assert.equal(hasKanjiContent({ acceptedAnswers: ['水をください'] }), true);
  assert.equal(hasKanjiContent({ text: 'かな', gaps: [{ options: ['みず', 'パン'] }] }), false);
});

test('passage scoring, mistake retries and restarts preserve the selected texts and group IDs', () => {
  const items = mockExerciseContent.it.missingWords.slice(0, 2);
  let state = createRound(items);
  for (const [index, item] of items.entries()) {
    const answers = item.gaps.map(gap => gap.answer);
    if (index === 0) answers[0] = item.gaps[0].options.find(option => option !== item.gaps[0].answer);
    state = reduce(state, { type: 'answer', correct: evaluateClozeAnswers(item, answers).correct, answer: JSON.stringify(answers) });
    assert.equal(state.currentIndex, index);
    assert.equal(state.results[index].groupId, item.groupId);
    assert.deepEqual(JSON.parse(state.results[index].answer), answers);
    state = reduce(state, { type: 'next' });
  }
  assert.equal(state.results.filter(result => result.correct).length, 1);
  assert.deepEqual(getMistakes(state), [items[0]]);
  state = reduce(state, { type: 'repeatMistakes' });
  assert.deepEqual(state.items, [items[0]]);
  assert.deepEqual(state.results, []);
  const answers = items[0].gaps.map(gap => gap.answer);
  state = reduce(state, { type: 'answerAndNext', correct: evaluateClozeAnswers(items[0], answers).correct });
  assert.deepEqual(getMistakes(state), []);
  state = reduce(state, { type: 'restart', items });
  assert.deepEqual(state.items, items);
  assert.equal(state.currentIndex, 0);
});
