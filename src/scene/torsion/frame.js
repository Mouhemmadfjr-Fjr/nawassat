import * as THREE from 'three';
import { createGlossMaterial, createMetalMaterial } from '../common.js';

export function createTorsionFrame({ visual }) {
  const frame = new THREE.Group();
  frame.name = 'torsion-frame';

  const beamHeight = 0.13;
  const cableLength = 2.33 / 6;
  const plateHeight = 0.06;
  const plateY = 4.75;
  const cableTop = plateY - plateHeight / 2;
  const cableBottom = cableTop - cableLength;
  const beamY = cableBottom - beamHeight / 2;

  const material = createGlossMaterial(visual.frameColor, {
    roughness: 0.44,
    metalness: 0.18,
    clearcoat: 0.18,
  });

  const beam = new THREE.Mesh(new THREE.BoxGeometry(2.7, beamHeight, 0.3), material);
  beam.name = 'torsion-frame-beam';
  beam.position.y = beamY;
  beam.castShadow = true;
  beam.receiveShadow = true;

  const supportLeft = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.34, 0.24), material);
  supportLeft.name = 'torsion-frame-support-left';
  supportLeft.position.set(-1.05, beamY - 0.22, 0);

  const supportRight = supportLeft.clone();
  supportRight.name = 'torsion-frame-support-right';
  supportRight.position.x = 1.05;

  const clamp = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.13, 0.12, 24),
    createMetalMaterial('#8a9592', { roughness: 0.28, metalness: 0.62 }),
  );
  clamp.name = 'torsion-frame-clamp';
  clamp.position.set(0, beamY - 0.1, 0);

  const plate = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.18, plateHeight, 24),
    createMetalMaterial('#9aa5a2', { roughness: 0.28, metalness: 0.52 }),
  );
  plate.name = 'torsion-ceiling-plate';
  plate.position.set(0, plateY, 0);

  const cable = new THREE.Mesh(
    new THREE.CylinderGeometry(0.018, 0.018, cableLength, 12),
    createMetalMaterial('#8b969a', { roughness: 0.35, metalness: 0.55 }),
  );
  cable.name = 'torsion-ceiling-cable';
  cable.position.set(0, (cableTop + cableBottom) / 2, 0);

  frame.add(beam, supportLeft, supportRight, clamp, cable, plate);

  return {
    group: frame,
    beam,
    supportLeft,
    supportRight,
    clamp,
    cable,
    plate,
    update({ span }) {
      beam.scale.x = Math.max(1.12, span / 2 + 0.38) / 1.3;
    },
  };
}
