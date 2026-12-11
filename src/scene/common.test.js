import assert from 'node:assert/strict';
import * as THREE from 'three';
import test from 'node:test';
import { createDashedLine } from './common.js';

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
