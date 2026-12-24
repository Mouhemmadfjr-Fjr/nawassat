import assert from 'node:assert/strict';
import test from 'node:test';
import { clampCameraDistance, normalizeCameraAction } from './scene-camera.js';

test('camera actions normalize aliases and reject unknown commands', () => {
  assert.equal(normalizeCameraAction('zoom-in'), 'zoom-in');
  assert.equal(normalizeCameraAction('+'), 'zoom-in');
  assert.equal(normalizeCameraAction('zoom-out'), 'zoom-out');
  assert.equal(normalizeCameraAction('-'), 'zoom-out');
  assert.equal(normalizeCameraAction('fit'), 'fit');
  assert.equal(normalizeCameraAction('R'), 'fit');
  assert.equal(normalizeCameraAction('unknown'), null);
});

test('camera zoom distance remains inside the current safe range', () => {
  assert.equal(clampCameraDistance(0.2, 2, 18), 2);
  assert.equal(clampCameraDistance(7.5, 2, 18), 7.5);
  assert.equal(clampCameraDistance(40, 2, 18), 18);
  assert.equal(clampCameraDistance(Number.NaN, 2, 18), 2);
});
