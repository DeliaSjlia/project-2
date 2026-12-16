import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createElement, Fragment } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

let server;
let FormControl, ControlGroup, LanguagePicker;
const noop = () => {};
const variants = [
  { type: 'checkbox' },
  { type: 'radio' },
  { type: 'checkbox', appearance: 'switch' },
  { type: 'checkbox', appearance: 'select-grid' },
  { type: 'radio', appearance: 'select-grid' },
];

before(async () => {
  server = await createServer({ server: { middlewareMode: true, hmr: false } });
  ({ default: FormControl } = await server.ssrLoadModule('/src/components/ui/FormControl.jsx'));
  ({ default: ControlGroup } = await server.ssrLoadModule('/src/components/ui/ControlGroup.jsx'));
  ({ default: LanguagePicker } = await server.ssrLoadModule('/src/components/LanguagePicker.jsx'));
});

after(async () => { await server?.close(); });

function render(Component, props, ...children) {
  return renderToStaticMarkup(createElement(Component, props, ...children));
}

test('every appearance links its visible label, native input and helper text', () => {
  for (const variant of variants) {
    const html = render(FormControl, { ...variant, id: 'choice', label: 'Show readings', description: 'Reading help', 'aria-describedby': 'extra-help' });
    assert.match(html, /<label[^>]*for="choice"/);
    assert.match(html, /<input[^>]*id="choice"/);
    assert.match(html, /aria-describedby="extra-help choice-description"/);
    assert.match(html, /id="choice-description"/);
    assert.match(html, /Show readings/);
    assert.match(html, /Reading help/);
    assert.doesNotMatch(html, /tabindex="-1"|hidden=""/);
  }
});

test('all appearances preserve native checked, disabled, required and form props', () => {
  for (const variant of variants) {
    const html = render(FormControl, {
      ...variant, label: 'Reading help', name: 'reading', value: 'on', checked: true,
      onChange: noop, disabled: true, required: true, form: 'preferences', 'aria-invalid': true,
    });
    for (const attribute of [`type="${variant.type}"`, 'checked=""', 'disabled=""', 'required=""', 'name="reading"', 'value="on"', 'form="preferences"', 'aria-invalid="true"']) {
      assert.ok(html.includes(attribute), attribute);
    }
    assert.equal(html.includes('role="switch"'), variant.appearance === 'switch');
    assert.doesNotMatch(html, /aria-checked=|appearance=|nativeInputProps=/);
  }
});

test('switch labels stay stable and uncontrolled defaults work for both input types', () => {
  const props = { type: 'checkbox', appearance: 'switch', label: 'Reading help', onChange: noop };
  const off = render(FormControl, { ...props, checked: false });
  const on = render(FormControl, { ...props, checked: true });
  for (const html of [off, on]) assert.match(html, />Reading help<\/span>/);
  assert.doesNotMatch(off, /checked=""/);
  assert.match(on, /checked=""/);
  for (const type of ['checkbox', 'radio']) {
    assert.match(render(FormControl, { type, label: 'Remember', defaultChecked: true }), /checked=""/);
  }
});

test('multiple controls generate unique IDs with matching labels', () => {
  const html = render(Fragment, null, ...variants.map((variant, index) => createElement(FormControl, { ...variant, label: `Choice ${index}` })));
  const ids = [...html.matchAll(/<input\b[^>]*id="([^"]+)"/g)].map(match => match[1]);
  assert.equal(ids.length, variants.length);
  assert.equal(new Set(ids).size, variants.length);
  for (const id of ids) assert.ok(html.includes(`for="${id}"`));
});

test('control groups compose named radios in a native labelled fieldset', () => {
  const html = render(ControlGroup, {
    id: 'direction', legend: 'Direction', description: 'Choose one', 'aria-describedby': 'extra-help',
  }, ...['forward', 'reverse'].map(value => createElement(FormControl, {
    type: 'radio', name: 'translation-direction', value, label: value,
    checked: value === 'reverse', onChange: noop, required: true,
  })));
  assert.match(html, /^<fieldset/);
  assert.match(html, /<legend[^>]*>Direction<\/legend>/);
  assert.match(html, /aria-describedby="extra-help direction-description"/);
  assert.match(html, /id="direction-description"/);
  const radios = [...html.matchAll(/<input\b[^>]*>/g)].map(([input]) => input);
  assert.equal(radios.length, 2);
  for (const radio of radios) {
    assert.ok(radio.includes('type="radio"'));
    assert.ok(radio.includes('name="translation-direction"'));
    assert.ok(radio.includes('required=""'));
  }
  const checked = radios.filter(radio => radio.includes('checked=""'));
  assert.equal(checked.length, 1);
  assert.ok(checked[0].includes('value="reverse"'));
});

test('control groups support checkbox grids and native fieldset props', () => {
  const html = render(ControlGroup, { legend: 'Topics', layout: 'grid', disabled: true, form: 'settings' },
    createElement(FormControl, { type: 'checkbox', appearance: 'select-grid', label: 'Travel', defaultChecked: true }),
    createElement(FormControl, { type: 'checkbox', appearance: 'select-grid', label: 'Food', disabled: true }));
  assert.match(html, /^<fieldset[^>]*disabled=""/);
  assert.match(html, /^<fieldset[^>]*form="settings"/);
  assert.match(html, /c-control-group--grid/);
  assert.equal((html.match(/type="checkbox"/g) ?? []).length, 2);
  assert.match(html, /checked=""/);
});

test('language pickers use shared grid controls and isolated radio group names', () => {
  const html = render(Fragment, null,
    createElement(LanguagePicker, { value: 'ja', onChange: noop }),
    createElement(LanguagePicker, { value: 'it', onChange: noop }));
  const radios = [...html.matchAll(/<input\b[^>]*>/g)].map(([input]) => input);
  assert.equal(radios.length, 6);
  assert.equal((html.match(/c-form-control--select-grid/g) ?? []).length, 6);
  assert.doesNotMatch(html, /Ausgewählt|Auswählen/);
  const names = radios.map(input => /name="([^"]+)"/.exec(input)[1]);
  assert.equal(new Set(names.slice(0, 3)).size, 1);
  assert.equal(new Set(names.slice(3)).size, 1);
  assert.notEqual(names[0], names[3]);
  const checked = radios.filter(input => input.includes('checked=""'));
  assert.equal(checked.length, 2);
  assert.match(checked[0], /value="ja"/);
  assert.match(checked[1], /value="it"/);
});

test('unlabelled controls and unsupported types or appearances fail clearly', () => {
  assert.throws(() => render(FormControl, { label: '' }), /visible label/);
  assert.throws(() => render(ControlGroup, { legend: '' }), /visible legend/);
  assert.throws(() => render(FormControl, { label: 'Invalid', type: 'text' }), /type must be/);
  assert.throws(() => render(FormControl, { label: 'Invalid', appearance: 'tile' }), /appearance must be/);
  assert.throws(() => render(FormControl, { label: 'Invalid', type: 'radio', appearance: 'switch' }), /switch requires type checkbox/);
});
