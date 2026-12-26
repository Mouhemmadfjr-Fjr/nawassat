import * as THREE from 'three';

export const COSMIC_VISUAL_THEME = Object.freeze({
  background: Object.freeze({
    center: '#080808',
    mid: '#080808',
    edge: '#000000',
  }),
  fog: '#080808',
  stars: Object.freeze({
    near: '#FFFFFF',
    far: '#A6A6A6',
  }),
  metal: Object.freeze({
    frame: '#6B7689',
    joint: '#AAB4C3',
    roughness: 0.42,
    metalness: 0.58,
  }),
  light: Object.freeze({
    hemisphereSky: '#AFC8FF',
    hemisphereGround: '#17213A',
    key: '#FFFFFF',
    blue: '#5F8EFF',
    rim: '#FFE3A3',
  }),
  glow: Object.freeze({
    threshold: 0.88,
    strength: 0.22,
    radius: 0.34,
  }),
});

export function createCosmicBackground({ quality = 'high' } = {}) {
  const count = quality === 'low' ? 220 : quality === 'medium' ? 700 : 1600;
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const near = new THREE.Color(COSMIC_VISUAL_THEME.stars.near);
  const far = new THREE.Color(COSMIC_VISUAL_THEME.stars.far);

  for (let index = 0; index < count; index += 1) {
    const radius = 18 + Math.random() * 48;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(THREE.MathUtils.randFloat(-0.92, 0.92));
    positions[index * 3] = radius * Math.sin(phi) * Math.cos(theta);
    positions[index * 3 + 1] = radius * Math.cos(phi) + 4;
    positions[index * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);

    const color = far.clone().lerp(near, Math.random() ** 2);
    colors[index * 3] = color.r;
    colors[index * 3 + 1] = color.g;
    colors[index * 3 + 2] = color.b;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const material = new THREE.PointsMaterial({
    size: quality === 'low' ? 0.055 : quality === 'medium' ? 0.085 : 0.095,
    sizeAttenuation: true,
    vertexColors: true,
    transparent: true,
    opacity: 0.78,
    depthWrite: false,
  });

  const stars = new THREE.Points(geometry, material);
  stars.name = 'cosmic-reference-stars';
  stars.frustumCulled = false;
  return stars;
}

export function applyCosmicLighting(scene, quality = 'high') {
  const hemisphere = new THREE.HemisphereLight(
    COSMIC_VISUAL_THEME.light.hemisphereSky,
    COSMIC_VISUAL_THEME.light.hemisphereGround,
    quality === 'low' ? 0.58 : 0.72,
  );
  const key = new THREE.DirectionalLight(COSMIC_VISUAL_THEME.light.key, quality === 'low' ? 1.34 : 1.78);
  key.position.set(7, 12, 10);
  key.castShadow = quality !== 'low';

  const blue = new THREE.DirectionalLight(COSMIC_VISUAL_THEME.light.blue, 0.52);
  blue.position.set(-8, 5, 6);

  const rim = new THREE.DirectionalLight(COSMIC_VISUAL_THEME.light.rim, quality === 'high' ? 0.28 : 0.18);
  rim.position.set(0, 8, -8);

  scene.add(hemisphere, key, blue, rim);
  return { hemisphere, key, blue, rim };
}

export function createUnifiedMetalMaterial(overrides = {}) {
  return new THREE.MeshStandardMaterial({
    color: overrides.color ?? COSMIC_VISUAL_THEME.metal.frame,
    roughness: overrides.roughness ?? COSMIC_VISUAL_THEME.metal.roughness,
    metalness: overrides.metalness ?? COSMIC_VISUAL_THEME.metal.metalness,
    emissive: overrides.emissive ?? new THREE.Color(overrides.color ?? COSMIC_VISUAL_THEME.metal.frame),
    emissiveIntensity: overrides.emissiveIntensity ?? 0.035,
  });
}
