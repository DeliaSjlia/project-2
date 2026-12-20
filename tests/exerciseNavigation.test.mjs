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
let ExerciseSelection;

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
  ({ default: ExerciseSelection } = await server.ssrLoadModule('/src/components/exercises/ExerciseSelection.jsx'));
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
      const selectedTopics = [...groups.matchAll(/<input\b[^>]*>/g)]
        .filter(([input]) => input.includes('name="topic"') && input.includes('checked=""'));
      assert.equal(selectedTopics.length, 2);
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

test('Japanese rounds offer a labelled reading switch when the current task has Kanji', () => {
  for (const exerciseType of ['vocabulary', 'translation', 'missingWord']) {
    const html = render(getExerciseHref({
      exerciseType, targetLanguage: 'ja', difficulty: 'medium',
      groupIds: ['ja-medium-travel'], practice: true,
    }));
    assert.match(html, /role="switch"/);
    assert.match(html, /Lesung in Hiragana anzeigen/);
    assert.equal((html.match(/role="switch"/g) ?? []).length, 1);
  }
});

test('kana-only beginner cloze tasks and non-Japanese rounds have no reading switch', () => {
  const beginner = render(getExerciseHref({
    exerciseType: 'missingWord', targetLanguage: 'ja', difficulty: 'beginner',
    groupIds: ['ja-beginner-greetings'], practice: true,
  }));
  assert.doesNotMatch(beginner, /role="switch"/);
  for (const targetLanguage of ['es', 'it']) {
    const html = render(getExerciseHref({
      exerciseType: 'translation', targetLanguage, difficulty: 'medium',
      groupIds: [`${targetLanguage}-medium-travel`], practice: true,
    }));
    assert.doesNotMatch(html, /role="switch"/);
  }
});

test('direction choices follow the topics and always include one selected native radio', () => {
  for (const direction of ['forward', 'reverse']) {
    const html = render(getExerciseHref({
      exerciseType: 'vocabulary', targetLanguage: 'ja', difficulty: 'beginner',
      groupIds: ['ja-beginner-food'], direction,
    }));
    assert.ok(html.indexOf('Themengruppen</legend>') < html.indexOf('Übersetzungsrichtung</legend>'));
    const radios = [...html.matchAll(/<input\b[^>]*>/g)]
      .map(([input]) => input).filter(input => input.includes('type="radio"'));
    assert.equal(radios.length, 2);
    const selected = radios.filter(input => input.includes('checked=""'));
    assert.equal(selected.length, 1);
    assert.ok(selected[0].includes(`value="${direction}"`));
  }
});

test('each exercise setup has one main heading that names its page region', () => {
  for (const targetLanguage of ['es', 'it', 'ja']) {
    for (const exerciseType of ['vocabulary', 'translation', 'missingWord']) {
      for (const difficulty of [undefined, 'beginner']) {
        const html = render(getExerciseHref({ exerciseType, targetLanguage, difficulty }));
        assert.equal((html.match(/<h1\b/g) ?? []).length, 1);
        const titleId = html.match(/<h1 id="([^"]+)"[^>]*tabindex="-1"/)?.[1];
        assert.ok(titleId);
        assert.ok(html.includes(`aria-labelledby="${titleId}"`));
      }
    }
  }
});

test('an empty selection explains the disabled start action and announces the count', () => {
  const html = render('/ja/vocabulary?difficulty=beginner');
  assert.match(html, /role="status" aria-atomic="true"[^>]*>0 Übungen ausgewählt/);
  const startLink = [...html.matchAll(/<a\b[^>]*>[\s\S]*?<\/a>/g)]
    .find(([link]) => link.includes('>Übung starten</span>'))?.[0];
  assert.ok(startLink);
  assert.match(startLink, /aria-disabled="true"/);
  assert.match(startLink, /tabindex="-1"/);
  assert.doesNotMatch(startLink, /href=/);
  const hintId = startLink.match(/aria-describedby="([^"]+)"/)?.[1];
  assert.ok(hintId);
  assert.ok(html.includes(`id="${hintId}"`));
  assert.match(html, /Wähle mindestens eine Themengruppe aus, um zu starten/);
});

test('the start action uses all selected topics and preserves settings', () => {
  const html = render(getExerciseHref({
    exerciseType: 'vocabulary', targetLanguage: 'es', difficulty: 'beginner',
    groupIds: ['es-beginner-greetings', 'es-beginner-food'], direction: 'reverse', showHiragana: false,
  }));
  assert.match(html, /role="status" aria-atomic="true"[^>]*>7 Übungen ausgewählt/);
  const startLink = [...html.matchAll(/<a\b[^>]*>[\s\S]*?<\/a>/g)]
    .find(([link]) => link.includes('>Übung starten</span>'))?.[0];
  assert.ok(startLink);
  assert.doesNotMatch(startLink, /aria-disabled="true"/);
  const url = new URL(startLink.match(/href="([^"]+)"/)[1].replaceAll('&amp;', '&'), 'https://example.test');
  assert.equal(url.searchParams.get('practice'), '1');
  assert.equal(url.searchParams.get('direction'), 'reverse');
  assert.deepEqual(url.searchParams.getAll('group'), ['es-beginner-greetings', 'es-beginner-food']);
});

test('missing content has disabled difficulty actions and an explanatory topic empty state', () => {
  function renderEmpty(initialEntries) {
    return renderToStaticMarkup(createElement(MemoryRouter, { initialEntries },
      createElement(ExerciseSelection, { title: 'Übersetzung', exerciseType: 'translation', items: [], groups: [] })));
  }
  const difficulties = renderEmpty(['/es/translation']);
  assert.equal((difficulties.match(/aria-disabled="true"/g) ?? []).length, 3);
  assert.match(difficulties, /Es sind noch keine Lerngruppen mit Übungen vorhanden/);
  const topics = renderEmpty(['/es/translation?difficulty=beginner']);
  assert.match(topics, /Für diese Schwierigkeit sind noch keine Themengruppen verfügbar/);
  assert.doesNotMatch(topics, />Einstellungen<\/h2>/);
  assert.equal((topics.match(/<button\b[^>]*disabled=""/g) ?? []).length, 2);
});
