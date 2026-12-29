import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import { addMessage, removeMessage, hidesAutomatically, maxMessages } from '../src/utils/systemMessages.js';

let server;
let SystemMessages;
let useSystemMessages;

before(async () => {
  server = await createServer({ server: { middlewareMode: true, hmr: false } });
  ({ default: SystemMessages } = await server.ssrLoadModule('/src/components/ui/SystemMessages.jsx'));
  ({ default: useSystemMessages } = await server.ssrLoadModule('/src/hooks/useSystemMessages.js'));
});

after(async () => { await server?.close(); });

const message = (id, type = 'success', text = `Text ${id}`) => ({ id, key: id, type, text });

test('only confirmations hide by themselves, errors stay until closed', () => {
  assert.equal(hidesAutomatically(message('a', 'success')), true);
  assert.equal(hidesAutomatically(message('b', 'info')), true);
  assert.equal(hidesAutomatically(message('c', 'error')), false);
});

test('a new message comes last, and one with the same id replaces the old one', () => {
  let messages = addMessage([], message('a'));
  messages = addMessage(messages, message('b'));
  messages = addMessage(messages, { ...message('a'), text: 'Neu' });
  assert.deepEqual(messages.map((entry) => [entry.id, entry.text]), [['b', 'Text b'], ['a', 'Neu']]);
});

test('the same text of the same type is not shown twice', () => {
  let messages = addMessage([], message('a', 'success', 'Gespeichert.'));
  messages = addMessage(messages, message('b', 'success', 'Gespeichert.'));
  messages = addMessage(messages, message('c', 'error', 'Gespeichert.'));
  assert.deepEqual(messages.map((entry) => entry.id), ['b', 'c']);
});

test('beyond the limit the oldest confirmation goes first, errors only after them', () => {
  let messages = [message('e1', 'error'), message('s1'), message('e2', 'error')];
  assert.equal(messages.length, maxMessages);
  messages = addMessage(messages, message('s2'));
  assert.deepEqual(messages.map((entry) => entry.id), ['e1', 'e2', 's2']);
  messages = addMessage(messages, message('e3', 'error'));
  assert.deepEqual(messages.map((entry) => entry.id), ['e1', 'e2', 'e3']);
  messages = addMessage(messages, message('e4', 'error'));
  assert.deepEqual(messages.map((entry) => entry.id), ['e2', 'e3', 'e4']);
});

test('a message without text or with an unknown type is refused', () => {
  assert.throws(() => addMessage([], message('a', 'success', '  ')), /requires a text/);
  assert.throws(() => addMessage([], message('a', 'warning')), /Unknown message type/);
});

test('removing takes out only the message with that id', () => {
  assert.deepEqual(removeMessage([message('a'), message('b')], 'a').map((entry) => entry.id), ['b']);
});

test('both live regions are in the page even without messages', () => {
  const html = renderToStaticMarkup(createElement(SystemMessages, { messages: [], onDismiss: () => {} }));
  assert.match(html, /<div aria-live="assertive"[^>]*><\/div><div aria-live="polite"[^>]*><\/div>/);
});

test('errors go to the assertive region, confirmations to the polite one, each with a close button', () => {
  const html = renderToStaticMarkup(createElement(SystemMessages, {
    messages: [message('s', 'success', 'Gespeichert.'), message('e', 'error', 'Fehlgeschlagen.')],
    onDismiss: () => {},
  }));
  const [, assertive, polite] = /aria-live="assertive"[^>]*>(.*?)<\/div><div aria-live="polite"[^>]*>(.*)<\/div>$/.exec(html);
  assert.match(assertive, /c-system-message--error.*Fehlgeschlagen\./);
  assert.doesNotMatch(assertive, /Gespeichert/);
  assert.match(polite, /c-system-message--success.*Gespeichert\./);
  assert.equal((html.match(/aria-label="Meldung schliessen"/g) ?? []).length, 2);
});

test('an action becomes a button in the message', () => {
  const html = renderToStaticMarkup(createElement(SystemMessages, {
    messages: [{ ...message('e', 'error'), action: { label: 'Nochmals speichern', onClick: () => {} } }],
    onDismiss: () => {},
  }));
  assert.match(html, /<button[^>]*>.*Nochmals speichern.*<\/button>/);
});

test('the hook refuses to work without the provider', () => {
  function Probe() {
    useSystemMessages();
    return null;
  }
  assert.throws(() => renderToStaticMarkup(createElement(Probe)), /requires a SystemMessagesProvider/);
});
