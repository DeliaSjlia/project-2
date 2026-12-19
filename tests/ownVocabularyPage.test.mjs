import test, { before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter, Route, Routes } from 'react-router';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';
import { getOwnVocabularyHref } from '../src/utils/exerciseNavigation.js';

const mockFirebase = fileURLToPath(new URL('./mocks/firebase.mock.js', import.meta.url));
const mockUserWords = fileURLToPath(new URL('./mocks/useUserWords.mock.js', import.meta.url));

let server;
let OwnVocabularyPage;
let userWordsMock;

before(async () => {
  server = await createServer({
    server: { middlewareMode: true, hmr: false },
    plugins: [{
      name: 'mock-user-words',
      enforce: 'pre',
      resolveId(id) {
        if (id === '../firebase.js') return mockFirebase;
        return id.endsWith('/hooks/useUserWords.js') ? mockUserWords : null;
      },
    }],
  });
  ({ default: OwnVocabularyPage } = await server.ssrLoadModule('/src/pages/OwnVocabularyPage.jsx'));
  ({ userWordsMock } = await server.ssrLoadModule(mockUserWords));
});

after(async () => {
  await server?.close();
});

beforeEach(() => setWords([]));

function setWords(words, error = null) {
  userWordsMock.result = { words, error, retry: () => {} };
}

function render(url) {
  return renderToStaticMarkup(createElement(MemoryRouter, { initialEntries: [url] },
    createElement(Routes, null,
      createElement(Route, { path: '/', element: 'Startseite' }),
      createElement(Route, {
        path: '/:language/vocabulary/own',
        element: createElement(OwnVocabularyPage, { userId: 'user-1' }),
      }))));
}

test('the form asks for both languages, and for a reading only in Japanese', () => {
  for (const [language, label, hasReading] of [['es', 'Spanisch', false], ['it', 'Italienisch', false], ['ja', 'Japanisch', true]]) {
    const html = render(getOwnVocabularyHref(language));
    assert.ok(html.includes(`Eigene Vokabeln · ${label}`));
    assert.equal((html.match(/required=""/g) ?? []).length, 2);
    assert.equal(html.includes('name="hiragana"'), hasReading);
    assert.ok(html.includes('href="/"'), 'Zurück leads to the start page');
  }
});

test('the list shows every word with its own delete button', () => {
  setWords([
    { id: 'w1', sourceText: 'Katze', targetText: '猫', hiragana: 'ねこ' },
    { id: 'w2', sourceText: 'Hallo', targetText: 'こんにちは' },
  ]);
  const html = render(getOwnVocabularyHref('ja'));
  assert.match(html, /Deine Vokabeln \(2\)/);
  assert.match(html, /猫 \(ねこ\)/);
  assert.match(html, /aria-label="„Katze“ löschen"/);
  assert.match(html, /aria-label="„Hallo“ löschen"/);
});

test('HTML in a word is shown as text', () => {
  setWords([{ id: 'w1', sourceText: '<img src=x onerror=alert(1)>', targetText: '<script>alert(1)</script>' }]);
  const html = render(getOwnVocabularyHref('es'));
  assert.doesNotMatch(html, /<img|<script/);
  assert.match(html, /&lt;script&gt;/);
});

test('loading, empty and failed lists are told apart', () => {
  const url = getOwnVocabularyHref('es');
  assert.match(render(url), /noch keine eigenen Vokabeln/);

  setWords(null);
  assert.match(render(url), /werden geladen/);

  setWords(null, new Error('offline'));
  const failed = render(url);
  assert.match(failed, /konnten nicht geladen werden/);
  assert.match(failed, /Erneut versuchen/);
  assert.doesNotMatch(failed, /werden geladen|noch keine/);
});

test('an unknown language does not show the page', () => {
  assert.doesNotMatch(render('/xx/vocabulary/own'), /Eigene Vokabeln/);
});
