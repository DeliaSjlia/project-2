import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

let server, WrittenQuestion, TranslationPrompt;
const noop = () => {};
const item = {
  id: 'translation', sourceLanguage: 'de', targetLanguage: 'ja',
  prompt: 'Ich trinke Wasser.', acceptedAnswers: ['水を飲みます。'],
  acceptedRomaji: ['mizu o nomimasu'], hiragana: 'みずをのみます',
};

before(async () => {
  server = await createServer({ server: { middlewareMode: true, hmr: false } });
  ({ default: WrittenQuestion } = await server.ssrLoadModule('/src/components/exercises/WrittenQuestion.jsx'));
  ({ TranslationPrompt } = await server.ssrLoadModule('/src/components/TranslationExercise.jsx'));
});

after(async () => { await server?.close(); });

function render(props = {}) {
  return renderToStaticMarkup(createElement(WrittenQuestion, {
    item, result: null, ignoreAccents: true, targetLanguage: 'ja',
    showHiragana: true, recordAnswer: noop, next: noop, isLast: false,
    renderPrompt: TranslationPrompt, ...props,
  }));
}

test('written answers use a labelled native textarea without leaking the solution before checking', () => {
  const html = render();
  const textarea = html.match(/<textarea\b[^>]*>/)?.[0];
  assert.ok(textarea);
  const inputId = textarea.match(/id="([^"]+)"/)?.[1];
  assert.ok(inputId);
  assert.ok(html.includes(`<label for="${inputId}">Deine Übersetzung</label>`));
  assert.match(textarea, /name="answer"/);
  assert.match(textarea, /lang="ja"/);
  assert.match(textarea, /required=""/);
  assert.doesNotMatch(textarea, /readonly|aria-invalid/i);
  const descriptionId = textarea.match(/aria-describedby="([^"]+)"/)?.[1];
  assert.ok(descriptionId && html.includes(`id="${descriptionId}"`));
  const formTitleId = html.match(/<form[^>]*aria-labelledby="([^"]+)"/)?.[1];
  assert.ok(formTitleId && html.includes(`<h2 id="${formTitleId}"`));
  assert.match(html, /Ich trinke Wasser\./);
  assert.match(html, /Übersetze ins Japanische:/);
  assert.match(html, /<button[^>]*type="submit"[^>]*disabled=""/);
  assert.match(html, /Antwort prüfen/);
  assert.doesNotMatch(html, /水を飲みます|みずをのみます|Richtige Schreibweise|Tipp anzeigen/);
});

test('a real hint has a named disclosure and stays separate from the answer field description while hidden', () => {
  const html = render({ item: { ...item, hint: 'Achte auf die höfliche Form.' } });
  const hintButton = html.match(/<button[^>]*aria-expanded="false"[^>]*>[\s\S]*?<\/button>/)?.[0];
  assert.ok(hintButton);
  assert.match(hintButton, /type="button"/);
  assert.match(hintButton, /Tipp anzeigen/);
  const hintId = hintButton.match(/aria-controls="([^"]+)"/)?.[1];
  assert.ok(hintId);
  assert.match(html, new RegExp(`<p id="${hintId}"[^>]*hidden=""`));
  const textarea = html.match(/<textarea\b[^>]*>/)?.[0];
  assert.ok(textarea && !textarea.includes(hintId));
});

test('an incorrect checked answer stays readable and links the field to its live feedback', () => {
  const html = render({ result: { correct: false, answer: 'wrong answer' } });
  const textarea = html.match(/<textarea\b[^>]*>/)?.[0];
  assert.match(textarea, /readonly=""/i);
  assert.match(textarea, /aria-invalid="true"/);
  assert.match(html, />wrong answer<\/textarea>/);
  const feedbackId = html.match(/<div id="([^"]+)"[^>]*role="status"/)?.[1];
  assert.ok(feedbackId && textarea.includes(feedbackId));
  assert.match(html, /Noch nicht richtig\./);
  assert.match(html, /水を飲みます。/);
  assert.match(html, /Lesung: <span lang="ja">みずをのみます/);
  assert.match(html, />Weiter<\/span>/);
  assert.doesNotMatch(html, /<button[^>]*type="submit"|>Antwort prüfen<\/span>/);
});

test('a correct final answer offers results and respects the reading preference', () => {
  const html = render({ result: { correct: true, answer: 'mizu o nomimasu' }, isLast: true, showHiragana: false });
  assert.match(html, /Richtig!/);
  assert.match(html, /readonly=""/i);
  assert.match(html, />mizu o nomimasu<\/textarea>/);
  assert.match(html, />Ergebnis anzeigen<\/span>/);
  assert.doesNotMatch(html, /aria-invalid|Lesung:|みずをのみます|type="submit"/);
});
