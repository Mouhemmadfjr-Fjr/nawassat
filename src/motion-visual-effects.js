import * as THREE from 'three';

export const MOTION_EFFECT_LIMITS = Object.freeze({
  trailLength: 64,
  glowScaleMin: 0.82,
  glowScaleMax: 1.28,
});

export function createGlowSprite(color = '#BFD4FF', baseScale = 1.5) {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const context = canvas.getContext('2d');
  const gradient = context.createRadialGradient(64, 64, 4, 64, 64, 64);
  gradient.addColorStop(0, 'rgba(255,255,255,0.78)');
  gradient.addColorStop(0.16, `${color}cc`);
  gradient.addColorStop(0.48, `${color}55`);
  gradient.addColorStop(1, 'rgba(0,0,0,0)');
  context.fillStyle = gradient;
  context.fillRect(0, 0, 128, 128);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  const material = new THREE.SpriteMaterial({
    map: texture,
    color: 0xffffff,
    transparent: true,
    opacity: 0.58,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const sprite = new THREE.Sprite(material);
  sprite.visible = false;
  sprite.scale.setScalar(baseScale);
  sprite.userData.baseScale = baseScale;
  sprite.userData.texture = texture;
  return sprite;
}

export function isObjectEffectivelyVisible(object) {
  for (let ancestor = object; ancestor; ancestor = ancestor.parent) {
    if (!ancestor.visible) return false;
  }
  return Boolean(object);
}

export function updateGlowSprite(sprite, worldPosition, { visible, speed = 0 } = {}) {
  if (!sprite || !worldPosition) return;

  sprite.position.copy(worldPosition);
  sprite.visible = Boolean(visible);
  const safeSpeed = Number.isFinite(speed) ? Math.abs(speed) : 0;
  const intensity = THREE.MathUtils.clamp(
    0.88 + Math.min(safeSpeed, 3) * 0.08,
    MOTION_EFFECT_LIMITS.glowScaleMin,
    MOTION_EFFECT_LIMITS.glowScaleMax,
  );
  sprite.scale.setScalar((sprite.userData.baseScale ?? 1.5) * intensity);
}

export function createMotionTrail(color = '#73D6F4', length = MOTION_EFFECT_LIMITS.trailLength) {
  const positions = new Float32Array(length * 3);
  const colors = new Float32Array(length * 3);
  const base = new THREE.Color(color);
  for (let index = 0; index < length; index += 1) {
    const fade = 1 - index / Math.max(1, length - 1);
    colors[index * 3] = base.r * (0.42 + fade * 0.58);
    colors[index * 3 + 1] = base.g * (0.42 + fade * 0.58);
    colors[index * 3 + 2] = base.b * (0.42 + fade * 0.58);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geometry.setDrawRange(0, 0);

  const material = new THREE.LineBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 0.82,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const line = new THREE.Line(geometry, material);
  line.name = 'real-motion-trail';
  line.userData.points = Array.from({ length }, () => new THREE.Vector3());
  line.userData.count = 0;
  line.userData.length = length;
  return line;
}

export function updateMotionTrail(trail, worldPosition, playing, reset = false) {
  if (!trail) return;
  const points = trail.userData.points;
  if (reset) {
    trail.userData.count = 0;
    trail.geometry.setDrawRange(0, 0);
    return;
  }
  if (!playing) return;

  const length = trail.userData.length;
  for (let index = Math.min(trail.userData.count, length - 1); index > 0; index -= 1) {
    points[index].copy(points[index - 1]);
  }
  points[0].copy(worldPosition);
  trail.userData.count = Math.min(length, trail.userData.count + 1);

  const positions = trail.geometry.attributes.position.array;
  for (let index = 0; index < trail.userData.count; index += 1) {
    positions[index * 3] = points[index].x;
    positions[index * 3 + 1] = points[index].y;
    positions[index * 3 + 2] = points[index].z;
  }
  trail.geometry.setDrawRange(0, trail.userData.count);
  trail.geometry.attributes.position.needsUpdate = true;
}

export function disposeVisualSprite(sprite) {
  if (!sprite) return;
  sprite.material?.map?.dispose();
  sprite.material?.dispose();
}

export function disposeMotionTrail(trail) {
  if (!trail) return;
  trail.geometry.dispose();
  trail.material.dispose();
}
