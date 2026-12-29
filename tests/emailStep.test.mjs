import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveEmailStep } from '../src/utils/emailStep.js';

test('an existing account continues to the password page', async () => {
  const result = await resolveEmailStep('anna@example.com', async () => true);
  assert.deepEqual(result, { path: '/login/password', email: 'anna@example.com' });
});

test('an unknown address continues to registration', async () => {
  const result = await resolveEmailStep('neu@example.com', async () => false);
  assert.deepEqual(result, { path: '/register', email: 'neu@example.com' });
});

test('the email is trimmed before the lookup and passed on trimmed', async () => {
  let lookedUp;
  const result = await resolveEmailStep('  anna@example.com ', async (email) => {
    lookedUp = email;
    return true;
  });
  assert.equal(lookedUp, 'anna@example.com');
  assert.equal(result.email, 'anna@example.com');
});

test('a failed lookup stays on the page with a readable message', async () => {
  const result = await resolveEmailStep('kaputt', async () => {
    throw { code: 'auth/invalid-email' };
  });
  assert.deepEqual(result, { error: { message: 'Bitte gib eine gültige E-Mail-Adresse ein.', field: 'email' } });
});
