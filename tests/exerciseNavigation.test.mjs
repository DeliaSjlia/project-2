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
let VocabularyCard;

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
  ({ default: VocabularyCard } = await server.ssrLoadModule('/src/components/exercises/VocabularyCard.jsx'));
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

test('vocabulary cards label the native reveal button and keep the answer hidden until requested', () => {
  const word = { sourceLanguage: 'de', sourceText: 'Wasser', targetLanguage: 'ja', targetText: '水', hiragana: 'みず' };
  for (const direction of ['forward', 'reverse']) {
    const html = renderToStaticMarkup(createElement(VocabularyCard, { word, direction, showHiragana: true, onAnswer: () => {} }));
    const reveal = html.match(/<button\b[^>]*aria-expanded="false"[^>]*>[\s\S]*?<\/button>/)?.[0];
    assert.ok(reveal);
    assert.match(reveal, /type="button"/);
    const answerId = reveal.match(/aria-controls="([^"]+)"/)?.[1];
    assert.ok(answerId);
    assert.ok(html.includes(`<div id="${answerId}" hidden=""`));
    const answerHeading = html.match(/<h3[^>]*class="c-vocabulary-card__answer"[^>]*>/)?.[0];
    assert.ok(answerHeading);
    assert.match(answerHeading, /tabindex="-1"/);
    assert.ok(answerHeading.includes(`lang="${direction === 'forward' ? 'ja' : 'de'}"`));
    const answerLanguageId = answerHeading.match(/aria-describedby="([^"]+)"/)?.[1];
    assert.ok(answerLanguageId);
    assert.ok(html.includes(`id="${answerLanguageId}"`));
    for (const attribute of ['aria-labelledby', 'aria-describedby']) {
      const id = reveal.match(new RegExp(`${attribute}="([^"]+)"`))?.[1];
      assert.ok(id);
      assert.ok(html.includes(`id="${id}"`));
    }
    assert.match(reveal, /Karte aufdecken/);
    assert.doesNotMatch(html, />Noch unsicher<|>Gewusst</);
    const front = html.match(/<div class="c-vocabulary-card__front">([\s\S]*?)<\/div>/)?.[1];
    assert.ok(front);
    assert.match(front, /<h2[^>]*tabindex="-1"/);
    assert.ok(front.includes(direction === 'forward' ? '>Wasser</h2>' : '>水</h2>'));
    assert.ok(front.includes(`lang="${direction === 'forward' ? 'de' : 'ja'}"`));
  }
});

test('Hiragana readings follow the Japanese card side and respect the preference in both directions', () => {
  const word = { sourceLanguage: 'de', sourceText: 'Wasser', targetLanguage: 'ja', targetText: '水', hiragana: 'みず' };
  for (const direction of ['forward', 'reverse']) {
    for (const showHiragana of [true, false]) {
      const html = renderToStaticMarkup(createElement(VocabularyCard, { word, direction, showHiragana, onAnswer: () => {} }));
      const front = html.match(/<div class="c-vocabulary-card__front">([\s\S]*?)<\/div>/)?.[1];
      const back = html.match(/<div[^>]*hidden=""[^>]*class="c-vocabulary-card__translation">([\s\S]*?)<\/div>/)?.[1];
      assert.ok(front);
      assert.ok(back);
      assert.equal(front.includes('Lesung:'), showHiragana && direction === 'reverse');
      assert.equal(back.includes('Lesung:'), showHiragana && direction === 'forward');
    }
  }
});

test('vocabulary rounds have one main heading and native progress based on answered cards', () => {
  for (const targetLanguage of ['es', 'it', 'ja']) {
    const html = render(getExerciseHref({ exerciseType: 'vocabulary', targetLanguage, difficulty: 'beginner', groupIds: [`${targetLanguage}-beginner-food`], practice: true }));
    assert.equal((html.match(/<h1\b/g) ?? []).length, 1);
    const titleId = html.match(/<h1 id="([^"]+)"/)?.[1];
    assert.ok(titleId);
    assert.ok(html.includes(`aria-labelledby="${titleId}"`));
    assert.match(html, /<progress[^>]*aria-label="Beantwortete Karten"[^>]*value="0"[^>]*max="[1-9]\d*"/);
  }
});

test('translation rounds share the study frame and keep the selected language and answer settings', () => {
  for (const targetLanguage of ['es', 'it', 'ja']) {
    const html = render(getExerciseHref({ exerciseType: 'translation', targetLanguage, difficulty: 'medium', groupIds: [`${targetLanguage}-medium-travel`], practice: true }));
    assert.equal((html.match(/<h1\b/g) ?? []).length, 1);
    assert.match(html, /Satzbau/);
    assert.match(html, /<progress[^>]*value="0"/);
    assert.match(html, new RegExp(`<textarea[^>]*lang="${targetLanguage}"`));
    assert.match(html, /Antwort prüfen/);
    if (targetLanguage === 'ja') {
      const toggle = html.match(/<input[^>]*role="switch"[^>]*>/)?.[0];
      assert.ok(toggle);
      assert.doesNotMatch(toggle, /disabled=""/);
    } else {
      assert.match(html, /Akzente ignorieren/);
    }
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
      assert.match(round, exerciseType === 'vocabulary' ? /Karte 1<\/strong> von/ : /Aufgabe 1<\/strong> von/);
      const groupsHref = backHref(round);
      const groupsParams = new URL(groupsHref, 'https://example.test').searchParams;
      assert.equal(groupsParams.has('practice'), false);
      assert.deepEqual(groupsParams.getAll('group'), selection.groupIds);
      assert.equal(groupsParams.get('direction'), selection.direction);
      assert.equal(groupsParams.get('hiragana'), '0');

      const groups = render(groupsHref);
      assert.match(groups, />Themengruppen<\/h2>/);
      assert.doesNotMatch(groups, /Wähle deine Themengruppen/);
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
    assert.doesNotMatch(html, /(?:Aufgabe|Karte) 1<\/strong> von/);
    assert.ok(backHref(html));
  }
});

test('all Japanese rounds place the labelled Hiragana switch and info button inside the progress card', () => {
  for (const exerciseType of ['vocabulary', 'translation', 'missingWord']) {
    const html = render(getExerciseHref({
      exerciseType, targetLanguage: 'ja', difficulty: 'medium',
      groupIds: ['ja-medium-travel'], practice: true,
    }));
    const progressCard = html.match(/<div class="c-card c-exercise-progress">[\s\S]*?<\/progress><\/div>/)?.[0];
    assert.ok(progressCard, exerciseType);
    assert.match(progressCard, /role="switch"/);
    assert.match(progressCard, /class="c-choice__text">Hiragana<\/span>/);
    assert.match(progressCard, /aria-label="Informationen zur Hiragana-Lesung"/);
    assert.equal((html.match(/role="switch"/g) ?? []).length, 1);
    const toggle = html.match(/<input\b[^>]*role="switch"[^>]*>/)?.[0];
    assert.doesNotMatch(toggle, /disabled=""/);
  }
});

test('Hiragana setup controls stay visible and enable only for selected Japanese exercises containing Kanji', () => {
  for (const exerciseType of ['vocabulary', 'translation', 'missingWord']) {
    for (const { groupIds, expected } of [
      { groupIds: [], expected: false },
      { groupIds: ['ja-beginner-greetings'], expected: false },
      { groupIds: ['ja-beginner-food'], expected: true },
      { groupIds: ['ja-beginner-greetings', 'ja-beginner-food'], expected: true },
      { groupIds: ['unknown', 'ja-medium-travel'], expected: false },
    ]) {
      const html = render(getExerciseHref({ exerciseType, targetLanguage: 'ja', difficulty: 'beginner', groupIds, showHiragana: true }));
      const enabled = expected && exerciseType !== 'missingWord'; // Beginner cloze content is kana-only.
      const toggle = html.match(/<input\b[^>]*role="switch"[^>]*>/)?.[0];
      assert.ok(toggle, `${exerciseType}: ${groupIds}`);
      assert.equal(toggle.includes('disabled=""'), !enabled);
      assert.equal(toggle.includes('checked=""'), enabled);
      assert.match(html, /aria-label="Informationen zur Hiragana-Lesung"/);
      assert.match(html, />Einstellungen<\/h2>/);
    }
    const kanji = render(getExerciseHref({
      exerciseType, targetLanguage: 'ja', difficulty: 'medium', groupIds: ['ja-medium-travel'],
    }));
    const enabledToggle = kanji.match(/<input\b[^>]*role="switch"[^>]*>/)?.[0];
    assert.ok(enabledToggle);
    assert.doesNotMatch(enabledToggle, /disabled=""/);
  }
  for (const targetLanguage of ['es', 'it']) {
    const html = render(getExerciseHref({
      exerciseType: 'vocabulary', targetLanguage, difficulty: 'beginner', groupIds: [`${targetLanguage}-beginner-food`],
    }));
    assert.doesNotMatch(html, /Informationen zur Hiragana-Lesung/);
  }
});

test('kana-only current tasks keep a disabled, off Hiragana switch and an enabled info button', () => {
  for (const exerciseType of ['vocabulary', 'translation', 'missingWord']) {
    const html = render(getExerciseHref({
      exerciseType, targetLanguage: 'ja', difficulty: 'beginner',
      groupIds: ['ja-beginner-greetings'], showHiragana: true, practice: true,
    }));
    assert.match(html, exerciseType === 'vocabulary' ? /Karte 1<\/strong> von/ : /Aufgabe 1<\/strong> von/);
    const toggle = html.match(/<input\b[^>]*role="switch"[^>]*>/)?.[0];
    assert.ok(toggle);
    assert.match(toggle, /disabled=""/);
    assert.doesNotMatch(toggle, /checked=""/);
    const infoButton = [...html.matchAll(/<button\b[^>]*>[\s\S]*?<\/button>/g)]
      .map(([button]) => button).find((button) => button.includes('aria-label="Informationen zur Hiragana-Lesung"'));
    assert.ok(infoButton);
    assert.doesNotMatch(infoButton, /disabled=""/);
  }
});

test('non-Japanese rounds have no Hiragana controls', () => {
  for (const targetLanguage of ['es', 'it']) {
    for (const exerciseType of ['vocabulary', 'translation', 'missingWord']) {
      const html = render(getExerciseHref({
        exerciseType, targetLanguage, difficulty: 'medium',
        groupIds: [`${targetLanguage}-medium-travel`], practice: true,
      }));
      assert.doesNotMatch(html, /role="switch"|Informationen zur Hiragana-Lesung/);
    }
  }
});

test('Japanese cloze rounds retain the reading preference chosen during setup', () => {
  for (const showHiragana of [false, true]) {
    const html = render(getExerciseHref({
      exerciseType: 'missingWord', targetLanguage: 'ja', difficulty: 'medium',
      groupIds: ['ja-medium-travel'], showHiragana, practice: true,
    }));
    const toggle = html.match(/<input\b[^>]*role="switch"[^>]*>/)?.[0];
    assert.ok(toggle);
    assert.doesNotMatch(toggle, /disabled=""/);
    assert.equal(toggle.includes('checked=""'), showHiragana);
    assert.equal(html.includes('<ruby'), showHiragana);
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

test('difficulty selection stays in a radio grid with a separate Weiter submit action', () => {
  for (const targetLanguage of ['es', 'it', 'ja']) {
    for (const exerciseType of ['vocabulary', 'translation', 'missingWord']) {
      const html = render(getExerciseHref({ targetLanguage, exerciseType }));
      assert.match(html, /<form\b/);
      assert.match(html, /<legend[^>]*>Schwierigkeit auswählen<\/legend>/);
      const difficultyGrid = html.match(/<fieldset\b[\s\S]*?<\/fieldset>/)?.[0];
      assert.ok(difficultyGrid);
      const illustrations = [...difficultyGrid.matchAll(/<img\b[^>]*>/g)].map(([image]) => image);
      assert.equal(illustrations.length, 3);
      assert.ok(illustrations.every((image) => image.includes('alt=""') && image.includes('width="40"') && image.includes('height="40"')));
      const inputs = [...html.matchAll(/<input\b[^>]*>/g)].map(([input]) => input);
      assert.equal(inputs.length, 3);
      assert.ok(inputs.every((input) => input.includes('type="radio"') && input.includes('required=""') && !input.includes('checked=""')));
      assert.equal(new Set(inputs.map((input) => input.match(/name="([^"]+)"/)[1])).size, 1);
      const nextButton = [...html.matchAll(/<button\b[^>]*>[\s\S]*?<\/button>/g)]
        .find(([button]) => button.includes('>Weiter</span>'))?.[0];
      assert.ok(nextButton);
      assert.match(nextButton, /type="submit"/);
      assert.match(nextButton, /disabled=""/);
      assert.doesNotMatch(nextButton, /<svg\b/);
      assert.ok(html.indexOf('</fieldset>') < html.indexOf(nextButton));
      assert.doesNotMatch(html, /href="[^"]*difficulty=|Beginner wählen|Medium wählen|Hard wählen/);
    }
  }
});

test('missing content disables the difficulty grid and Weiter and explains the topic empty state', () => {
  function renderEmpty(initialEntries) {
    return renderToStaticMarkup(createElement(MemoryRouter, { initialEntries },
      createElement(ExerciseSelection, { title: 'Übersetzung', exerciseType: 'translation', items: [], groups: [] })));
  }
  const difficulties = renderEmpty(['/es/translation']);
  const choices = [...difficulties.matchAll(/<input\b[^>]*>/g)];
  assert.equal(choices.length, 3);
  assert.ok(choices.every(([input]) => input.includes('disabled=""')));
  assert.equal((difficulties.match(/<button\b[^>]*disabled=""/g) ?? []).length, 1);
  assert.match(difficulties, /Es sind noch keine Lerngruppen mit Übungen vorhanden/);
  const topics = renderEmpty(['/es/translation?difficulty=beginner']);
  assert.match(topics, /Für diese Schwierigkeit sind noch keine Themengruppen verfügbar/);
  assert.doesNotMatch(topics, />Einstellungen<\/h2>/);
  assert.equal((topics.match(/<button\b[^>]*disabled=""/g) ?? []).length, 2);
});

test('bulk actions reflect empty, partial and full topic selections across languages and exercise types', () => {
  for (const targetLanguage of ['es', 'it', 'ja']) {
    for (const exerciseType of ['vocabulary', 'translation', 'missingWord']) {
      const first = `${targetLanguage}-beginner-greetings`;
      const second = `${targetLanguage}-beginner-food`;
      for (const { groupIds, selectDisabled, clearDisabled } of [
        { groupIds: [], selectDisabled: false, clearDisabled: true },
        { groupIds: [first], selectDisabled: false, clearDisabled: false },
        { groupIds: [first, first], selectDisabled: false, clearDisabled: false },
        { groupIds: [first, second], selectDisabled: true, clearDisabled: false },
        { groupIds: [first, second, first], selectDisabled: true, clearDisabled: false },
        { groupIds: ['unknown', `${targetLanguage}-hard-opinions`], selectDisabled: false, clearDisabled: true },
      ]) {
        const html = render(getExerciseHref({ targetLanguage, exerciseType, difficulty: 'beginner', groupIds }));
        const buttons = [...html.matchAll(/<button\b[^>]*>[\s\S]*?<\/button>/g)].map(([button]) => button);
        const select = buttons.find((button) => button.includes('>Alle Gruppen auswählen</span>'));
        const clear = buttons.find((button) => button.includes('>Auswahl aufheben</span>'));
        assert.ok(select);
        assert.ok(clear);
        assert.equal(select.includes('disabled=""'), selectDisabled, `${targetLanguage}/${exerciseType}: select ${groupIds}`);
        assert.equal(clear.includes('disabled=""'), clearDisabled, `${targetLanguage}/${exerciseType}: clear ${groupIds}`);
        assert.match(select, /type="button"/);
        assert.match(clear, /type="button"/);
      }
    }
  }
});
