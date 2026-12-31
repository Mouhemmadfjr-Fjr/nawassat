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
    version: 2,
    activeMode: 'torsion',
    playbackSpeed: 0.5,
    appearance: 'mist-blue',
    parameters: { torsion: { M: 0.22, r: 0.31 } },
  });
});

test('legacy torsion default migrates from 0.5 radians to the new 90-degree default once', () => {
  const storage = createStorage({
    'pendulum-session-preferences': JSON.stringify({
      activeMode: 'torsion',
      parameters: { torsion: { thetaMax: 0.5 } },
    }),
  });

  const preferences = readSessionPreferences(storage);
  assert.equal(preferences.parameters.torsion.thetaMax, Math.PI / 2);
  assert.equal(preferences.version, 2);
  assert.equal(saveSessionPreferences(preferences, storage), true);

  const updatedPreferences = readSessionPreferences(storage);
  assert.equal(updatedPreferences.parameters.torsion.thetaMax, Math.PI / 2);
  assert.equal(updatedPreferences.version, 2);
});

test('current torsion preferences preserve an intentionally selected 0.5-radian angle', () => {
  const storage = createStorage({
    'pendulum-session-preferences': JSON.stringify({
      version: 2,
      parameters: { torsion: { thetaMax: 0.5 } },
    }),
  });

  assert.equal(readSessionPreferences(storage).parameters.torsion.thetaMax, 0.5);
});

test('each appearance maps to a cinematic Three.js scene backdrop', () => {
  assert.deepEqual(getAppearanceSceneColors('classic'), {
    background: '#d8ddd3',
    fog: '#d8ddd3',
  });
  assert.deepEqual(getAppearanceSceneColors('ivory-forest'), {
    background: '#f1eee5',
    fog: '#f1eee5',
  });
  assert.deepEqual(getAppearanceSceneColors('mist-blue'), {
    background: '#e9f1f3',
    fog: '#e9f1f3',
  });
  assert.deepEqual(getAppearanceSceneColors('midnight-teal'), {
    background: '#dfe9e8',
    fog: '#dfe9e8',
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
    version: 2,
    activeMode: 'spring',
    playbackSpeed: 1,
    appearance: 'classic',
    parameters: {},
  });
});
