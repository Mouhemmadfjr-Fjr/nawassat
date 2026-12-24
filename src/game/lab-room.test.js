import assert from 'node:assert/strict';
import * as THREE from 'three';
import test from 'node:test';
import { createLabRoom, disposeLabRoom } from './lab-room.js';

function makeLevel(pendulumId = 'spring') {
  return {
    id: `${pendulumId}-test`,
    pendulumId,
    room: {
      centerX: 2,
      floorY: -3,
      size: { w: 20, d: 18, h: 12 },
    },
  };
}

test('modern lab rooms provide one quiet architectural shell and a pendulum-specific feature', () => {
  const expectedFeatures = {
    spring: 'extension-scale',
    torsion: 'torsion-dial',
    simple: 'angle-scale',
    compound: 'pivot-rail',
  };

  for (const [pendulumId, feature] of Object.entries(expectedFeatures)) {
    const room = createLabRoom(makeLevel(pendulumId));
    const meshes = [];
    room.traverse((object) => {
      if (object.isMesh) meshes.push(object);
    });

    assert.equal(room.userData.roomStyle, 'modern-lab');
    assert.equal(room.userData.pendulumId, pendulumId);
    assert.equal(room.userData.width, 20);
    assert.equal(room.userData.depth, 18);
    assert.equal(room.userData.height, 12);
    assert.ok(room.getObjectByName('lab-floor'));
    assert.ok(room.getObjectByName(`feature-${feature}`));
    assert.equal(room.getObjectByName('back-window-glass').material.transparent, true);
    assert.ok(meshes.length > 0);
    assert.ok(meshes.every(({ material }) => material instanceof THREE.MeshStandardMaterial));
    assert.ok(meshes.every(({ material }) => !material.map));

    disposeLabRoom(room);
    assert.equal(room.children.length, 0);
  }
});

test('modern lab room rejects dimensions that cannot safely contain the pendulum', () => {
  const level = makeLevel();
  level.room.size = { w: 8, d: 8, h: 6 };
  assert.throws(() => createLabRoom(level), /at least 16×16×10/);
});

test('disposing a modern lab room releases shared resources once', () => {
  const room = new THREE.Group();
  const geometry = new THREE.BoxGeometry();
  const material = new THREE.MeshStandardMaterial();
  const disposed = { geometry: 0, material: 0 };

  geometry.addEventListener('dispose', () => { disposed.geometry += 1; });
  material.addEventListener('dispose', () => { disposed.material += 1; });
  room.add(new THREE.Mesh(geometry, material), new THREE.Mesh(geometry, material));

  disposeLabRoom(room);

  assert.deepEqual(disposed, { geometry: 1, material: 1 });
  assert.equal(room.children.length, 0);
});
