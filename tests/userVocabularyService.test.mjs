import test, { before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const mockFirebase = fileURLToPath(new URL('./mocks/firebase.mock.js', import.meta.url));
const mockFirestore = fileURLToPath(new URL('./mocks/firestore.mock.js', import.meta.url));
const word = { sourceText: 'das Haus', targetText: 'la casa', targetLanguage: 'es' };

let server;
let service;
let auth;
let firestoreMock;

before(async () => {
  server = await createServer({
    server: { middlewareMode: true, hmr: false },
    resolve: { alias: { 'firebase/firestore': mockFirestore } },
    plugins: [{
      name: 'mock-firebase-app',
      enforce: 'pre',
      resolveId(id) {
        return id === '../firebase.js' ? mockFirebase : null;
      },
    }],
  });
  service = await server.ssrLoadModule('/src/services/userVocabularyService.js');
  ({ auth } = await server.ssrLoadModule(mockFirebase));
  ({ firestoreMock } = await server.ssrLoadModule(mockFirestore));
});

after(async () => {
  await server?.close();
});

beforeEach(() => {
  firestoreMock.reset();
  auth.currentUser = { uid: 'user-1' };
});

test('a word is saved under its owner with the server time', async () => {
  assert.equal(await service.addUserWord('user-1', word), 'new-id');
  assert.deepEqual(firestoreMock.writes, [
    { type: 'add', name: 'users/user-1/vocabulary', data: { ...word, createdAt: 'server-timestamp' } },
  ]);
});

test('an invalid word is not saved', async () => {
  await assert.rejects(service.addUserWord('user-1', { ...word, targetText: ' ' }), /Bitte fülle/);
  assert.deepEqual(firestoreMock.writes, []);
});

test('a word is deleted from its owner\'s list', async () => {
  await service.deleteUserWord('user-1', 'w1');
  assert.deepEqual(firestoreMock.writes, [{ type: 'delete', name: 'users/user-1/vocabulary/w1' }]);
});

test('nothing is written for a signed-out or different user', async () => {
  for (const currentUser of [null, { uid: 'user-2' }]) {
    auth.currentUser = currentUser;
    await assert.rejects(service.addUserWord('user-1', word), /melde dich an/);
    await assert.rejects(service.deleteUserWord('user-1', 'w1'), /melde dich an/);
  }
  assert.deepEqual(firestoreMock.writes, []);
});

test('a subscription delivers the words of one language, newest first', () => {
  const received = [];
  const errors = [];
  const unsubscribe = service.subscribeToUserWords(
    'user-1', 'es', (words) => received.push(words), (error) => errors.push(error),
  );
  const [subscription] = firestoreMock.subscriptions;
  assert.equal(subscription.reference.name, 'users/user-1/vocabulary');
  assert.deepEqual(subscription.reference.condition, { field: 'targetLanguage', op: '==', value: 'es' });

  const entry = (id, millis) => ({
    id,
    // Like Firestore: without "estimate", a word still being saved has no time.
    data: (options) => ({
      ...word,
      createdAt: options?.serverTimestamps === 'estimate' ? { toMillis: () => millis } : null,
    }),
  });
  subscription.onNext({ docs: [entry('old', 1), entry('new', 3), entry('middle', 2)] });
  assert.deepEqual(received[0].map(({ id }) => id), ['new', 'middle', 'old']);
  assert.equal(received[0][0].sourceLanguage, 'de');

  const error = new Error('offline');
  subscription.onError(error);
  assert.deepEqual(errors, [error]);

  unsubscribe();
  assert.equal(subscription.active, false);
});
