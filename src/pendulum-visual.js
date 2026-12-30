import * as THREE from 'three';

export const PENDULUM_VISUAL_GUIDE = Object.freeze({
  spring: Object.freeze({
    frameColor: '#64758a',
    accentColor: '#22c8ff',
    bodyColor: '#62efff',
    roughness: 0.28,
    metalness: 0.42,
    scale: Object.freeze([1.0, 1.0, 1.0]),
  }),
  torsion: Object.freeze({
    frameColor: '#64758a',
    accentColor: '#20e3bc',
    bodyColor: '#5fffd8',
    roughness: 0.29,
    metalness: 0.38,
    scale: Object.freeze([1.0, 1.0, 1.0]),
  }),
  simple: Object.freeze({
    frameColor: '#64758a',
    accentColor: '#ffb52e',
    bodyColor: '#ffd15c',
    roughness: 0.27,
    metalness: 0.86,
    scale: Object.freeze([1.0, 1.0, 1.0]),
  }),
  compound: Object.freeze({
    frameColor: '#64758a',
    accentColor: '#ff5f67',
    bodyColor: '#ff8b73',
    roughness: 0.29,
    metalness: 0.34,
    scale: Object.freeze([1.0, 1.0, 1.0]),
  }),
});

export function validatePendulumVisualGuide(guide) {
  if (!guide || typeof guide !== 'object') throw new TypeError('Pendulum visual guide is required.');
  for (const [name, values] of Object.entries(guide)) {
    if (!/^#(?:[0-9a-f]{6})$/i.test(values.frameColor)
      || !/^#(?:[0-9a-f]{6})$/i.test(values.accentColor)
      || !/^#(?:[0-9a-f]{6})$/i.test(values.bodyColor)) {
      throw new TypeError(`Pendulum "${name}" has an invalid visual color.`);
    }
    if (!Array.isArray(values.scale) && !values.scale?.length) {
      throw new TypeError(`Pendulum "${name}" requires a 3D scale.`);
    }
  }
  return guide;
}

export function getPendulumFrameScale(mode) {
  const guide = PENDULUM_VISUAL_GUIDE[mode];
  if (!guide) return new THREE.Vector3(1, 1, 1);
  return new THREE.Vector3(...guide.scale);
}

export function createPendulumMassMaterial() {
  return new THREE.MeshPhysicalMaterial({
    color: '#111111',
    roughness: 0.34,
    metalness: 0.12,
    envMapIntensity: 1.35,
    clearcoat: 0.08,
    clearcoatRoughness: 0.3,
    emissive: '#111111',
    emissiveIntensity: 0.04,
  });
}
