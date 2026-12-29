import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { createServer } from 'vite';

let server;
let App;
let SystemMessagesProvider;
let ThemeToggle;

before(async () => {
  server = await createServer({ server: { middlewareMode: true, hmr: false } });
  ({ default: App } = await server.ssrLoadModule('/src/App.jsx'));
  ({ default: SystemMessagesProvider } = await server.ssrLoadModule('/src/components/SystemMessagesProvider.jsx'));
  ({ default: ThemeToggle } = await server.ssrLoadModule('/src/components/ThemeToggle.jsx'));
});

after(async () => { await server?.close(); });

function renderPage(pathname) {
  return renderToStaticMarkup(createElement(MemoryRouter, {
    initialEntries: [{ pathname, state: { email: 'learner@example.com' } }],
  }, createElement(SystemMessagesProvider, null, createElement(App))));
}

function withThemeEnvironment(storage, prefersDark, run) {
  const previousStorage = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  const previousMedia = Object.getOwnPropertyDescriptor(globalThis, 'matchMedia');
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: storage });
  Object.defineProperty(globalThis, 'matchMedia', { configurable: true, value: () => ({ matches: prefersDark }) });
  try {
    return run();
  } finally {
    if (previousStorage) Object.defineProperty(globalThis, 'localStorage', previousStorage);
    else delete globalThis.localStorage;
    if (previousMedia) Object.defineProperty(globalThis, 'matchMedia', previousMedia);
    else delete globalThis.matchMedia;
  }
}

function themeButton() {
  return renderToStaticMarkup(createElement(ThemeToggle));
}

test('authentication pages use the image banner and a single named theme button without site navigation', () => {
  for (const pathname of ['/login', '/login/', '/login/password', '/register', '/forgot-password']) {
    const html = renderPage(pathname);
    assert.doesNotMatch(html, /<header\b|aria-label="Hauptnavigation"/);
    assert.match(html, /class="auth-banner"/);
    assert.match(html, /class="auth-banner__image"/);
    assert.equal((html.match(/aria-label="Dunkler Modus"/g) ?? []).length, 1);
    const control = html.match(/<button\b[^>]*aria-label="Dunkler Modus"[^>]*>/)?.[0];
    assert.ok(control);
    assert.match(control, /type="button"/);
    assert.match(control, /role="switch"/);
    assert.match(control, /aria-checked="false"/);
    assert.doesNotMatch(control, /aria-pressed=/);
    assert.match(html, /<form\b/);
    assert.match(html, /<footer\b/);
  }
});

test('the regular header and one theme button remain on app pages', () => {
  for (const pathname of ['/', '/es/vocabulary', '/ja/missing-word']) {
    const html = renderPage(pathname);
    assert.match(html, /<header\b/);
    assert.match(html, /aria-label="Hauptnavigation"/);
    assert.doesNotMatch(html, /class="auth-banner"/);
    assert.equal((html.match(/aria-label="Dunkler Modus"/g) ?? []).length, 1);
  }
});

test('saved theme preferences take priority over system preferences in both layouts', () => {
  for (const theme of ['light', 'dark']) {
    withThemeEnvironment({ getItem: () => theme }, theme !== 'dark', () => {
      for (const pathname of ['/', '/login']) {
        assert.ok(renderPage(pathname).includes(`aria-checked="${theme === 'dark'}"`));
      }
    });
  }
});

test('the theme button uses the system preference when no valid preference was saved', () => {
  for (const prefersDark of [false, true]) {
    withThemeEnvironment({ getItem: () => 'invalid' }, prefersDark, () => {
      assert.ok(themeButton().includes(`aria-checked="${prefersDark}"`));
    });
  }
});

test('blocked browser storage does not prevent the theme button from rendering', () => {
  withThemeEnvironment({ getItem: () => { throw new Error('Storage blocked'); } }, true, () => {
    const html = themeButton();
    assert.match(html, /aria-label="Dunkler Modus"/);
    assert.match(html, /aria-checked="true"/);
  });
});
