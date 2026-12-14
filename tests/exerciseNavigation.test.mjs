import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { createServer } from 'vite';
import { getExerciseHref } from '../src/utils/exerciseNavigation.js';

let server;
let HomePage;

before(async () => {
  server = await createServer({ server: { middlewareMode: true, hmr: false } });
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
      const selectedTopics = [...groups.matchAll(/<input\b[^>]*>/g)]
        .filter(([input]) => input.includes('name="topic"') && input.includes('checked=""'));
      assert.equal(selectedTopics.length, 2);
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
