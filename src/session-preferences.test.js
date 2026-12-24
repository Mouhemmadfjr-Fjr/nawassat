import assert from 'node:assert/strict';
import test from 'node:test';
import {
  applyAppearance,
  getAppearanceSceneColors,
  readSessionPreferences,
  saveSessionPreferences,
} from './session-preferences.js';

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
    appearance: 'mist-blue',
    parameters: { torsion: { M: 0.22, r: 0.31, extra: 99, k: Infinity } },
  };

  assert.equal(saveSessionPreferences(preferences, storage), true);
  assert.deepEqual(readSessionPreferences(storage), {
    activeMode: 'torsion',
    playbackSpeed: 0.5,
    appearance: 'mist-blue',
    parameters: { torsion: { M: 0.22, r: 0.31 } },
  });
});

test('each appearance maps to a cinematic Three.js scene backdrop', () => {
  assert.deepEqual(getAppearanceSceneColors('classic'), {
    background: '#070d24',
    fog: '#070d24',
  });
  assert.deepEqual(getAppearanceSceneColors('ivory-forest'), {
    background: '#080c1a',
    fog: '#080c1a',
  });
  assert.deepEqual(getAppearanceSceneColors('mist-blue'), {
    background: '#081020',
    fog: '#081020',
  });
  assert.deepEqual(getAppearanceSceneColors('midnight-teal'), {
    background: '#07141a',
    fog: '#07141a',
  });
});

test('appearance selection updates the root and rejects unknown themes', () => {
  const root = { dataset: {} };

  assert.equal(applyAppearance('mist-blue', root), 'mist-blue');
  assert.equal(root.dataset.appearance, 'mist-blue');
  assert.equal(applyAppearance('not-a-theme', root), 'classic');
  assert.equal(root.dataset.appearance, 'classic');
});

test('invalid saved preferences fall back safely', () => {
  const storage = createStorage({
    'pendulum-session-preferences': JSON.stringify({
      activeMode: 'unknown',
      playbackSpeed: 99,
      appearance: 'not-a-theme',
      parameters: { spring: { m: 'not-a-number', unexpected: 12 } },
    }),
  });

  assert.deepEqual(readSessionPreferences(storage), {
    activeMode: 'spring',
    playbackSpeed: 1,
    appearance: 'classic',
    parameters: {},
  });
});
