import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { createServer } from 'vite';

let server;
let LearningStatistics;
let HomePage;
let setStatistics;

before(async () => {
  const mockId = '\0learning-statistics-mock';
  server = await createServer({
    server: { middlewareMode: true, hmr: false },
    plugins: [{
      name: 'mock-learning-statistics',
      enforce: 'pre',
      resolveId(source) {
        if (source.includes('hooks/useLearningStatistics')) return mockId;
      },
      load(id) {
        if (id === mockId) return `
          let statistics;
          export function setStatistics(value) { statistics = value; }
          export default function useLearningStatistics() { return statistics; }
        `;
      },
    }],
  });
  ({ default: LearningStatistics } = await server.ssrLoadModule('/src/components/LearningStatistics.jsx'));
  ({ default: HomePage } = await server.ssrLoadModule('/src/pages/HomePage.jsx'));
  ({ setStatistics } = await server.ssrLoadModule(mockId));
});

after(async () => { await server?.close(); });

function renderStatistics({ statistics = {}, ...props } = {}, Component = LearningStatistics) {
  setStatistics({
    isLoading: false, error: null, fromCache: false,
    completedExercises: 12, currentStreak: 1, longestStreak: 5,
    byLanguage: [],
    ...statistics,
  });
  return renderToStaticMarkup(createElement(MemoryRouter, null,
    createElement(Component, { userId: 'learner', authLoading: false, ...props }),
  ));
}

test('statistics display completion totals and streaks with a decorative illustration', () => {
  const html = renderStatistics();
  const titleId = html.match(/<h2 id="([^"]+)">Deine Statistik<\/h2>/)?.[1];
  assert.ok(titleId);
  assert.ok(html.includes(`aria-labelledby="${titleId}"`));
  assert.match(html, /<img[^>]*src="[^"]+"[^>]*alt=""[^>]*aria-hidden="true"/);
  assert.match(html, /<dt>Abgeschlossene Übungen<\/dt><dd>12<\/dd>/);
  assert.match(html, /<dt>Aktuelle Lernserie<\/dt><dd>1 <span>Tag<\/span><\/dd>/);
  assert.match(html, /<dt>Längste Lernserie<\/dt><dd>5 <span>Tage<\/span><\/dd>/);
});

test('new learners see honest zero totals and encouragement', () => {
  const html = renderStatistics({ statistics: { completedExercises: 0, currentStreak: 0, longestStreak: 0 } });
  assert.match(html, /<dd>0<\/dd>/);
  assert.equal((html.match(/<dd>0 <span>Tage<\/span><\/dd>/g) ?? []).length, 2);
  assert.match(html, /Deine erste abgeschlossene Übung/);
});

test('guests get a sign-in link without another account’s statistics', () => {
  const html = renderStatistics({ userId: undefined });
  assert.match(html, /href="\/login"/);
  assert.match(html, /Jetzt anmelden/);
  assert.doesNotMatch(html, /<dl\b|<dd\b/);
  assert.doesNotMatch(html, /aria-expanded|Deine Übungen nach Sprache/);
});

test('auth and statistics loading states hide totals and sign-in actions', () => {
  for (const props of [{ authLoading: true, userId: undefined }, { statistics: { isLoading: true } }]) {
    const html = renderStatistics(props);
    assert.match(html, /aria-busy="true"/);
    assert.match(html, /role="status">Deine Statistik wird geladen …/);
    assert.doesNotMatch(html, /<dl\b|Jetzt anmelden|aria-expanded/);
  }
});

test('a failed subscription shows an accessible error without misleading zero totals', () => {
  const html = renderStatistics({ statistics: { error: new Error('offline') } });
  assert.match(html, /role="alert">Deine Statistik konnte nicht geladen werden/);
  assert.doesNotMatch(html, /<dl\b/);
  assert.doesNotMatch(html, /aria-expanded/);
});

test('details start collapsed with a named icon button linked to the hidden panel', () => {
  const html = renderStatistics();
  const button = html.match(/<button\b[^>]*aria-expanded="false"[^>]*>[\s\S]*?<\/button>/)?.[0];
  assert.ok(button);
  assert.match(button, /type="button"/);
  assert.match(button, /Details anzeigen/);
  assert.match(button, /aria-hidden="true"><svg/);
  const panelId = button.match(/aria-controls="([^"]+)"/)?.[1];
  assert.ok(panelId);
  assert.ok(html.includes(`<div id="${panelId}" hidden=""`));
});

test('details show each practised language and its exercise type totals', () => {
  const html = renderStatistics({ statistics: { byLanguage: [
    { targetLanguage: 'es', completedExercises: 3, byExerciseType: { vocabulary: 2, translation: 1, missingWord: 0 } },
    { targetLanguage: 'ja', completedExercises: 1, byExerciseType: { vocabulary: 0, translation: 0, missingWord: 1 } },
  ] } });
  const spanish = html.slice(html.indexOf('<h4>Spanisch</h4>'), html.indexOf('<h4>Japanisch</h4>'));
  const japanese = html.slice(html.indexOf('<h4>Japanisch</h4>'));
  assert.match(spanish, /<strong>3<\/strong> abgeschlossene Übungen/);
  assert.match(spanish, /<dt>Vokabeln<\/dt><dd>2<\/dd>/);
  assert.match(spanish, /<dt>Übersetzung<\/dt><dd>1<\/dd>/);
  assert.match(spanish, /<dt>Lückentext<\/dt><dd>0<\/dd>/);
  assert.match(japanese, /<strong>1<\/strong> abgeschlossene Übung<\/p>/);
  assert.match(japanese, /<dt>Lückentext<\/dt><dd>1<\/dd>/);
  assert.doesNotMatch(html, /<h4>Italienisch<\/h4>/);
});

test('empty details explain when the language breakdown becomes available', () => {
  const html = renderStatistics({ statistics: { completedExercises: 0 } });
  assert.match(html, /Sobald du eine Übung abschliesst/);
  assert.doesNotMatch(html, /<h4>/);
});

test('cached totals stay visible with their sync status', () => {
  const html = renderStatistics({ statistics: { fromCache: true } });
  assert.match(html, /<dd>12<\/dd>/);
  assert.match(html, /role="status">Zwischengespeicherte Statistik/);
  assert.doesNotMatch(renderStatistics(), /Zwischengespeicherte Statistik/);
});

test('the home page introduces the app before its single statistics section', () => {
  const html = renderStatistics({}, HomePage);
  assert.ok(html.indexOf('<h1>') < html.indexOf('Deine Statistik'));
  assert.equal((html.match(/>Deine Statistik<\/h2>/g) ?? []).length, 1);
});
