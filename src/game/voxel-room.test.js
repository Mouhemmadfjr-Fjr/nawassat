import assert from 'node:assert/strict';
import * as THREE from 'three';
import test from 'node:test';
import { disposeVoxelRoom } from './voxel-room.js';

test('disposing a voxel room releases shared geometry, materials, and textures once', () => {
  const room = new THREE.Group();
  const geometry = new THREE.BoxGeometry();
  const texture = new THREE.Texture();
  const material = new THREE.MeshBasicMaterial({ map: texture });
  const disposed = { geometry: 0, material: 0, texture: 0 };

  geometry.addEventListener('dispose', () => { disposed.geometry += 1; });
  material.addEventListener('dispose', () => { disposed.material += 1; });
  texture.addEventListener('dispose', () => { disposed.texture += 1; });
  room.add(new THREE.Mesh(geometry, material), new THREE.Mesh(geometry, material));

  disposeVoxelRoom(room);

  assert.deepEqual(disposed, { geometry: 1, material: 1, texture: 1 });
  assert.equal(room.children.length, 0);
});
