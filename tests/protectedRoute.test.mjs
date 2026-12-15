import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { Navigate } from 'react-router';
import { createServer } from 'vite';

let server;
let ProtectedRoute;

before(async () => {
  server = await createServer({ server: { middlewareMode: true, hmr: false } });
  ({ default: ProtectedRoute } = await server.ssrLoadModule('/src/components/ProtectedRoute.jsx'));
});

after(async () => {
  await server?.close();
});

const protectedPage = createElement('div', null, 'Private page');

test('authenticated users can access the page', () => {
  assert.equal(
    ProtectedRoute({ user: { uid: 'u1' }, isLoading: false, children: protectedPage }),
    protectedPage,
  );
});

test('guests are redirected to login', () => {
  const result = ProtectedRoute({ user: null, isLoading: false, children: protectedPage });
  assert.equal(result.type, Navigate);
  assert.equal(result.props.to, '/login');
  assert.equal(result.props.replace, true);
});

test('waits for the initial authentication check', () => {
  assert.equal(
    ProtectedRoute({ user: undefined, isLoading: true, children: protectedPage }),
    null,
  );
});
