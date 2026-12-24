import * as THREE from 'three';

export const PENDULUM_VISUAL_GUIDE = Object.freeze({
  spring: Object.freeze({
    frameColor: '#596d7a',
    accentColor: '#73d6f4',
    bodyColor: '#8be8f7',
    roughness: 0.28,
    metalness: 0.42,
    scale: Object.freeze([1.0, 1.0, 1.0]),
  }),
  torsion: Object.freeze({
    frameColor: '#596d7a',
    accentColor: '#74d8c3',
    bodyColor: '#96ead8',
    roughness: 0.29,
    metalness: 0.38,
    scale: Object.freeze([1.0, 1.0, 1.0]),
  }),
  simple: Object.freeze({
    frameColor: '#596d7a',
    accentColor: '#ffc96b',
    bodyColor: '#ffe09a',
    roughness: 0.27,
    metalness: 0.86,
    scale: Object.freeze([1.0, 1.0, 1.0]),
  }),
  compound: Object.freeze({
    frameColor: '#596d7a',
    accentColor: '#ff8c7d',
    bodyColor: '#ffa89c',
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
