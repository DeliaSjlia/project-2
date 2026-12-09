import test from 'node:test';
import assert from 'node:assert/strict';
import { loadSelectedLanguage, saveSelectedLanguage } from '../src/utils/selectedLanguage.js';

function memoryStorage() {
  const values = new Map();
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
  };
}

test('a saved language is restored', () => {
  const storage = memoryStorage();
  saveSelectedLanguage('it', storage);
  assert.equal(loadSelectedLanguage(storage), 'it');
});

test('without a saved language, Spanish is the default', () => {
  assert.equal(loadSelectedLanguage(memoryStorage()), 'es');
});

test('unknown languages are neither saved nor restored', () => {
  const storage = memoryStorage();
  saveSelectedLanguage('fr', storage);
  assert.equal(loadSelectedLanguage(storage), 'es');

  storage.setItem('selectedLanguage', 'toString');
  assert.equal(loadSelectedLanguage(storage), 'es');
});
