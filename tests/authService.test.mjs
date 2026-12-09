import test, { before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const mockFirebase = fileURLToPath(new URL('./mocks/firebase.mock.js', import.meta.url));
const mockFirebaseAuth = fileURLToPath(new URL('./mocks/firebaseAuth.mock.js', import.meta.url));

let server;
let authService;
let firebaseAuthMock;

before(async () => {
  server = await createServer({
    server: { middlewareMode: true, hmr: false },
    resolve: { alias: { 'firebase/auth': mockFirebaseAuth } },
    plugins: [{
      name: 'mock-firebase-app',
      enforce: 'pre',
      resolveId(id) {
        return id === '../firebase.js' ? mockFirebase : null;
      },
    }],
  });
  authService = await server.ssrLoadModule('/src/services/authService.js');
  ({ firebaseAuthMock } = await server.ssrLoadModule(mockFirebaseAuth));
});

after(async () => {
  await server?.close();
});

beforeEach(() => {
  firebaseAuthMock.reset();
});

test('registering saves the trimmed display name and notifies the app', async () => {
  let savedProfile;
  firebaseAuthMock.updateProfile = async (_user, profile) => { savedProfile = profile; };
  const notified = [];
  const unsubscribe = authService.subscribeToAuth((user) => notified.push(user));

  const user = await authService.register('anna@example.com', 'geheim123', '  Anna ');

  assert.deepEqual(savedProfile, { displayName: 'Anna' });
  assert.deepEqual(user, { uid: 'u1', email: 'anna@example.com', displayName: null });
  assert.equal(notified.length, 1);
  assert.equal(notified[0].uid, 'u1');
  unsubscribe();
});

test('registering still succeeds when the display name cannot be saved', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  t.mock.method(console, 'error', () => {});
  let attempts = 0;
  firebaseAuthMock.updateProfile = async () => {
    attempts += 1;
    throw new Error('profile service down');
  };
  const notified = [];
  const unsubscribe = authService.subscribeToAuth((user) => notified.push(user));

  const registering = authService.register('anna@example.com', 'geheim123', 'Anna');
  // Skip the retry delays (500 ms, then 1000 ms).
  for (let i = 0; i < 2; i++) {
    await new Promise(setImmediate);
    t.mock.timers.tick(1000);
  }
  const user = await registering;

  assert.equal(attempts, 3);
  assert.equal(user.uid, 'u1');
  assert.equal(notified.length, 1, 'the app still learns that the user is signed in');
  unsubscribe();
});
