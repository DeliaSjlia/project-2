import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createElement, Fragment } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import { getJapaneseReadingParts, formatJapaneseChoice, containsKanji } from '../src/utils/japaneseReading.js';
import { initialReadingTooltip, isReadingTooltipOpen as isOpen, readingTooltipReducer as reduce } from '../src/utils/readingTooltip.js';
import { exerciseContent } from './fixtures/exerciseContent.js';

let server;
let JapaneseReadingText;
let JapaneseReadingSettings;

before(async () => {
  server = await createServer({ server: { middlewareMode: true, hmr: false } });
  ({ default: JapaneseReadingText } = await server.ssrLoadModule('/src/components/exercises/JapaneseReadingText.jsx'));
  ({ default: JapaneseReadingSettings } = await server.ssrLoadModule('/src/components/exercises/JapaneseReadingSettings.jsx'));
});

after(async () => { await server?.close(); });

test('longer matching words keep their own readings and follow the original text order', () => {
  const parts = getJapaneseReadingParts('日本語を話す。日本に行く。日本語。', { 日本: 'にほん', 日本語: 'にほんご', 話す: 'はなす' });
  assert.deepEqual(parts.filter(part => part.reading), [
    { text: '日本語', reading: 'にほんご' }, { text: '話す', reading: 'はなす' },
    { text: '日本', reading: 'にほん' }, { text: '日本語', reading: 'にほんご' },
  ]);
  assert.equal(parts.map(part => part.text).join(''), '日本語を話す。日本に行く。日本語。');
});

test('every passage and heading retains its text and makes all Kanji available for local reading help', () => {
  for (const item of exerciseContent.ja.missingWords) {
    for (const text of [item.title, item.text]) {
      const parts = getJapaneseReadingParts(text, item.kanjiReadings);
      assert.equal(parts.map(part => part.text).join(''), text, item.id);
      assert.equal(containsKanji(parts.filter(part => !part.reading).map(part => part.text).join('')), false, item.id);
      for (const part of parts.filter(part => part.reading)) {
        assert.equal(containsKanji(part.reading), false, `${item.id}: ${part.text}`);
      }
    }
  }
});

test('keyboard focus opens reading help and Escape keeps it dismissed until a new interaction', () => {
  let state = reduce(initialReadingTooltip, { type: 'focus' });
  assert.equal(isOpen(state), true);
  state = reduce(state, { type: 'dismiss' });
  assert.equal(state.focused, true);
  assert.equal(isOpen(state), false);
  state = reduce(state, { type: 'leave' });
  assert.equal(isOpen(state), false);
  state = reduce(state, { type: 'blur' });
  state = reduce(state, { type: 'focus' });
  assert.equal(isOpen(state), true);
  state = reduce(state, { type: 'blur' });
  assert.equal(isOpen(state), false);
});

test('hover readings dismiss with Escape even when the word never received keyboard focus', () => {
  let state = reduce(initialReadingTooltip, { type: 'enter' });
  assert.equal(isOpen(state), true);
  assert.equal(state.focused, false);
  state = reduce(state, { type: 'dismiss' });
  assert.equal(isOpen(state), false);
  state = reduce(state, { type: 'leave' });
  state = reduce(state, { type: 'enter' });
  assert.equal(isOpen(state), true);
  state = reduce(state, { type: 'leave' });
  assert.equal(isOpen(state), false);
});

test('removing hover preserves a reading while keyboard focus stays on the word', () => {
  let state = reduce(initialReadingTooltip, { type: 'focus' });
  state = reduce(state, { type: 'enter' });
  state = reduce(state, { type: 'leave' });
  assert.equal(isOpen(state), true);
  state = reduce(state, { type: 'blur' });
  assert.equal(isOpen(state), false);
});

test('touch activation opens on the first tap, closes on the second, and supports outside dismissal', () => {
  let state = reduce(initialReadingTooltip, { type: 'focus' });
  state = reduce(state, { type: 'toggle' });
  assert.equal(isOpen(state), true);
  state = reduce(state, { type: 'toggle' });
  assert.equal(isOpen(state), false);
  state = reduce(state, { type: 'toggle' });
  assert.equal(isOpen(state), true);
  state = reduce(state, { type: 'dismiss' });
  assert.equal(isOpen(state), false);
  assert.equal(state.pinned, false);
});

test('reading controls use native buttons, never submit the exercise, and describe each word with its reading', () => {
  const html = renderToStaticMarkup(createElement(JapaneseReadingText, {
    text: '京都へ旅行。', readings: { 旅行: 'りょこう', 京都: 'きょうと' },
  }));
  const buttons = [...html.matchAll(/<button\b([^>]*)>(.*?)<\/button>/gu)];
  assert.deepEqual(buttons.map(match => match[2].replace(/<[^>]*>/gu, '')), ['京都', '旅行']);
  for (const match of buttons) {
    assert.match(match[1], /type="button"/u);
    const id = /aria-describedby="([^"]+)"/u.exec(match[1])?.[1];
    assert.ok(id);
    assert.ok(html.includes(`id="${id}" role="tooltip"`));
  }
  assert.equal((html.match(/role="tooltip"/gu) ?? []).length, 2);
  assert.equal((html.match(/hidden=""/gu) ?? []).length, 2);
  assert.match(html, /きょうと/u);
  assert.match(html, /りょこう/u);
});

test('kana-only text has no unnecessary reading controls', () => {
  const html = renderToStaticMarkup(createElement(JapaneseReadingText, { text: 'あたらしい ともだち' }));
  assert.equal(html, 'あたらしい ともだち');
});

test('always-visible readings use ruby text without duplicating the passage or adding extra tab stops', () => {
  const html = renderToStaticMarkup(createElement(JapaneseReadingText, {
    text: '京都へ旅行。', readings: { 京都: 'きょうと', 旅行: 'りょこう' }, showReadings: true,
  }));
  assert.equal((html.match(/<ruby\b/gu) ?? []).length, 2);
  assert.match(html, /<rt>きょうと<\/rt>/u);
  assert.match(html, /<rt>りょこう<\/rt>/u);
  assert.equal((html.match(/京都/gu) ?? []).length, 1);
  assert.equal((html.match(/旅行/gu) ?? []).length, 1);
  assert.doesNotMatch(html, /<button|role="tooltip"/u);
});

test('dropdown labels show readings without changing the answer value or duplicating Hiragana', () => {
  assert.equal(formatJapaneseChoice('時刻表', { 時刻表: 'じこくひょう' }), '時刻表（じこくひょう）');
  assert.equal(formatJapaneseChoice('パン', { パン: 'ぱん' }), 'パン（ぱん）');
  assert.equal(formatJapaneseChoice('みず', { みず: 'みず' }), 'みず');
  assert.equal(formatJapaneseChoice('ほど'), 'ほど');
  for (const item of exerciseContent.ja.missingWords) {
    for (const gap of item.gaps) {
      for (const option of gap.options) {
        if (containsKanji(option)) assert.notEqual(formatJapaneseChoice(option, gap.readings), option, item.id);
      }
    }
  }
});

test('the Hiragana info button has its own name and controls a described, initially hidden tooltip', () => {
  for (const { checked, disabled } of [
    { checked: false, disabled: false }, { checked: true, disabled: false },
    { checked: false, disabled: true }, { checked: true, disabled: true },
  ]) {
    const html = renderToStaticMarkup(createElement(JapaneseReadingSettings, { checked, disabled, onChange: () => {} }));
    const toggle = html.match(/<input\b[^>]*role="switch"[^>]*>/)?.[0];
    assert.ok(toggle);
    assert.equal(toggle.includes('checked=""'), checked && !disabled);
    assert.equal(toggle.includes('disabled=""'), disabled);
    if (disabled) {
      const reasonId = toggle.match(/aria-describedby="([^"]+)"/)?.[1];
      assert.ok(reasonId);
      assert.ok(html.includes(`id="${reasonId}"`));
    }
    const infoButton = [...html.matchAll(/<button\b[^>]*>[\s\S]*?<\/button>/g)]
      .map(([button]) => button).find((button) => button.includes('aria-label="Informationen zur Hiragana-Lesung"'));
    assert.ok(infoButton);
    assert.match(infoButton, /type="button"/);
    assert.doesNotMatch(infoButton, /disabled=""/);
    assert.match(infoButton, /aria-expanded="false"/);
    const tooltipId = infoButton.match(/aria-describedby="([^"]+)"/)?.[1];
    assert.ok(tooltipId);
    assert.ok(infoButton.includes(`aria-controls="${tooltipId}"`));
    const tooltip = [...html.matchAll(/<span\b[^>]*>/g)]
      .map(([span]) => span).find((span) => span.includes(`id="${tooltipId}"`));
    assert.ok(tooltip);
    assert.match(tooltip, /role="tooltip"/);
    assert.match(tooltip, /hidden=""/);
    assert.match(html, /Kanji sind japanische Schriftzeichen/);
    assert.match(html, /Hiragana ist eine japanische Silbenschrift/);
    assert.match(html, /Ohne Kanji ist der Schalter deaktiviert/);
    assert.doesNotMatch(html, /aria-haspopup="dialog"|role="dialog"/);
  }
});

test('separate Hiragana settings keep independent help IDs', () => {
  const html = renderToStaticMarkup(createElement(Fragment, null,
    createElement(JapaneseReadingSettings, { checked: false, onChange: () => {} }),
    createElement(JapaneseReadingSettings, { checked: true, onChange: () => {} })));
  const tooltipIds = [...html.matchAll(/<span\b[^>]*id="([^"]+)"[^>]*role="tooltip"/g)].map((match) => match[1]);
  assert.equal(tooltipIds.length, 2);
  assert.equal(new Set(tooltipIds).size, 2);
  for (const id of tooltipIds) {
    assert.ok(html.includes(`aria-describedby="${id}"`));
    assert.ok(html.includes(`aria-controls="${id}"`));
  }
});
