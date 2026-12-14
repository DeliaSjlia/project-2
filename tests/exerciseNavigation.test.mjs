import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter, Route, Routes } from 'react-router';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';
import { getExerciseHref } from '../src/utils/exerciseNavigation.js';

let server;
let HomePage;
let ExercisePage;

before(async () => {
  const mockContentHook = fileURLToPath(new URL('./mocks/useExerciseContent.mock.js', import.meta.url));
  server = await createServer({
    server: { middlewareMode: true, hmr: false },
    plugins: [{
      name: 'mock-exercise-content',
      enforce: 'pre',
      resolveId(id) {
        return id.endsWith('/hooks/useExerciseContent.js') ? mockContentHook : null;
      },
    }],
  });
  ({ default: HomePage } = await server.ssrLoadModule('/src/pages/HomePage.jsx'));
  ({ default: ExercisePage } = await server.ssrLoadModule('/src/pages/ExercisePage.jsx'));
});

after(async () => {
  await server?.close();
});

function render(url) {
  // The same routes as in App.jsx.
  return renderToStaticMarkup(createElement(MemoryRouter, { initialEntries: [url] },
    createElement(Routes, null,
      createElement(Route, { path: '/', element: createElement(HomePage) }),
      createElement(Route, { path: '/:language/:exercise', element: createElement(ExercisePage) }))));
}

function backHref(html) {
  const backLink = [...html.matchAll(/<a\b[^>]*>[\s\S]*?<\/a>/g)]
    .find(([link]) => link.includes('>Zurück</span>'))?.[0];
  assert.ok(backLink, 'Zurück must be an anchor');
  const href = backLink.match(/href="([^"]+)"/)?.[1];
  assert.ok(href, 'Zurück must have an href');
  return href.replaceAll('&amp;', '&');
}

test('exercise entry points are real navigation links in the saved language', () => {
  const saved = new Map([['selectedLanguage', 'it']]);
  globalThis.localStorage = { getItem: (key) => saved.get(key) ?? null, setItem: (key, value) => saved.set(key, value) };
  try {
    const html = render('/');
    for (const segment of ['vocabulary', 'translation', 'missing-word']) {
      assert.ok(html.includes(`href="/it/${segment}"`), segment);
    }
  } finally {
    delete globalThis.localStorage;
  }
});

test('an unknown language or exercise leads back to the start page', () => {
  for (const url of ['/xx/vocabulary', '/es/unknown']) {
    assert.doesNotMatch(render(url), /Wähle eine Schwierigkeit/);
  }
});

test('back links navigate round to groups to difficulties to home for every exercise and language', () => {
  for (const targetLanguage of ['es', 'it', 'ja']) {
    for (const exerciseType of ['vocabulary', 'translation', 'missingWord']) {
      const selection = {
        exerciseType, targetLanguage, difficulty: 'beginner',
        groupIds: [`${targetLanguage}-beginner-greetings`, `${targetLanguage}-beginner-food`],
        direction: exerciseType === 'vocabulary' ? 'reverse' : 'forward',
        showHiragana: false,
      };
      const round = render(getExerciseHref({ ...selection, practice: true }));
      assert.match(round, /Aufgabe 1 von/);
      const groupsHref = backHref(round);
      const groupsParams = new URL(groupsHref, 'https://example.test').searchParams;
      assert.equal(groupsParams.has('practice'), false);
      assert.deepEqual(groupsParams.getAll('group'), selection.groupIds);
      assert.equal(groupsParams.get('direction'), selection.direction);
      assert.equal(groupsParams.get('hiragana'), '0');

      const groups = render(groupsHref);
      assert.match(groups, /Wähle deine Themengruppen/);
      assert.equal((groups.match(/type="checkbox" checked=""/g) ?? []).length, 2);
      const difficulties = render(backHref(groups));
      assert.match(difficulties, /Wähle eine Schwierigkeit/);
      const homeHref = backHref(difficulties);
      assert.equal(homeHref, '/');
      const home = render(homeHref);
      assert.match(home, /Welche Sprache wartet auf dich/);
      assert.doesNotMatch(home, /btn__label">Zurück/);
    }
  }
});

test('Japanese beginner help defaults on and explicit choices survive round navigation', () => {
  const selection = {
    exerciseType: 'vocabulary', targetLanguage: 'ja', difficulty: 'beginner',
    groupIds: ['ja-beginner-greetings'], practice: true,
  };
  const defaultParams = new URL(backHref(render(getExerciseHref(selection))), 'https://example.test').searchParams;
  assert.equal(defaultParams.get('hiragana'), '1');
  const explicitParams = new URL(backHref(render(getExerciseHref({ ...selection, showHiragana: false }))), 'https://example.test').searchParams;
  assert.equal(explicitParams.get('hiragana'), '0');
});

test('invalid or unrelated groups cannot start a round from a URL', () => {
  for (const difficulty of ['beginner', 'invalid']) {
    const html = render(getExerciseHref({
      exerciseType: 'vocabulary', targetLanguage: 'es', difficulty,
      groupIds: ['it-beginner-greetings', 'es-hard-opinions', 'missing'], practice: true,
    }));
    assert.doesNotMatch(html, /Aufgabe 1 von/);
    assert.ok(backHref(html));
  }
});
