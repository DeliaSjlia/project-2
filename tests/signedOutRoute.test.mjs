import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { Navigate } from 'react-router';
import { createServer } from 'vite';

let server;
let SignedOutRoute;

before(async () => {
  server = await createServer({ server: { middlewareMode: true, hmr: false } });
  ({ default: SignedOutRoute } = await server.ssrLoadModule('/src/components/SignedOutRoute.jsx'));
});

after(async () => {
  await server?.close();
});

const loginPage = createElement('form', null, 'Anmelden');

test('guests see the page', () => {
  assert.equal(SignedOutRoute({ user: null, children: loginPage }), loginPage);
});

test('while the sign-in state is still loading, the page is shown', () => {
  assert.equal(SignedOutRoute({ user: undefined, children: loginPage }), loginPage);
});

test('signed-in users are sent to the start page instead', () => {
  const result = SignedOutRoute({ user: { uid: 'u1' }, children: loginPage });
  assert.equal(result.type, Navigate);
  assert.equal(result.props.to, '/');
  assert.equal(result.props.replace, true);
});
