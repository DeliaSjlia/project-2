import test from 'node:test';
import assert from 'node:assert/strict';
import { getDashboardStats, getLanguageStats, getPracticeDay } from '../src/utils/dashboardStats.js';

function completions(...dates) {
  return dates.map((completedAt, index) => ({ id: `completion-${index}`, completedAt }));
}

test('new users have zero completed exercises and zero streak', () => {
  assert.deepEqual(getDashboardStats([], new Date('2026-11-24T12:00:00Z')), { completedExercises: 0, currentStreak: 0, longestStreak: 0 });
});

test('each round counts, but multiple rounds on one day only add one streak day', () => {
  const records = completions('2026-11-24T08:00:00Z', '2026-11-24T09:00:00Z', '2026-11-24T10:00:00Z');
  assert.deepEqual(getDashboardStats(records, new Date('2026-11-24T12:00:00Z')), { completedExercises: 3, currentStreak: 1, longestStreak: 1 });
});

test('consecutive practice days ending today form a streak', () => {
  const records = completions('2026-11-21T12:00:00Z', '2026-11-22T12:00:00Z', '2026-11-23T12:00:00Z', '2026-11-24T10:00:00Z');
  assert.equal(getDashboardStats(records, new Date('2026-11-24T12:00:00Z')).currentStreak, 4);
});

test('yesterday’s streak stays active until today has been missed', () => {
  const records = completions('2026-11-21T12:00:00Z', '2026-11-22T12:00:00Z', '2026-11-23T12:00:00Z');
  assert.equal(getDashboardStats(records, new Date('2026-11-24T12:00:00Z')).currentStreak, 3);
  assert.equal(getDashboardStats(records, new Date('2026-11-25T12:00:00Z')).currentStreak, 0);
});

test('practice after a missed day starts a new streak while keeping the total', () => {
  const records = completions('2026-11-21T12:00:00Z', '2026-11-22T12:00:00Z', '2026-11-24T10:00:00Z');
  assert.deepEqual(getDashboardStats(records, new Date('2026-11-24T12:00:00Z')), { completedExercises: 3, currentStreak: 1, longestStreak: 2 });
});

test('missing a day resets the current streak while preserving the longest streak', () => {
  const records = completions('2026-11-27T12:00:00Z', '2026-11-28T12:00:00Z');
  assert.deepEqual(getDashboardStats(records, new Date('2026-11-28T13:00:00Z')), { completedExercises: 2, currentStreak: 2, longestStreak: 2 });
  assert.deepEqual(getDashboardStats(records, new Date('2026-11-30T12:00:00Z')), { completedExercises: 2, currentStreak: 0, longestStreak: 2 });
});

test('a new streak grows independently and updates the record when it exceeds the previous best', () => {
  const records = completions('2026-11-21T12:00:00Z', '2026-11-22T12:00:00Z');
  records.push({ id: 'new-1', completedAt: '2026-11-27T12:00:00Z' });
  assert.deepEqual(getDashboardStats(records, new Date('2026-11-27T13:00:00Z')), { completedExercises: 3, currentStreak: 1, longestStreak: 2 });
  records.push({ id: 'new-2', completedAt: '2026-11-28T12:00:00Z' });
  assert.deepEqual(getDashboardStats(records, new Date('2026-11-28T13:00:00Z')), { completedExercises: 4, currentStreak: 2, longestStreak: 2 });
  records.push({ id: 'new-3', completedAt: '2026-11-29T12:00:00Z' });
  assert.deepEqual(getDashboardStats(records, new Date('2026-11-29T13:00:00Z')), { completedExercises: 5, currentStreak: 3, longestStreak: 3 });
});

test('the longest streak comes from all history, with unsorted and repeated practice days', () => {
  const records = completions('2026-11-29T12:00:00Z', '2026-11-22T12:00:00Z', '2026-11-21T12:00:00Z', '2026-11-23T12:00:00Z', '2026-11-22T14:00:00Z');
  assert.deepEqual(getDashboardStats(records, new Date('2026-11-29T13:00:00Z')), { completedExercises: 5, currentStreak: 1, longestStreak: 3 });
});

test('two practice days separated by several missed days never form a two-day streak', () => {
  const records = completions('2026-11-24T12:00:00Z', '2026-11-29T10:00:00Z');
  assert.deepEqual(getDashboardStats(records, new Date('2026-11-29T12:00:00Z')), { completedExercises: 2, currentStreak: 1, longestStreak: 1 });
  assert.equal(getDashboardStats(records, new Date('2026-11-30T12:00:00Z')).currentStreak, 1);
  assert.equal(getDashboardStats(records, new Date('2026-12-01T12:00:00Z')).currentStreak, 0);
});

test('only the consecutive days after the latest gap count, regardless of record order', () => {
  const records = completions('2026-11-29T10:00:00Z', '2026-11-24T12:00:00Z', '2026-11-28T12:00:00Z', '2026-11-25T12:00:00Z');
  assert.deepEqual(getDashboardStats(records, new Date('2026-11-29T12:00:00Z')), { completedExercises: 4, currentStreak: 2, longestStreak: 2 });
});

test('a fully missed Swiss calendar day breaks the streak at midnight', () => {
  const records = completions('2026-11-27T12:00:00Z', '2026-11-28T12:00:00Z');
  assert.equal(getDashboardStats(records, new Date('2026-11-29T22:59:59Z')).currentStreak, 2);
  assert.equal(getDashboardStats(records, new Date('2026-11-29T23:00:00Z')).currentStreak, 0);
});

test('Swiss midnight, rather than UTC midnight, defines the practice day', () => {
  assert.equal(getPracticeDay('2026-11-23T23:30:00Z'), getPracticeDay('2026-11-24T12:00:00Z'));
  const records = completions('2026-11-23T23:30:00Z');
  assert.equal(getDashboardStats(records, new Date('2026-11-24T12:00:00Z')).currentStreak, 1);
});

test('streak calculations cross month, year, and leap-day boundaries', () => {
  assert.equal(getDashboardStats(completions('2025-12-31T12:00:00Z', '2026-01-01T12:00:00Z'), new Date('2026-01-01T13:00:00Z')).currentStreak, 2);
  assert.equal(getDashboardStats(completions('2024-02-28T12:00:00Z', '2024-02-29T12:00:00Z', '2024-03-01T12:00:00Z'), new Date('2024-03-01T13:00:00Z')).currentStreak, 3);
});

test('daylight-saving changes do not break consecutive calendar days', () => {
  const spring = completions('2026-03-28T11:00:00Z', '2026-03-29T10:00:00Z', '2026-03-30T10:00:00Z');
  assert.equal(getDashboardStats(spring, new Date('2026-03-30T12:00:00Z')).currentStreak, 3);
  const autumn = completions('2026-10-24T10:00:00Z', '2026-10-25T11:00:00Z', '2026-10-26T11:00:00Z');
  assert.equal(getDashboardStats(autumn, new Date('2026-10-26T12:00:00Z')).currentStreak, 3);
});

test('duplicate document IDs and invalid dates do not inflate the dashboard', () => {
  const record = { id: 'same-completion', completedAt: '2026-11-24T10:00:00Z' };
  const records = [record, record, { id: 'invalid', completedAt: 'not-a-date' }, { id: 'pending', completedAt: null }];
  assert.deepEqual(getDashboardStats(records, new Date('2026-11-24T12:00:00Z')), { completedExercises: 1, currentStreak: 1, longestStreak: 1 });
});

test('language details count completed rounds separately for every exercise type', () => {
  const records = [
    { id: 'ja-v', targetLanguage: 'ja', exerciseType: 'vocabulary', completedAt: '2026-12-20T10:00:00Z', total: 10 },
    { id: 'es-v', targetLanguage: 'es', exerciseType: 'vocabulary', completedAt: '2026-12-20T10:10:00Z', total: 5 },
    { id: 'es-t', targetLanguage: 'es', exerciseType: 'translation', completedAt: '2026-12-20T10:20:00Z', total: 8 },
    { id: 'es-v-retry', targetLanguage: 'es', exerciseType: 'vocabulary', completedAt: '2026-12-20T10:30:00Z', mode: 'mistakes', total: 2 },
    { id: 'ja-m', targetLanguage: 'ja', exerciseType: 'missingWord', completedAt: '2026-12-20T10:40:00Z', total: 3 },
  ];
  const details = getLanguageStats(records);
  assert.deepEqual(details, [
    { targetLanguage: 'es', completedExercises: 3, byExerciseType: { vocabulary: 2, translation: 1, missingWord: 0 } },
    { targetLanguage: 'ja', completedExercises: 2, byExerciseType: { vocabulary: 1, translation: 0, missingWord: 1 } },
  ]);
  assert.equal(details.reduce((sum, language) => sum + language.completedExercises, 0),
    getDashboardStats(records, new Date('2026-12-20T12:00:00Z')).completedExercises);
});

test('language details use the same deduplication and date validation as the overview', () => {
  const completion = { id: 'same', targetLanguage: 'it', exerciseType: 'translation', completedAt: '2026-12-20T10:00:00Z' };
  const records = [completion, completion,
    { ...completion, id: 'invalid', completedAt: 'invalid' },
    { ...completion, id: 'pending', completedAt: null },
    { ...completion, id: '' },
  ];
  assert.deepEqual(getLanguageStats(records), [
    { targetLanguage: 'it', completedExercises: 1, byExerciseType: { vocabulary: 0, translation: 1, missingWord: 0 } },
  ]);
});

test('language details contain no invented activity for an empty history', () => {
  assert.deepEqual(getLanguageStats([]), []);
});
