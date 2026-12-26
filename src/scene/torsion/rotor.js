import * as THREE from 'three';
import { COLORS, createGlossMaterial, createMetalMaterial } from '../common.js';

export function createTorsionRotor({ params, visual, scale, rotorY }) {
  const rotor = new THREE.Group();
  rotor.name = 'torsion-rotor-unit';
  rotor.position.y = rotorY - 0.5;

  const wireAnchor = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.06, 0.07, 20),
    createMetalMaterial('#9aa5a2', { roughness: 0.28, metalness: 0.62 }),
  );
  wireAnchor.name = 'torsion-wire-anchor';

  const rod = new THREE.Mesh(
    new THREE.CylinderGeometry(0.058, 0.058, 1, 24),
    createMetalMaterial('#ac8451', { roughness: 0.35, metalness: 0.82 }),
  );
  rod.name = 'torsion-rod';
  rod.rotation.z = Math.PI / 2;
  rod.userData.torsionPart = 'rod';
  wireAnchor.position.y = rod.geometry.parameters.radiusTop + wireAnchor.geometry.parameters.height / 2;

  const massGeometry = new THREE.SphereGeometry(1, 32, 20);
  const massMaterial = createMetalMaterial('#111111', {
    roughness: 0.34,
    metalness: 0.12,
    clearcoat: 0.08,
    clearcoatRoughness: 0.3,
    emissive: '#111111',
    emissiveIntensity: 0.04,
  });

  const masses = params.masses.map((massState, index) => {
    const mesh = new THREE.Mesh(massGeometry.clone(), massMaterial.clone());
    mesh.name = `torsion-mass-${massState.id}`;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.userData.torsionPart = 'mass';
    mesh.userData.torsionMassId = massState.id;
    mesh.visible = index < 2;
    rotor.add(mesh);
    return mesh;
  });

  const spindle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.09, 0.09, 0.13, 16),
    createMetalMaterial('#6b7776', { roughness: 0.34 }),
  );
  spindle.name = 'torsion-spindle';

  const massSelectionRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.05, 0.018, 10, 48),
    new THREE.MeshBasicMaterial({ color: '#f59e0b', transparent: true, opacity: 0.9 }),
  );
  massSelectionRing.name = 'torsion-selected-mass-ring';
  massSelectionRing.rotation.x = Math.PI / 2;
  massSelectionRing.visible = false;

  rotor.add(wireAnchor, rod, spindle, massSelectionRing);

  return {
    group: rotor,
    wireAnchor,
    rod,
    masses,
    spindle,
    massSelectionRing,
    wireAttachmentY: rotor.position.y + wireAnchor.position.y + wireAnchor.geometry.parameters.height / 2,
    update({ params: nextParams, detail, theta, selectedMassId = null }) {
      const span = scale * nextParams.L;
      rotor.rotation.y = theta;
      rod.scale.y = span;

      massSelectionRing.visible = false;
      for (const [indexNumber, mesh] of masses.entries()) {
        const massState = nextParams.masses[indexNumber];
        const active = Boolean(massState?.m > 0);
        mesh.visible = active;
        if (!active) continue;

        const radius = 0.16 + Math.cbrt(massState.m) * 0.14;
        const distance = THREE.MathUtils.clamp(massState.r * scale, 0.02, Math.max(0.02, span / 2));
        const side = (massState.angle ?? 0) >= Math.PI / 2 ? -1 : 1;
        mesh.scale.setScalar(radius);
        mesh.position.set(side * distance, 0, 0);
        if (selectedMassId === massState.id) {
          massSelectionRing.visible = true;
          massSelectionRing.position.copy(mesh.position);
          massSelectionRing.scale.setScalar(radius * 1.12);
        }
      }

      return { span, maxRadius: Math.max(0, ...nextParams.masses
        .filter((mass) => mass.m > 0)
        .map((mass) => mass.r * scale)) };
    },
  };
}
