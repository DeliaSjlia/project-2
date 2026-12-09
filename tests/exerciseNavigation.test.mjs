import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';
import { getExerciseHref } from '../src/utils/exerciseNavigation.js';

let server;
let HomePage;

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
});

after(async () => {
  await server?.close();
});

function render(url) {
  return renderToStaticMarkup(createElement(MemoryRouter, { initialEntries: [url] },
    createElement(HomePage)));
}

function backHref(html) {
  const backLink = [...html.matchAll(/<a\b[^>]*>[\s\S]*?<\/a>/g)]
    .find(([link]) => link.includes('>Zurück</span>'))?.[0];
  assert.ok(backLink, 'Zurück must be an anchor');
  const href = backLink.match(/href="([^"]+)"/)?.[1];
  assert.ok(href, 'Zurück must have an href');
  return href.replaceAll('&amp;', '&');
}

test('exercise entry points are real navigation links', () => {
  const html = render('/?language=it');
  for (const exercise of ['vocabulary', 'translation', 'missingWord']) {
    assert.ok(html.includes(`href="/?language=it&amp;exercise=${exercise}"`));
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
      assert.equal(new URL(homeHref, 'https://example.test').searchParams.get('language'), targetLanguage);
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
