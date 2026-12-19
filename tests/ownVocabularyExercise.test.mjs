import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter, Route, Routes } from 'react-router';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';
import { getExerciseHref } from '../src/utils/exerciseNavigation.js';

const mockContentHook = fileURLToPath(new URL('./mocks/useExerciseContent.mock.js', import.meta.url));
const mockUserWords = fileURLToPath(new URL('./mocks/useUserWords.mock.js', import.meta.url));
const own = { exerciseType: 'vocabulary', difficulty: 'own' };
const words = [
  { id: 'w1', sourceText: 'der Hund', targetText: 'el perro', sourceLanguage: 'de', targetLanguage: 'es' },
  { id: 'w2', sourceText: 'das Haus', targetText: 'la casa', sourceLanguage: 'de', targetLanguage: 'es' },
];
const cat = { id: 'w3', sourceText: 'Katze', targetText: '猫', sourceLanguage: 'de', targetLanguage: 'ja' };

let server;
let ExercisePage;
let userWordsMock;

before(async () => {
  server = await createServer({
    server: { middlewareMode: true, hmr: false },
    plugins: [{
      name: 'mock-content',
      enforce: 'pre',
      resolveId(id) {
        if (id.endsWith('/hooks/useUserWords.js')) return mockUserWords;
        return id.endsWith('/hooks/useExerciseContent.js') ? mockContentHook : null;
      },
    }],
  });
  ({ default: ExercisePage } = await server.ssrLoadModule('/src/pages/ExercisePage.jsx'));
  ({ userWordsMock } = await server.ssrLoadModule(mockUserWords));
});

after(async () => {
  await server?.close();
});

function render(url, ownWords, { error = null, userId = 'user-1' } = {}) {
  userWordsMock.result = { words: ownWords, error, retry: () => {} };
  return renderToStaticMarkup(createElement(MemoryRouter, { initialEntries: [url] },
    createElement(Routes, null,
      createElement(Route, { path: '/:language/:exercise', element: createElement(ExercisePage, { userId }) }))));
}

test('own words are offered as a group of their own below the difficulties', () => {
  const html = render('/es/vocabulary', words);
  assert.ok(html.indexOf('Hard (') < html.indexOf('Eigene Vokabeln (2 Wörter)'));
  assert.match(html, /href="\/es\/vocabulary\?difficulty=own"/);
  assert.match(render('/es/vocabulary', [words[0]]), /Eigene Vokabeln \(1 Wort\)/);
});

test('without own words the selection does not mention them', () => {
  for (const ownWords of [[], null]) {
    assert.doesNotMatch(render('/es/vocabulary', ownWords), /Eigene Vokabeln|href="\/es\/vocabulary\/own"/);
  }
});

test('the other exercises and guests have no own words', () => {
  for (const url of ['/es/translation', '/es/missing-word']) {
    assert.doesNotMatch(render(url, words), /Eigene Vokabeln/);
  }
  assert.doesNotMatch(render('/es/vocabulary', words, { userId: null }), /Eigene Vokabeln/);
});

test('loading or failing own words do not block the normal exercises', () => {
  assert.match(render('/es/vocabulary', null), /difficulty=beginner/);

  const failed = render('/es/vocabulary', null, { error: new Error('denied') });
  assert.match(failed, /Deine eigenen Vokabeln konnten nicht geladen werden/);
  assert.match(failed, /difficulty=beginner/);

  const round = render(getExerciseHref({
    exerciseType: 'vocabulary', targetLanguage: 'es', difficulty: 'beginner', groupIds: ['es-beginner-food'], practice: true,
  }), null, { error: new Error('denied') });
  assert.match(round, /Aufgabe 1 von/);
});

test('own words go straight to the direction, without topics', () => {
  const html = render(getExerciseHref({ ...own, targetLanguage: 'es' }), words);
  assert.doesNotMatch(html, /Themengruppen/);
  assert.match(html, /Übersetzungsrichtung/);
  assert.match(html, /2 Übungen ausgewählt/);
  assert.match(html, /practice=1/);
});

test('a round contains only own words, in the chosen direction', () => {
  const forward = render(getExerciseHref({ ...own, targetLanguage: 'es', practice: true }), words);
  assert.match(forward, /Aufgabe 1 von 2/);
  assert.match(forward, /der Hund/);
  const reverse = render(getExerciseHref({ ...own, targetLanguage: 'es', practice: true, direction: 'reverse' }), words);
  assert.match(reverse, /el perro/);
});

test('a difficulty never contains own words', () => {
  const html = render(getExerciseHref({ exerciseType: 'vocabulary', targetLanguage: 'es', difficulty: 'beginner', groupIds: ['own'] }), words);
  assert.match(html, /0 Übungen ausgewählt/);
  assert.doesNotMatch(html, /value="own"/);
});

test('opening a round by link waits for the words, and an empty list offers to add some', () => {
  const url = getExerciseHref({ ...own, targetLanguage: 'es', practice: true });
  assert.match(render(url, null), /Vokabeln werden geladen/);
  const empty = render(url, []);
  assert.match(empty, /Eigene Vokabeln hinzufügen/);
  assert.doesNotMatch(empty, /Übung starten/);
});

test('the reading switch appears only for own words with a reading', () => {
  for (const practice of [false, true]) {
    const url = getExerciseHref({ ...own, targetLanguage: 'ja', practice });
    assert.doesNotMatch(render(url, [cat]), /role="switch"/);
    assert.match(render(url, [{ ...cat, hiragana: 'ねこ' }]), /role="switch"/);
  }
});
