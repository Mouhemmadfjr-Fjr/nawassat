import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import {
  PENDULUM_VISUAL_GUIDE,
  validatePendulumVisualGuide,
} from './pendulum-visual.js';

test('the visual guide defines a coherent design for every pendulum', () => {
  validatePendulumVisualGuide(PENDULUM_VISUAL_GUIDE);
  assert.equal(Object.keys(PENDULUM_VISUAL_GUIDE).length, 4);

  for (const guide of Object.values(PENDULUM_VISUAL_GUIDE)) {
    assert.ok(guide.frameColor);
    assert.ok(guide.accentColor);
    assert.ok(guide.bodyColor);
    assert.ok(guide.roughness >= 0 && guide.roughness <= 1);
    assert.ok(guide.metalness >= 0 && guide.metalness <= 1);
  }
});

test('all visual scales remain finite and within realistic ranges', () => {
  for (const guide of Object.values(PENDULUM_VISUAL_GUIDE)) {
    const scale = new THREE.Vector3(...guide.scale);
    assert.ok(scale.toArray().every(Number.isFinite));
    assert.ok(scale.toArray().every((value) => value > 0));
  }
});
