import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import { MemoryRouter } from 'react-router';

let server;
let Button;

before(async () => {
  server = await createServer({ server: { middlewareMode: true, hmr: false } });
  ({ default: Button } = await server.ssrLoadModule('/src/components/ui/Button.jsx'));
});

after(async () => {
  await server?.close();
});

function render(props = {}, children = 'Speichern') {
  return renderToStaticMarkup(createElement(Button, props, children));
}

test('buttons do not submit forms unless explicitly requested', () => {
  assert.match(render(), /type="button"/);
  const html = render({ type: 'submit', form: 'registration', name: 'action', value: 'save' });
  assert.match(html, /type="submit"/);
  assert.match(html, /form="registration"/);
  assert.match(html, /name="action"/);
  assert.match(html, /value="save"/);
});

test('href renders a native link with native link attributes and no button type', () => {
  const html = render({ href: '/login', target: '_blank', rel: 'noopener', variant: 'text' }, 'Zurück');
  assert.match(html, /^<a /);
  assert.match(html, /href="\/login"/);
  assert.match(html, /target="_blank"/);
  assert.match(html, /rel="noopener"/);
  assert.doesNotMatch(html, /type=|disabled=|role="button"/);
});

test('router destinations render real anchors and preserve route state', () => {
  const state = { email: 'test@example.com' };
  const html = renderToStaticMarkup(createElement(MemoryRouter, { initialEntries: ['/login/password'] },
    createElement(Button, { to: '/login', state }, 'Zurück')));
  assert.match(html, /<a [^>]*href="\/login"/);
  assert.doesNotMatch(html, /type=|state=|to=/);
  assert.deepEqual(Button({ to: '/login', state }).props.state, state);
});

test('disabled and loading links cannot navigate or run their click action', () => {
  for (const destination of [{ href: '/login' }, { to: '/login', state: { email: 'test@example.com' } }]) {
    for (const status of [{ disabled: true }, { loading: true }]) {
      let clicked = false;
      let prevented = false;
      const props = { ...destination, ...status, onClick: () => { clicked = true; } };
      const html = render(props, 'Zurück');
      assert.match(html, /^<a /);
      assert.match(html, /aria-disabled="true"/);
      assert.match(html, /role="link"/);
      assert.match(html, /tabindex="-1"/);
      assert.doesNotMatch(html, /href=| type=| disabled=|state=/);
      Button(props).props.onClick({ preventDefault() { prevented = true; } });
      assert.equal(prevented, true);
      assert.equal(clicked, false);
      if (status.loading) {
        assert.match(html, /aria-busy="true"/);
        assert.match(html, /btn__spinner/);
      }
    }
  }
});

test('native dialog commands and accessibility attributes reach the button', () => {
  const html = render({
    variant: 'ghost', size: 'lg', className: 'custom', id: 'open-dialog',
    commandfor: 'registration', command: 'show-modal', 'aria-expanded': false,
  });
  assert.match(html, /class="btn btn-ghost btn--lg custom"/);
  assert.match(html, /id="open-dialog"/);
  assert.match(html, /commandfor="registration"/);
  assert.match(html, /command="show-modal"/);
  assert.match(html, /aria-expanded="false"/);
  assert.doesNotMatch(html, /variant=|size=|iconOnly=|loading=/);
});

test('loading blocks activation and preserves the label and icon markup', () => {
  const html = render({ loading: true, icon: '+', 'aria-busy': false });
  assert.match(html, /disabled=""/);
  assert.match(html, /aria-busy="true"/);
  assert.match(html, /class="btn__label">Speichern<\/span>/);
  assert.match(html, /class="btn__icon" aria-hidden="true">\+<\/span>/);
  assert.match(html, /class="btn__spinner" aria-hidden="true"/);
  assert.doesNotMatch(render({ loading: false }), /disabled=|btn__spinner|aria-busy=/);
  assert.match(render({ disabled: true, loading: false }), /disabled=""/);
  assert.match(render({ 'aria-busy': true }), /aria-busy="true"/);
});

test('icons appear before or after the label and are hidden from assistive technology', () => {
  const start = render({ icon: '+' });
  const end = render({ icon: '+', iconPosition: 'end' });
  assert.ok(start.indexOf('btn__icon') < start.indexOf('btn__label'));
  assert.ok(end.indexOf('btn__icon') > end.indexOf('btn__label'));
  assert.match(end, /class="btn__icon" aria-hidden="true"/);
  assert.doesNotMatch(render(), /btn__icon/);
});

test('icon-only buttons support filled and ghost appearances and have an accessible name', () => {
  for (const variant of ['filled', 'ghost', 'plain', 'text']) {
    const html = render({ variant, icon: '×', iconOnly: true, 'aria-label': 'Schliessen' }, null);
    assert.match(html, new RegExp(`btn-${variant}`));
    assert.match(html, /btn--icon-only/);
    assert.match(html, /aria-label="Schliessen"/);
    assert.doesNotMatch(html, /btn__label/);
  }
  assert.doesNotThrow(() => render({ icon: '×', iconOnly: true, 'aria-labelledby': 'close-label' }, null));
  assert.throws(() => render({ iconOnly: true, 'aria-label': 'Schliessen' }, null), /requires an icon/);
  assert.throws(() => render({ icon: '×', iconOnly: true }, null), /requires aria-label or aria-labelledby/);
  assert.throws(() => render({ icon: '×', iconOnly: true, 'aria-label': ' ' }, null), /requires aria-label or aria-labelledby/);
});
