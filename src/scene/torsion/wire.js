import * as THREE from 'three';
import { createMetalMaterial } from '../common.js';

export function createTorsionWire({ startY, endY, baseRadius }) {
  const group = new THREE.Group();
  group.name = 'torsion-wire-unit';

  const visualBaseRadius = 0.018;
  let curve = new THREE.LineCurve3(
    new THREE.Vector3(0, startY, 0),
    new THREE.Vector3(0, endY, 0),
  );

  let geometry = new THREE.TubeGeometry(curve, 48, baseRadius, 12, false);
  const mesh = new THREE.Mesh(
    geometry,
    createMetalMaterial('#6b7772', { roughness: 0.34, metalness: 0.82 }),
  );
  mesh.name = 'torsion-wire-real-thread';
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);

  return {
    group,
    mesh,
    update({ rWire, baseR }) {
      const ratio = THREE.MathUtils.clamp(rWire / baseR, 0.35, 3);
      geometry.dispose();
      geometry = new THREE.TubeGeometry(curve, 48, visualBaseRadius * THREE.MathUtils.clamp(ratio, 0.35, 3), 12, false);
      mesh.geometry = geometry;
    },
    dispose() {
      geometry.dispose();
      mesh.material.dispose();
    },
  };
}
