import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

let server;
let Dialog;
const noop = () => {};

before(async () => {
  server = await createServer({ server: { middlewareMode: true, hmr: false } });
  ({ default: Dialog } = await server.ssrLoadModule('/src/components/ui/Dialog.jsx'));
});

after(async () => { await server?.close(); });

function render(props, ...children) {
  return renderToStaticMarkup(createElement(Dialog, { onClose: noop, ...props }, ...children));
}

test('the title labels the dialog and the description describes it', () => {
  const html = render({ title: 'Vokabel löschen?', description: 'Wird endgültig gelöscht.' });
  const titleId = /<h2 id="([^"]+)"/.exec(html)[1];
  const descriptionId = /<p id="([^"]+)" class="c-dialog__description"/.exec(html)[1];
  assert.match(html, new RegExp(`<dialog[^>]*aria-labelledby="${titleId}"`));
  assert.match(html, new RegExp(`<dialog[^>]*aria-describedby="${descriptionId}"`));
  assert.notEqual(titleId, descriptionId);
});

test('without a description the dialog is not described', () => {
  const html = render({ title: 'Titel' });
  assert.doesNotMatch(html, /aria-describedby|c-dialog__description/);
});

test('content comes before the actions, and the actions only when given', () => {
  const html = render({ title: 'Titel', actions: createElement('button', null, 'OK') }, createElement('p', null, 'Inhalt'));
  assert.match(html, /Inhalt.*<div class="c-dialog__actions"><button>OK<\/button><\/div>/);
  assert.doesNotMatch(render({ title: 'Titel' }), /c-dialog__actions/);
});

test('it starts closed: it opens as a modal once it is in the page', () => {
  assert.doesNotMatch(render({ title: 'Titel' }), /<dialog[^>]* open/);
});

test('extra props reach the dialog element, and busy is announced', () => {
  const html = render({ title: 'Titel', role: 'alertdialog', className: 'extra', busy: true });
  assert.match(html, /<dialog[^>]*role="alertdialog"/);
  assert.match(html, /class="c-dialog extra"/);
  assert.match(html, /aria-busy="true"/);
  assert.doesNotMatch(render({ title: 'Titel' }), /aria-busy/);
});

test('a dialog without a visible title is refused', () => {
  for (const title of [undefined, null, '', '  ']) {
    assert.throws(() => render({ title }), /requires a visible title/);
  }
});
