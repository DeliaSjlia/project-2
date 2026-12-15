import test, { before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const mockFirebase = fileURLToPath(new URL('./mocks/firebase.mock.js', import.meta.url));
const mockFirestore = fileURLToPath(new URL('./mocks/firestore.mock.js', import.meta.url));

let server;
let service;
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
});

after(async () => {
  await server?.close();
});

beforeEach(async () => {
  // A fresh service module per test, so its cache starts empty.
  server.moduleGraph.invalidateAll();
  service = await server.ssrLoadModule('/src/services/exerciseContentService.js');
  ({ firestoreMock } = await server.ssrLoadModule(mockFirestore));

  firestoreMock.reset();
  firestoreMock.collections = {
    learningGroups: [
      { id: 'it-b', title: 'B', difficulty: 'medium', sourceLanguage: 'de', targetLanguage: 'it', order: 1 },
      { id: 'it-a', title: 'A', difficulty: 'beginner', sourceLanguage: 'de', targetLanguage: 'it', order: 0 },
      { id: 'es-a', title: 'A', difficulty: 'beginner', sourceLanguage: 'de', targetLanguage: 'es', order: 0 },
    ],
    exerciseItems: [
      { id: 'it-v', type: 'vocabulary', groupId: 'it-a', sourceText: 'Haus', targetText: 'casa', targetLanguage: 'it', order: 0 },
      { id: 'it-t', type: 'translation', groupId: 'it-a', prompt: 'Hallo', acceptedAnswers: ['Ciao'], targetLanguage: 'it', order: 0 },
      { id: 'es-v', type: 'vocabulary', groupId: 'es-a', sourceText: 'Haus', targetText: 'casa', targetLanguage: 'es', order: 0 },
    ],
  };
});

test('loads only the requested language, in the app shape', async () => {
  const content = await service.loadExerciseContent('it');

  assert.deepEqual(firestoreMock.reads.sort(), [
    'exerciseItems targetLanguage == it',
    'learningGroups targetLanguage == it',
  ]);
  assert.deepEqual(content.groups.map((group) => group.id), ['it-a', 'it-b']);
  assert.deepEqual(content.vocabulary.map((item) => item.id), ['it-v']);
  assert.deepEqual(content.translations.map((item) => item.id), ['it-t']);
  assert.deepEqual(content.missingWords, []);
});

test('a language is read from Firestore only once', async () => {
  await service.loadExerciseContent('it');
  await service.loadExerciseContent('it');
  assert.equal(firestoreMock.reads.length, 2);
});

test('after a failed load, the next attempt reads again', async () => {
  firestoreMock.failNextRead = true;
  await assert.rejects(service.loadExerciseContent('it'));

  const content = await service.loadExerciseContent('it');
  assert.equal(content.groups.length, 2);
});

test('a language without content in Firestore is reported as an error', async () => {
  await assert.rejects(service.loadExerciseContent('ja'), /noch keine Übungen/);
});
