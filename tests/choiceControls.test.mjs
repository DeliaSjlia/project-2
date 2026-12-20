import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createElement, Fragment } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

let server;
let Checkbox, Toggle, RadioButton, RadioGroup;
let SelectGrid, LanguagePicker;
const noop = () => {};

before(async () => {
  server = await createServer({ server: { middlewareMode: true, hmr: false } });
  ({ default: Checkbox } = await server.ssrLoadModule('/src/components/ui/Checkbox.jsx'));
  ({ default: Toggle } = await server.ssrLoadModule('/src/components/ui/Toggle.jsx'));
  ({ default: RadioButton } = await server.ssrLoadModule('/src/components/ui/RadioButton.jsx'));
  ({ default: RadioGroup } = await server.ssrLoadModule('/src/components/ui/RadioGroup.jsx'));
  ({ default: SelectGrid } = await server.ssrLoadModule('/src/components/ui/SelectGrid.jsx'));
  ({ default: LanguagePicker } = await server.ssrLoadModule('/src/components/LanguagePicker.jsx'));
});

after(async () => { await server?.close(); });

function render(Component, props) {
  return renderToStaticMarkup(createElement(Component, props));
}

test('each choice has a clickable visible label linked to its native input and helper text', () => {
  for (const Component of [Checkbox, Toggle, RadioButton]) {
    const html = render(Component, { id: 'choice', label: 'Show readings', description: 'Reading help', 'aria-describedby': 'extra-help' });
    assert.match(html, /<label[^>]*for="choice"/);
    assert.match(html, /<input[^>]*id="choice"/);
    assert.match(html, /aria-describedby="extra-help choice-description"/);
    assert.match(html, /id="choice-description"/);
    assert.match(html, /Show readings/);
    assert.match(html, /Reading help/);
    assert.match(html, /aria-hidden="true"/);
    assert.doesNotMatch(html, /tabindex="-1"|hidden=""/);
  }
});

test('checkboxes and switches expose native checked, disabled, required and form properties', () => {
  for (const Component of [Checkbox, Toggle]) {
    const html = render(Component, {
      label: 'Reading help', name: 'reading', value: 'on', checked: true,
      onChange: noop, disabled: true, required: true, form: 'preferences', 'aria-invalid': true,
    });
    assert.match(html, /type="checkbox"/);
    assert.match(html, /checked=""/);
    assert.match(html, /disabled=""/);
    assert.match(html, /required=""/);
    assert.match(html, /name="reading"/);
    assert.match(html, /value="on"/);
    assert.match(html, /form="preferences"/);
    assert.match(html, /aria-invalid="true"/);
    assert.equal(html.includes('role="switch"'), Component === Toggle);
    assert.doesNotMatch(html, /aria-checked=/);
  }
});

test('switch labels remain stable across on and off states and uncontrolled inputs are supported', () => {
  const off = render(Toggle, { label: 'Reading help', checked: false, onChange: noop });
  const on = render(Toggle, { label: 'Reading help', checked: true, onChange: noop });
  for (const html of [off, on]) assert.match(html, />Reading help<\/span>/);
  assert.doesNotMatch(off, /checked=""/);
  assert.match(on, /checked=""/);
  assert.match(render(Checkbox, { label: 'Remember', defaultChecked: true }), /checked=""/);
});

test('multiple controls get unique generated IDs and retain their matching labels', () => {
  const html = renderToStaticMarkup(createElement(Fragment, null,
    createElement(Checkbox, { label: 'First' }),
    createElement(Toggle, { label: 'Second' }),
    createElement(RadioButton, { label: 'Third', name: 'choice', value: 'third' })));
  const inputIds = [...html.matchAll(/<input\b[^>]*id="([^"]+)"/g)].map(match => match[1]);
  assert.equal(inputIds.length, 3);
  assert.equal(new Set(inputIds).size, 3);
  for (const id of inputIds) assert.ok(html.includes(`for="${id}"`));
});

test('radio groups have a native fieldset and legend with named mutually exclusive native radios', () => {
  for (const variant of ['default', 'segmented']) {
    const html = render(RadioGroup, {
      variant,
      id: 'direction', name: 'translation-direction', legend: 'Direction', description: 'Choose one',
      value: 'reverse', onChange: noop, required: true,
      options: [{ value: 'forward', label: 'German to Japanese' }, { value: 'reverse', label: 'Japanese to German' }],
    });
    assert.match(html, /^<fieldset/);
    assert.match(html, /<legend[^>]*>Direction<\/legend>/);
    assert.match(html, /aria-describedby="direction-description"/);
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
    assert.doesNotMatch(html, /variant=|role="button"|role="tab"/);
  }
});

test('uncontrolled radio defaults, disabled groups, and disabled options retain native semantics', () => {
  const props = {
    legend: 'Direction', defaultValue: 'forward',
    options: [{ value: 'forward', label: 'Forward' }, { value: 'reverse', label: 'Reverse', disabled: true }],
  };
  const html = render(RadioGroup, props);
  const radios = [...html.matchAll(/<input\b[^>]*>/g)].map(([input]) => input);
  assert.ok(radios[0].includes('checked=""'));
  assert.ok(radios[1].includes('disabled=""'));
  const disabled = render(RadioGroup, { ...props, disabled: true });
  assert.match(disabled, /^<fieldset[^>]*disabled=""/);
  assert.ok([...disabled.matchAll(/<input\b[^>]*>/g)].every(([input]) => input.includes('disabled=""')));
});

test('separate radio groups without explicit names cannot accidentally deselect one another', () => {
  const props = { legend: 'Direction', defaultValue: 'forward', options: [{ value: 'forward', label: 'Forward' }, { value: 'reverse', label: 'Reverse' }] };
  const html = renderToStaticMarkup(createElement(Fragment, null, createElement(RadioGroup, props), createElement(RadioGroup, props)));
  const names = [...html.matchAll(/<input\b[^>]*name="([^"]+)"/g)].map(match => match[1]);
  assert.equal(names.length, 4);
  assert.equal(names[0], names[1]);
  assert.equal(names[2], names[3]);
  assert.notEqual(names[0], names[2]);
});

test('unlabelled reusable controls fail clearly instead of rendering unnamed inputs', () => {
  for (const Component of [Checkbox, Toggle, RadioButton]) {
    assert.throws(() => render(Component, { label: '' }), /visible label/);
  }
  assert.throws(() => render(RadioGroup, { legend: '', options: [] }), /visible legend/);
});

test('select grids retain native radio selection, required state and unavailable choices', () => {
  const html = render(SelectGrid, {
    id: 'levels', legend: 'Schwierigkeit auswählen', name: 'difficulty',
    value: 'medium', onChange: noop, required: true,
    options: [
      { value: 'beginner', label: 'Beginner', description: 'Einfache Aufgaben' },
      { value: 'medium', label: 'Medium' },
      { value: 'hard', label: 'Hard', disabled: true },
    ],
  });
  assert.match(html, /^<fieldset/);
  assert.match(html, /<legend[^>]*>Schwierigkeit auswählen<\/legend>/);
  const inputs = [...html.matchAll(/<input\b[^>]*>/g)].map(([input]) => input);
  assert.equal(inputs.length, 3);
  assert.ok(inputs.every((input) => input.includes('type="radio"') && input.includes('name="difficulty"') && input.includes('required=""')));
  assert.ok(inputs[1].includes('value="medium"') && inputs[1].includes('checked=""'));
  assert.ok(inputs[2].includes('disabled=""'));
  assert.equal(inputs.filter((input) => input.includes('checked=""')).length, 1);
  assert.equal((html.match(/<svg[^>]*class="[^"]*\blucide-check\b[^"]*"/g) ?? []).length, 1);
  assert.doesNotMatch(html, />Auswählen<|>Ausgewählt</);
  assert.match(html, /Nicht verfügbar/);
  assert.match(html, /Einfache Aufgaben/);
  assert.doesNotMatch(html, /<a\b|<button\b/);
  const unselected = render(SelectGrid, {
    legend: 'Schwierigkeit auswählen', value: null, onChange: noop,
    options: [{ value: 'beginner', label: 'Beginner' }, { value: 'medium', label: 'Medium' }],
  });
  assert.doesNotMatch(unselected, /checked=""|lucide-check|>Auswählen<|>Ausgewählt</);
  assert.match(unselected, /Beginner/);
  assert.match(unselected, /Medium/);
});

test('language and other select grids keep independent groups and the language selection', () => {
  const html = renderToStaticMarkup(createElement(Fragment, null,
    createElement(LanguagePicker, { value: 'ja', onChange: noop }),
    createElement(SelectGrid, { legend: 'Schwierigkeit auswählen', value: null, onChange: noop,
      options: [{ value: 'beginner', label: 'Beginner' }, { value: 'medium', label: 'Medium' }] })));
  const inputs = [...html.matchAll(/<input\b[^>]*>/g)].map(([input]) => input);
  assert.equal(inputs.length, 5);
  const names = inputs.map((input) => input.match(/name="([^"]+)"/)[1]);
  assert.equal(new Set(names.slice(0, 3)).size, 1);
  assert.equal(new Set(names.slice(3)).size, 1);
  assert.notEqual(names[0], names[3]);
  const selected = inputs.filter((input) => input.includes('checked=""'));
  assert.equal(selected.length, 1);
  assert.match(selected[0], /value="ja"/);
  assert.match(html, /Lernsprache auswählen/);
  assert.match(html, /Spanisch/);
  assert.match(html, /Italienisch/);
  assert.match(html, /Japanisch/);
  const flags = [...html.matchAll(/<img\b[^>]*>/g)].map(([image]) => image);
  assert.equal(flags.length, 3);
  assert.ok(flags.every((image) => image.includes('alt=""') && image.includes('width="40"') && image.includes('height="40"')));
  assert.doesNotMatch(html, /🇪🇸|🇮🇹|🇯🇵/);
});
