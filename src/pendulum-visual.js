import * as THREE from 'three';

export const PENDULUM_VISUAL_GUIDE = Object.freeze({
  spring: Object.freeze({
    frameColor: '#425866',
    accentColor: '#4d8c9a',
    bodyColor: '#5b9da8',
    roughness: 0.34,
    metalness: 0.16,
    scale: Object.freeze([1.0, 1.0, 1.0]),
  }),
  torsion: Object.freeze({
    frameColor: '#465961',
    accentColor: '#3e7d77',
    bodyColor: '#527f78',
    roughness: 0.36,
    metalness: 0.18,
    scale: Object.freeze([1.0, 1.0, 1.0]),
  }),
  simple: Object.freeze({
    frameColor: '#465961',
    accentColor: '#c29a57',
    bodyColor: '#bf9550',
    roughness: 0.34,
    metalness: 0.82,
    scale: Object.freeze([1.0, 1.0, 1.0]),
  }),
  compound: Object.freeze({
    frameColor: '#465961',
    accentColor: '#b55348',
    bodyColor: '#c06758',
    roughness: 0.35,
    metalness: 0.12,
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
