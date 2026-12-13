import test from 'node:test';
import assert from 'node:assert/strict';
import { getAvailableGroups, getSelectedGroupItems } from '../src/utils/learningGroups.js';
import { createRound, exerciseRoundReducer as reduce, getMistakes } from '../src/utils/exerciseRound.js';
import { exerciseContent, learningGroups as groups } from './fixtures/exerciseContent.js';

const spanishVocabulary = exerciseContent.es.vocabulary;
const spanishTranslations = exerciseContent.es.translations;

test('selecting a group includes all its items; selecting two includes their union', () => {
  const one = getSelectedGroupItems(spanishVocabulary, groups, 'beginner', ['es-beginner-greetings']);
  assert.equal(one.length, 5);
  assert.ok(one.every(item => item.groupId === 'es-beginner-greetings'));
  const both = getSelectedGroupItems(spanishVocabulary, groups, 'beginner', ['es-beginner-greetings', 'es-beginner-food']);
  assert.equal(both.length, 7);
  assert.deepEqual(getSelectedGroupItems(spanishVocabulary, groups, 'beginner', []), []);
});

test('stale selections cannot mix difficulties, include unknown groups or other languages', () => {
  const selected = getSelectedGroupItems(spanishTranslations, groups, 'medium', [
    'es-beginner-food', 'es-medium-travel', 'unknown',
  ]);
  assert.equal(selected.length, 2);
  assert.ok(selected.every(item => item.groupId === 'es-medium-travel'));
  const otherGroup = { id: 'ja-group', difficulty: 'medium', targetLanguage: 'ja' };
  const items = [{ id: 'ja-item', groupId: 'ja-group' }, { id: 'unassigned' }];
  assert.deepEqual(getAvailableGroups(items, [...groups, otherGroup]), []);
  assert.deepEqual(getSelectedGroupItems(items, [...groups, otherGroup], 'medium', ['ja-group']), []);
  assert.deepEqual(getAvailableGroups([], groups), []);
});

test('retrying mistakes and restarting stays inside the selected groups', () => {
  const selected = getSelectedGroupItems(spanishTranslations, groups, 'hard', ['es-hard-opinions']);
  let round = createRound(selected);
  round = reduce(round, { type: 'answerAndNext', correct: false });
  round = reduce(round, { type: 'answerAndNext', correct: true });
  assert.equal(round.results[0].groupId, 'es-hard-opinions');
  assert.equal(getMistakes(round).length, 1);
  round = reduce(round, { type: 'repeatMistakes' });
  assert.equal(round.items.length, 1);
  round = reduce(round, { type: 'answerAndNext', correct: true });
  round = reduce(round, { type: 'restart', items: selected });
  assert.deepEqual(round.items, selected);
  assert.equal(round.items.length, 2);
});
