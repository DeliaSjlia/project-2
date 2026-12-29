import test from 'node:test';
import assert from 'node:assert/strict';
import { getAuthErrorMessage, describeAuthError } from '../src/utils/authErrors.js';

test('unknown errors fall back to a generic message', () => {
  assert.equal(getAuthErrorMessage({ code: 'auth/something-new' }), 'Authentifizierung fehlgeschlagen.');
  assert.equal(getAuthErrorMessage(new Error('offline')), 'Authentifizierung fehlgeschlagen.');
});

test('errors about an input name the input, so they stay in the form', () => {
  for (const [code, field] of [
    ['auth/email-already-in-use', 'email'],
    ['auth/invalid-email', 'email'],
    ['auth/missing-email', 'email'],
    ['auth/weak-password', 'password'],
    ['auth/missing-password', 'password'],
    ['auth/invalid-credential', 'password'],
  ]) {
    const { message, field: describedField } = describeAuthError({ code });
    assert.equal(describedField, field, code);
    assert.equal(message, getAuthErrorMessage({ code }));
  }
});

test('errors about the system have no input, so they go to a system message', () => {
  for (const code of ['auth/network-request-failed', 'auth/too-many-requests', 'auth/user-disabled',
    'auth/operation-not-allowed', 'auth/something-new']) {
    assert.equal(describeAuthError({ code }).field, null, code);
  }
  assert.deepEqual(describeAuthError(new Error('offline')), { message: 'Authentifizierung fehlgeschlagen.', field: null });
});
