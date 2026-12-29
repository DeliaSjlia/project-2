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
let OwnWordEditDialog;
let OwnWordDeleteDialog;
let SystemMessagesProvider;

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
  ({ default: OwnWordEditDialog } = await server.ssrLoadModule('/src/components/ownVocabulary/OwnWordEditDialog.jsx'));
  ({ default: OwnWordDeleteDialog } = await server.ssrLoadModule('/src/components/ownVocabulary/OwnWordDeleteDialog.jsx'));
  ({ default: SystemMessagesProvider } = await server.ssrLoadModule('/src/components/SystemMessagesProvider.jsx'));
});

after(async () => {
  await server?.close();
});

beforeEach(() => setWords([]));

function setWords(words, error = null) {
  userWordsMock.result = { words, error, retry: () => {} };
}

function render(url) {
  return renderToStaticMarkup(createElement(SystemMessagesProvider, null,
    createElement(MemoryRouter, { initialEntries: [url] },
      createElement(Routes, null,
        createElement(Route, { path: '/', element: 'Startseite' }),
        createElement(Route, {
          path: '/:language/vocabulary/own',
          element: createElement(OwnVocabularyPage, { userId: 'user-1' }),
        })))));
}

test('the form asks for both languages, and for a reading only in Japanese', () => {
  for (const [language, label, hasReading] of [['es', 'Spanisch', false], ['it', 'Italienisch', false], ['ja', 'Japanisch', true]]) {
    const html = render(getOwnVocabularyHref(language));
    assert.match(html, new RegExp(`checked="" value="${language}"`), 'the picker shows the language of the page');
    assert.match(html, new RegExp(`<label>${label}<input[^>]*lang="${language}"[^>]*name="targetText"`));
    assert.equal((html.match(/required=""/g) ?? []).length, 2);
    assert.equal(html.includes('name="hiragana"'), hasReading);
    assert.ok(html.includes('href="/"'), 'Zurück leads to the start page');
  }
});

test('the list shows every word with a checkbox under a header row with the languages', () => {
  setWords([
    { id: 'w1', sourceText: 'Katze', targetText: '猫', hiragana: 'ねこ' },
    { id: 'w2', sourceText: 'Hallo', targetText: 'こんにちは' },
  ]);
  const html = render(getOwnVocabularyHref('ja'));
  assert.match(html, /Deine Vokabeln \(2\)/);
  assert.match(html, /猫 \(ねこ\)/);
  assert.match(html, /<th scope="col">Deutsch<\/th><th scope="col">Japanisch<\/th>/);
  assert.doesNotMatch(html, /aria-label="Alle Vokabeln auswählen"/, 'no select-all checkbox in the header');
  assert.match(html, /<button[^>]*>.*Alle auswählen</, 'select all is a button');
  assert.match(html, /aria-label="„Katze“ auswählen"/);
  assert.match(html, /aria-label="„Hallo“ auswählen"/);
  assert.doesNotMatch(html, /löschen"/, 'rows have no delete button of their own');
  assert.match(html, /<button[^>]*aria-label="„Katze“ bearbeiten"/, 'every row has an edit button');
  assert.match(html, /<button[^>]*aria-label="„Hallo“ bearbeiten"/);
  const deleteButton = /<button[^>]*>(?:(?!<\/button>).)*Alle löschen/.exec(html)[0];
  assert.match(deleteButton, /aria-disabled="true"/, 'nothing is selected yet');
  assert.doesNotMatch(deleteButton, /\sdisabled=""/, 'it stays focusable, so it can be found');
  const hintId = /aria-describedby="([^"]+)"/.exec(deleteButton)[1];
  assert.match(html, new RegExp(`id="${hintId}"[^>]*>\\s*Wähle zuerst Vokabeln aus`), 'and says what to do first');
  assert.doesNotMatch(html, /<p role="status"/, 'delete and save messages go to the system messages');
  assert.match(html, /<div aria-live="polite"/, 'whose live regions are ready');
  assert.doesNotMatch(html, /<dialog/, 'the dialogs are shown only while confirming or editing');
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

test('the edit dialog starts with the word, in the fields of the add form', () => {
  const html = renderToStaticMarkup(createElement(OwnWordEditDialog, {
    userId: 'user-1',
    word: { id: 'w1', sourceText: 'Katze', targetText: '猫', hiragana: 'ねこ' },
    targetLanguage: 'ja',
    onClose: () => {},
  }));
  assert.match(html, /<dialog[^>]*aria-labelledby="([^"]+)"[^>]*>.*<h2 id="\1"[^>]*>Vokabel bearbeiten<\/h2>/);
  assert.match(html, /name="sourceText"[^>]*value="Katze"/);
  assert.match(html, /name="targetText"[^>]*value="猫"/);
  assert.match(html, /name="hiragana"[^>]*value="ねこ"/);
  const formId = /<form id="([^"]+)"/.exec(html)[1];
  assert.match(html, new RegExp(`Abbrechen.*<button[^>]*form="${formId}"[^>]*type="submit"[^>]*>.*Speichern`),
    'Speichern submits the form from the button row');
});

test('without a reading, the Japanese edit dialog has an empty reading field', () => {
  const html = renderToStaticMarkup(createElement(OwnWordEditDialog, {
    userId: 'user-1',
    word: { id: 'w2', sourceText: 'Hallo', targetText: 'こんにちは' },
    targetLanguage: 'ja',
    onClose: () => {},
  }));
  assert.match(html, /name="hiragana"[^>]*value=""/);
});

test('the delete confirmation names a single word, and several without a count', () => {
  const render = (words) => renderToStaticMarkup(createElement(OwnWordDeleteDialog, { words, onConfirm: () => {}, onClose: () => {} }));
  const one = render([{ id: 'w1', sourceText: 'Katze' }]);
  assert.match(one, /<dialog[^>]*role="alertdialog"/);
  assert.match(one, /Vokabel löschen\?/);
  assert.match(one, /„Katze“ wird endgültig gelöscht/);
  const two = render([{ id: 'w1', sourceText: 'Katze' }, { id: 'w2', sourceText: 'Hund' }]);
  assert.match(two, />Vokabeln löschen\?</, 'no count in the title');
  assert.match(two, /Die ausgewählten Vokabeln werden endgültig gelöscht/);
  assert.match(two, /Abbrechen.*Löschen/, 'Abbrechen comes first');
});
