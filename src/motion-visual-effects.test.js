import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import { isObjectEffectivelyVisible, updateGlowSprite } from './motion-visual-effects.js';

test('glow target visibility respects hidden pendulum groups', () => {
  const group = new THREE.Group();
  const mass = new THREE.Object3D();
  group.add(mass);
  group.visible = false;

  assert.equal(mass.visible, true);
  assert.equal(isObjectEffectivelyVisible(mass), false);

  group.visible = true;
  assert.equal(isObjectEffectivelyVisible(mass), true);
});

test('glow sprites follow a mass in world space without inheriting its scale', () => {
  const parent = new THREE.Group();
  parent.position.set(4, -2, 1);
  parent.scale.setScalar(0.2);
  const mass = new THREE.Object3D();
  mass.position.set(3, 5, -1);
  parent.add(mass);
  parent.updateMatrixWorld(true);

  const halo = new THREE.Sprite();
  halo.userData.baseScale = 1.5;
  const worldPosition = mass.getWorldPosition(new THREE.Vector3());

  updateGlowSprite(halo, worldPosition, { visible: true, speed: 0 });

  assert.deepEqual(halo.position.toArray(), worldPosition.toArray());
  assert.equal(halo.parent, null);
  assert.equal(halo.visible, true);
  assert.equal(halo.scale.x, 1.5 * 0.88);
});

test('glow sprites hide when their target is inactive and cap speed scaling', () => {
  const halo = new THREE.Sprite();
  halo.userData.baseScale = 1.5;
  const position = new THREE.Vector3(1, 2, 3);

  updateGlowSprite(halo, position, { visible: false, speed: 100 });

  assert.deepEqual(halo.position.toArray(), [1, 2, 3]);
  assert.equal(halo.visible, false);
  assert.equal(halo.scale.x, 1.5 * 1.12);
});
