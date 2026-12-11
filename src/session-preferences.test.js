import assert from 'node:assert/strict';
import test from 'node:test';
import { readSessionPreferences, saveSessionPreferences } from './session-preferences.js';

function createStorage(initial = {}) {
  const values = new Map(Object.entries(initial));
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
  };
}

test('session preferences preserve the selected mode, speed, and finite model parameters', () => {
  const storage = createStorage();
  const preferences = {
    activeMode: 'torsion',
    playbackSpeed: 0.5,
    parameters: { torsion: { M: 0.22, r: 0.31, extra: 99, k: Infinity } },
  };

  assert.equal(saveSessionPreferences(preferences, storage), true);
  assert.deepEqual(readSessionPreferences(storage), {
    activeMode: 'torsion',
    playbackSpeed: 0.5,
    parameters: { torsion: { M: 0.22, r: 0.31 } },
  });
});

test('invalid saved preferences fall back safely', () => {
  const storage = createStorage({
    'pendulum-session-preferences': JSON.stringify({
      activeMode: 'unknown',
      playbackSpeed: 99,
      parameters: { spring: { m: 'not-a-number', unexpected: 12 } },
    }),
  });

  assert.deepEqual(readSessionPreferences(storage), {
    activeMode: 'spring',
    playbackSpeed: 1,
    parameters: {},
  });
});
