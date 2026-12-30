import test from 'node:test';
import assert from 'node:assert/strict';
import { createToast, createToastTimer, toastReducer } from '../src/utils/toast.js';

test('success and information expire, while errors and warnings stay available', () => {
  for (const variant of ['success', 'info']) {
    assert.equal(createToast({ title: 'Gespeichert', variant }, 'a').duration, 8000);
  }
  for (const variant of ['error', 'warning']) {
    assert.equal(createToast({ title: 'Bitte prüfen', variant }, 'a').duration, 0);
  }
  assert.equal(createToast({ title: 'Hinweis', duration: 0 }, 'a').duration, 0);
  assert.throws(() => createToast({ title: ' ' }, 'a'), /title/);
  assert.throws(() => createToast({ title: 'Hinweis', duration: -1 }, 'a'), /duration/);
});

test('a retry replaces its notification without duplicating the card and can be announced again', () => {
  let state = { toasts: [], revision: 0 };
  const add = (input) => { state = toastReducer(state, { type: 'notify', toast: createToast(input, 'save-1') }); };
  add({ title: 'Nicht gespeichert', variant: 'error' });
  const firstRevision = state.toasts[0].revision;
  add({ title: 'Gespeichert', variant: 'success' });
  assert.equal(state.toasts.length, 1);
  assert.equal(state.toasts[0].title, 'Gespeichert');
  assert.ok(state.toasts[0].revision > firstRevision);
  state = toastReducer(state, { type: 'dismiss', id: 'save-1' });
  assert.equal(state.toasts.length, 0);
  assert.equal(toastReducer(state, { type: 'dismiss', id: 'missing' }), state);
});

test('pausing preserves the remaining duration and repeated resume calls cannot create extra timers', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'], now: 1000 });
  let expired = 0;
  const timer = createToastTimer(() => expired++, 8000);
  timer.resume();
  timer.resume();
  t.mock.timers.tick(3000);
  timer.pause();
  t.mock.timers.tick(60000);
  assert.equal(expired, 0);
  timer.resume();
  t.mock.timers.tick(4999);
  assert.equal(expired, 0);
  t.mock.timers.tick(1);
  assert.equal(expired, 1);
  timer.resume();
  t.mock.timers.tick(60000);
  assert.equal(expired, 1);
});

test('persistent messages and cancelled timers never expire', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'] });
  let expired = 0;
  const persistent = createToastTimer(() => expired++, 0);
  const cancelled = createToastTimer(() => expired++, 8000);
  persistent.resume();
  cancelled.resume();
  cancelled.cancel();
  cancelled.resume();
  t.mock.timers.tick(60000);
  assert.equal(expired, 0);
});
