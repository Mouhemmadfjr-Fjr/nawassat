import assert from 'node:assert/strict';
import * as THREE from 'three';
import test from 'node:test';
import { COLORS, createDashedLine, createGlossMaterial, createMetalMaterial, createStudioFloor, STUDIO_FLOOR_Y } from './common.js';

test('dashed lines resize their position buffer when the point count changes', () => {
  const line = createDashedLine([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(1, 0, 0),
  ]);
  const expandedPoints = Array.from({ length: 5 }, (_, index) => new THREE.Vector3(index, index, 0));

  line.setPoints(expandedPoints);
  assert.equal(line.geometry.getAttribute('position').count, expandedPoints.length);
  assert.equal(line.geometry.drawRange.count, expandedPoints.length);
  assert.equal(line.geometry.getAttribute('position').getX(4), 4);

  line.setPoints(expandedPoints.slice(0, 2));
  assert.equal(line.geometry.getAttribute('position').count, 2);
  assert.equal(line.geometry.drawRange.count, 2);
  line.geometry.dispose();
  line.material.dispose();
});

test('shared metal and lacquer materials use controlled studio reflections by default', () => {
  const metal = createMetalMaterial('#87939a');
  const lacquer = createGlossMaterial('#527f98');

  assert.ok(metal.roughness >= 0.3 && metal.roughness <= 0.45);
  assert.ok(metal.metalness >= 0.65 && metal.metalness < 1);
  assert.ok(metal.clearcoat >= 0.2 && metal.clearcoat <= 0.35);
  assert.ok(lacquer.roughness >= 0.3 && lacquer.roughness <= 0.45);
  assert.ok(lacquer.metalness < 0.2);
  assert.ok(lacquer.clearcoat > 0.45 && lacquer.clearcoat <= 0.65);

  metal.dispose();
  lacquer.dispose();
});

test('high-contrast scientific colors remain readable on the dark lab backdrop', () => {
  assert.equal(COLORS.weight, '#ffb020');
  assert.equal(COLORS.tension, '#5bc9ff');
  assert.equal(COLORS.restoring, '#ff668c');
  assert.equal(COLORS.reaction, '#55d97c');
  assert.equal(COLORS.equilibrium, '#cbd5e1');
});

test('studio floor is a matte shadow-receiving plane rather than a room shell', () => {
  const floor = createStudioFloor();

  assert.ok(floor.isMesh);
  assert.equal(floor.name, 'studio-floor');
  assert.equal(floor.position.y, STUDIO_FLOOR_Y);
  assert.ok(Math.abs(floor.rotation.x + Math.PI / 2) < 1e-10);
  assert.equal(floor.receiveShadow, true);
  assert.equal(floor.castShadow, false);
  assert.ok(floor.material.roughness >= 0.9);
  assert.equal(floor.material.metalness, 0);
  assert.equal(floor.material.map, null);

  floor.geometry.dispose();
  floor.material.dispose();
});
