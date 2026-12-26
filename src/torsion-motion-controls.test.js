import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('torsion rotation controls cycle speed and pause torsion without affecting other modes', async () => {
  let controls;
  try {
    controls = await import('./torsion-motion-controls.js');
  } catch {
    assert.fail('torsion-motion-controls.js must expose the rotation-control helpers');
  }

  const {
    nextTorsionRotationSpeed,
    toggleTorsionRotation,
    isAnimationPlaying,
    getPlaybackSpeedForMode,
  } = controls;
  assert.equal(nextTorsionRotationSpeed(1), 0.25);
  assert.equal(nextTorsionRotationSpeed(0.25), 0.5);
  assert.equal(nextTorsionRotationSpeed(0.5), 1);
  assert.equal(nextTorsionRotationSpeed(99), 0.25);
  assert.deepEqual(toggleTorsionRotation({ play: true, torsionRotationPaused: false }), {
    play: true,
    torsionRotationPaused: true,
  });
  assert.deepEqual(toggleTorsionRotation({ play: true, torsionRotationPaused: true }), {
    play: true,
    torsionRotationPaused: false,
  });
  assert.deepEqual(toggleTorsionRotation({ play: false, torsionRotationPaused: false }), {
    play: true,
    torsionRotationPaused: false,
  });

  const state = {
    play: true,
    activeMode: 'torsion',
    torsionRotationPaused: true,
    torsionRotationSpeed: 0.25,
    playbackSpeed: 2,
  };
  assert.equal(isAnimationPlaying(state), false);
  assert.equal(getPlaybackSpeedForMode(state), 0.25);
  assert.equal(isAnimationPlaying({ ...state, activeMode: 'spring' }), true);
  assert.equal(getPlaybackSpeedForMode({ ...state, activeMode: 'spring' }), 2);
});

test('torsion controls keep the circle toggle and present two icon-only controls below it', async () => {
  const [uiSource, mainSource] = await Promise.all([
    readFile(new URL('./ui.js', import.meta.url), 'utf8'),
    readFile(new URL('./main.js', import.meta.url), 'utf8'),
  ]);

  const stackStart = uiSource.indexOf('id="torsion-controls-stack"');
  const circleToggle = uiSource.indexOf('id="toggle-torsion-circle"', stackStart);
  const motionControls = uiSource.indexOf('id="torsion-motion-controls"', circleToggle);
  assert.ok(stackStart >= 0, 'torsion controls stack exists');
  assert.ok(circleToggle > stackStart, 'circle toggle stays in the stack');
  assert.ok(motionControls > circleToggle, 'rotation controls appear below the circle toggle');
  assert.match(uiSource, /id="toggle-torsion-rotation"/);
  assert.match(uiSource, /id="cycle-torsion-rotation-speed"/);
  assert.match(uiSource, /iconSvg\('speedometer'\)/);
  assert.match(mainSource, /getPlaybackSpeedForMode\(ui\.state\)/);
  assert.match(mainSource, /isAnimationPlaying\(ui\.state\)/);
});
