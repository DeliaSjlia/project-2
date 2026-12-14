import test from 'node:test';
import assert from 'node:assert/strict';
import { getAuthErrorMessage } from '../src/utils/authErrors.js';

test('unknown errors fall back to a generic message', () => {
  assert.equal(getAuthErrorMessage({ code: 'auth/something-new' }), 'Authentifizierung fehlgeschlagen.');
  assert.equal(getAuthErrorMessage(new Error('offline')), 'Authentifizierung fehlgeschlagen.');
});
