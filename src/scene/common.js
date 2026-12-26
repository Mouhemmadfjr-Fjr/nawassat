import * as THREE from 'three';

const UP = new THREE.Vector3(0, 1, 0);
export const STUDIO_FLOOR_Y = 0.25;

export const COLORS = Object.freeze({
  weight: '#ffb020',
  tension: '#5bc9ff',
  restoring: '#ff668c',
  reaction: '#55d97c',
  equilibrium: '#cbd5e1',
  path: '#9fb2c4',
  fresnel: '#67e8f9',
  amplitude: '#facc15',
  projection: '#b8c8d8',
});

export function createMaterial(color, options = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: 0.52,
    metalness: 0.12,
    envMapIntensity: 1,
    ...options,
  });
}

/** Satin metal with restrained highlights for the neutral studio environment. */
export function createMetalMaterial(color, options = {}) {
  const { roughness = 0.36, metalness = 0.78, ...rest } = options;
  return new THREE.MeshPhysicalMaterial({
    color,
    roughness,
    metalness,
    envMapIntensity: 1.35,
    clearcoat: 0.28,
    clearcoatRoughness: 0.26,
    ...rest,
  });
}

/** Painted or lacquered surface with a soft, controlled clear coat. */
export function createGlossMaterial(color, options = {}) {
  const {
    roughness = 0.38,
    metalness = 0.08,
    clearcoat = 0.58,
    clearcoatRoughness = 0.22,
    ...rest
  } = options;
  return new THREE.MeshPhysicalMaterial({
    color,
    roughness,
    metalness,
    clearcoat,
    clearcoatRoughness,
    envMapIntensity: 1.42,
    ...rest,
  });
}

export function createStudioFloor({ color = '#e6e4dd', width = 140, depth = 60, curvature = 0 } = {}) {
  const curved = curvature > 0;
  const geometry = new THREE.PlaneGeometry(
    width,
    depth,
    curved ? 32 : 1,
    curved ? 24 : 1,
  );

  if (curved) {
    const positions = geometry.getAttribute('position');
    const halfWidth = width / 2;
    const halfDepth = depth / 2;
    for (let index = 0; index < positions.count; index += 1) {
      const x = positions.getX(index) / halfWidth;
      const z = positions.getY(index) / halfDepth;
      positions.setZ(index, -curvature * (x * x + z * z) / 2);
    }
    positions.needsUpdate = true;
    geometry.computeVertexNormals();
  }

  const floor = new THREE.Mesh(
    geometry,
    new THREE.MeshStandardMaterial({ color, roughness: 0.94, metalness: 0 }),
  );
  floor.name = 'studio-floor';
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = STUDIO_FLOOR_Y;
  floor.receiveShadow = true;
  floor.castShadow = false;
  return floor;
}

function seededRandom(seed) {
  let value = seed >>> 0;
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

/**
 * Procedural walnut/oak grain. Returns colour, bump and roughness maps that
 * share one stroke set, so the relief lines up with the visible grain.
 */
export function createWoodTextures({ base = '#a9662f', seed = 11 } = {}) {
  const size = 512;
  const surface = (fill) => {
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const context = canvas.getContext('2d');
    context.fillStyle = fill;
    context.fillRect(0, 0, size, size);
    return { canvas, context };
  };
  const color = surface(base);
  const bump = surface('#808080');
  const rough = surface('#b4b4b4');
  const random = seededRandom(seed);

  const trace = (context, style, lineWidth, points) => {
    context.strokeStyle = style;
    context.lineWidth = lineWidth;
    context.beginPath();
    points.forEach(([x, y], index) => {
      if (index === 0) context.moveTo(x, y);
      else context.lineTo(x, y);
    });
    context.stroke();
  };

  for (let index = 0; index < 240; index += 1) {
    const originX = random() * size;
    const amplitude = 3 + random() * 16;
    const frequency = 0.6 + random() * 2.6;
    const phase = random() * Math.PI * 2;
    const alpha = 0.05 + random() * 0.16;
    const lineWidth = 0.7 + random() * 2.6;
    const points = [];
    for (let y = -16; y <= size + 16; y += 14) {
      const wave = Math.sin((y / size) * Math.PI * 2 * frequency + phase);
      points.push([originX + wave * amplitude, y]);
    }
    trace(color.context, `rgba(72, 40, 16, ${alpha.toFixed(3)})`, lineWidth, points);
    trace(bump.context, `rgba(32, 32, 32, ${(alpha * 0.85).toFixed(3)})`, lineWidth, points);
    trace(rough.context, `rgba(120, 120, 120, ${(alpha * 0.65).toFixed(3)})`, lineWidth, points);
  }

  for (let index = 0; index < 4; index += 1) {
    const centreX = random() * size;
    const centreY = random() * size;
    const radius = 12 + random() * 24;
    const knot = color.context.createRadialGradient(centreX, centreY, 0, centreX, centreY, radius);
    knot.addColorStop(0, 'rgba(52, 26, 10, 0.55)');
    knot.addColorStop(1, 'rgba(52, 26, 10, 0)');
    color.context.fillStyle = knot;
    color.context.beginPath();
    color.context.arc(centreX, centreY, radius, 0, Math.PI * 2);
    color.context.fill();
    const relief = bump.context.createRadialGradient(centreX, centreY, 0, centreX, centreY, radius);
    relief.addColorStop(0, 'rgba(28, 28, 28, 0.5)');
    relief.addColorStop(1, 'rgba(28, 28, 28, 0)');
    bump.context.fillStyle = relief;
    bump.context.beginPath();
    bump.context.arc(centreX, centreY, radius, 0, Math.PI * 2);
    bump.context.fill();
  }

  const texture = (canvas, srgb) => {
    const result = new THREE.CanvasTexture(canvas);
    if (srgb) result.colorSpace = THREE.SRGBColorSpace;
    result.wrapS = THREE.RepeatWrapping;
    result.wrapT = THREE.RepeatWrapping;
    result.repeat.set(2, 1);
    result.anisotropy = 4;
    return result;
  };

  return {
    map: texture(color.canvas, true),
    bumpMap: texture(bump.canvas, false),
    roughnessMap: texture(rough.canvas, false),
  };
}

export function createWoodMaterial({ color = '#ffffff', base = '#a9662f', roughness = 0.58, bumpScale = 0.025, ...rest } = {}) {
  return new THREE.MeshPhysicalMaterial({
    color,
    roughness,
    metalness: 0.02,
    clearcoat: 0.22,
    clearcoatRoughness: 0.55,
    envMapIntensity: 0.9,
    bumpScale,
    ...createWoodTextures({ base }),
    ...rest,
  });
}

/** Soft, cheap ambient-occlusion blob used as a contact shadow on the floor. */
export function createContactShadow({ width = 2.4, depth = 2, opacity = 0.28 } = {}) {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext('2d');
  const gradient = context.createRadialGradient(
    size / 2, size / 2, 0,
    size / 2, size / 2, size / 2,
  );
  gradient.addColorStop(0, 'rgba(0, 0, 0, 0.95)');
  gradient.addColorStop(0.42, 'rgba(0, 0, 0, 0.5)');
  gradient.addColorStop(0.75, 'rgba(0, 0, 0, 0.18)');
  gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
  context.fillStyle = gradient;
  context.fillRect(0, 0, size, size);

  const map = new THREE.CanvasTexture(canvas);
  const material = new THREE.MeshBasicMaterial({
    map,
    transparent: true,
    opacity,
    depthWrite: false,
    toneMapped: false,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, depth), material);
  mesh.rotation.x = -Math.PI / 2;
  mesh.renderOrder = 3;
  mesh.userData.baseOpacity = opacity;
  return mesh;
}

export function createPivotBearing({ radius = 0.12, color = '#5d6d73', metalness = 0.72 } = {}) {
  const group = new THREE.Group();
  const outer = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, radius * 0.42, 32),
    createMetalMaterial(color, { roughness: 0.32, metalness }),
  );
  outer.rotation.x = Math.PI / 2;
  outer.castShadow = true;
  outer.receiveShadow = true;
  const inner = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.46, radius * 0.46, radius * 0.48, 24),
    createMetalMaterial('#d1d5db', { roughness: 0.22, metalness: 0.88 }),
  );
  inner.rotation.x = Math.PI / 2;
  inner.castShadow = true;
  inner.receiveShadow = true;
  group.add(outer, inner);
  return group;
}

export function createForceArrow(color, radius = 0.05) {
  const group = new THREE.Group();
  const material = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.3,
    metalness: 0.2,
    depthTest: false,
  });
  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, 1, 12),
    material,
  );
  const head = new THREE.Mesh(
    new THREE.ConeGeometry(radius * 2.8, 1, 12),
    material,
  );
  group.add(shaft, head);
  group.renderOrder = 20;
  group.traverse((part) => {
    part.renderOrder = 20;
    if (part.material) part.material.depthTest = false;
  });

  const direction = new THREE.Vector3();
  group.set = (origin, vector, length) => {
    if (!Number.isFinite(length) || length < 0.03 || vector.lengthSq() === 0) {
      group.visible = false;
      return;
    }

    direction.copy(vector).normalize();
    group.position.copy(origin);
    group.quaternion.setFromUnitVectors(UP, direction);
    const headLength = Math.min(0.22, length / 2);
    const shaftLength = length - headLength;
    group.scale.set(1, 1, 1);
    shaft.scale.set(1, shaftLength, 1);
    shaft.position.y = shaftLength / 2;
    head.scale.set(1, headLength, 1);
    head.position.y = shaftLength + headLength / 2;
    group.userData.headLength = headLength;
    group.userData.shaftLength = shaftLength;
    group.visible = true;
  };
  group.userData.shaft = shaft;
  group.userData.head = head;
  group.visible = false;
  return group;
}

export function createAxisArrow(from, to, color = COLORS.equilibrium) {
  const group = new THREE.Group();
  const direction = to.clone().sub(from);
  if (direction.lengthSq() === 0) throw new RangeError('Axis arrow endpoints must be different.');
  const unitDirection = direction.clone().normalize();
  const line = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints([from, to]),
    new THREE.LineBasicMaterial({ color, depthTest: false }),
  );
  line.renderOrder = 16;
  const headLength = Math.min(0.12, direction.length() / 2);
  const head = new THREE.Mesh(
    new THREE.ConeGeometry(0.045, headLength, 10),
    new THREE.MeshBasicMaterial({ color, depthTest: false }),
  );
  head.position.copy(to).addScaledVector(unitDirection, -headLength / 2);
  head.quaternion.setFromUnitVectors(UP, unitDirection);
  head.renderOrder = 17;
  group.add(line, head);
  return group;
}

function ensureLabelContrast(color) {
  const match = /^#([\da-f]{6})$/i.exec(color);
  if (!match) return color;

  const channels = [0, 2, 4].map((offset) => Number.parseInt(match[1].slice(offset, offset + 2), 16));
  const brightness = channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
  if (brightness >= 170) return color;

  const lighten = (170 - brightness) / (255 - brightness);
  return `#${channels.map((channel) => Math.round(channel + (255 - channel) * lighten).toString(16).padStart(2, '0')).join('')}`;
}

export function createLabel(text, {
  color = '#f8fafc',
  size = 0.48,
  vec = false,
  bar = false,
  sub = '',
} = {}) {
  const labelColor = ensureLabelContrast(color);
  const canvas = document.createElement('canvas');
  canvas.width = 1280;
  canvas.height = 360;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Unable to create a canvas context for a scene label.');
  drawLabelText(canvas, context, text, { color: labelColor, vec, bar, sub });
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    depthTest: false,
  }));
  sprite.scale.set(size * 3.55 * 2.5, size * 2.5, 1);
  sprite.renderOrder = 25;
  sprite.userData.labelText = text;
  sprite.userData.labelOptions = { color: labelColor, vec, bar, sub };
  return sprite;
}

function drawLabelText(canvas, context, text, { color, vec, bar, sub }) {
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.font = '900 160px Cairo, Arial';
  context.textAlign = 'left';
  context.textBaseline = 'middle';
  const textWidth = context.measureText(text).width;
  const subWidth = sub ? (context.font = '900 104px Cairo, Arial', context.measureText(sub).width) : 0;
  const combinedWidth = textWidth + (sub ? subWidth + 10 : 0);
  const textStart = (canvas.width - combinedWidth) / 2;
  context.font = '900 160px Cairo, Arial';
  context.lineWidth = 32;
  context.strokeStyle = '#111827';
  context.fillStyle = color;
  context.strokeText(text, textStart, 180);
  context.fillText(text, textStart, 180);
  if (sub) {
    const subX = textStart + textWidth + 10;
    context.font = '900 104px Cairo, Arial';
    context.strokeText(sub, subX, 230);
    context.fillText(sub, subX, 230);
  }
  if (vec || bar) {
    const lineStart = textStart + textWidth * 0.12;
    const lineEnd = textStart + textWidth * 0.9;
    const lineY = 80;
    context.beginPath();
    context.lineWidth = 16;
    context.strokeStyle = color;
    context.moveTo(lineStart, lineY);
    context.lineTo(lineEnd, lineY);
    context.stroke();
    if (vec) {
      context.beginPath();
      context.lineWidth = 14;
      context.moveTo(lineEnd - 30, lineY - 24);
      context.lineTo(lineEnd, lineY);
      context.lineTo(lineEnd - 30, lineY + 24);
      context.stroke();
    }
  }
}

export function updateLabelText(sprite, text) {
  if (sprite.userData.labelText === text) return;
  const texture = sprite.material.map;
  const canvas = texture?.image;
  const context = canvas?.getContext('2d');
  if (!texture?.isCanvasTexture || !context) {
    throw new Error('Unable to update a scene label without its canvas texture.');
  }
  drawLabelText(canvas, context, text, sprite.userData.labelOptions);
  texture.needsUpdate = true;
  sprite.userData.labelText = text;
}

export function createDimensionLine(a, b, {
  label = '',
  labelOptions = {},
  offset = [0.2, 0, 0],
} = {}) {
  const group = new THREE.Group();
  const material = new THREE.LineBasicMaterial({ color: '#d7e5ef', depthTest: false });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(10 * 3), 3));
  const line = new THREE.LineSegments(geometry, material);
  line.renderOrder = 15;
  group.add(line);
  const caption = label ? createLabel(label, { size: 0.36, ...labelOptions }) : null;
  if (caption) group.add(caption);

  group.set = (start, end) => {
    const first = start.clone().add(new THREE.Vector3(...offset));
    const second = end.clone().add(new THREE.Vector3(...offset));
    const direction = second.clone().sub(first);
    const tick = new THREE.Vector3(-direction.y, direction.x, 0);
    if (tick.lengthSq() < 1e-10) tick.set(1, 0, 0);
    tick.setLength(0.06);
    const positions = [
      ...first.toArray(), ...second.toArray(),
      ...first.clone().sub(tick).toArray(), ...first.clone().add(tick).toArray(),
      ...second.clone().sub(tick).toArray(), ...second.clone().add(tick).toArray(),
      ...start.toArray(), ...first.toArray(),
      ...end.toArray(), ...second.toArray(),
    ];
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.computeBoundingSphere();
    if (caption) caption.position.copy(first).add(second).multiplyScalar(0.5).add(new THREE.Vector3(0, 0.18, 0.06));
    group.visible = direction.length() > 0.003;
  };
  group.set(a, b);
  return group;
}

export function createArcArrow({ radius = 0.5, from = 0, to = Math.PI / 2, axis = 'z', color = COLORS.restoring } = {}) {
  const group = new THREE.Group();
  const pointsCount = 49;
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(pointsCount * 3), 3));
  const line = new THREE.Line(geometry, new THREE.LineBasicMaterial({ color, depthTest: false }));
  line.renderOrder = 16;
  const head = new THREE.Mesh(
    new THREE.ConeGeometry(0.075, 0.2, 12),
    new THREE.MeshBasicMaterial({ color, depthTest: false }),
  );
  head.renderOrder = 17;
  group.add(line, head);
  const normal = axis === 'y' ? new THREE.Vector3(0, 1, 0) : axis === 'x' ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 0, 1);
  const pointAt = (angle, distance) => {
    if (axis === 'y') return new THREE.Vector3(Math.cos(angle) * distance, 0, -Math.sin(angle) * distance);
    if (axis === 'x') return new THREE.Vector3(0, Math.cos(angle) * distance, Math.sin(angle) * distance);
    return new THREE.Vector3(Math.cos(angle) * distance, Math.sin(angle) * distance, 0);
  };

  group.set = (origin, start, end, size = radius, visible = true) => {
    const span = end - start;
    group.visible = visible && Math.abs(span) > 0.01;
    if (!group.visible) return;
    group.position.copy(origin);
    const positions = geometry.getAttribute('position');
    for (let index = 0; index < pointsCount; index += 1) {
      const angle = start + span * index / (pointsCount - 1);
      positions.setXYZ(index, ...pointAt(angle, size).toArray());
    }
    positions.needsUpdate = true;
    geometry.computeBoundingSphere();
    const angle = end;
    const tip = pointAt(angle, size);
    const tangent = pointAt(angle + Math.sign(span) * Math.PI / 2, 1);
    head.position.copy(tip);
    head.quaternion.setFromUnitVectors(UP, tangent);
    group.userData.axis = normal;
  };
  group.set(new THREE.Vector3(), from, to, radius);
  return group;
}

export function createDashedLine(points, { color = COLORS.equilibrium, dash = 0.12, gap = 0.08 } = {}) {
  const geometry = new THREE.BufferGeometry().setFromPoints(points);
  const line = new THREE.Line(geometry, new THREE.LineDashedMaterial({
    color,
    dashSize: dash,
    gapSize: gap,
    depthTest: false,
  }));
  line.computeLineDistances();
  line.renderOrder = 8;
  line.setPoints = (nextPoints) => {
    let position = geometry.getAttribute('position');
    if (position?.count !== nextPoints.length) {
      position = new THREE.Float32BufferAttribute(new Float32Array(nextPoints.length * 3), 3);
      geometry.setAttribute('position', position);
    }
    nextPoints.forEach((point, index) => position.setXYZ(index, point.x, point.y, point.z));
    position.needsUpdate = true;
    geometry.setDrawRange(0, nextPoints.length);
    geometry.computeBoundingSphere();
    line.computeLineDistances();
  };
  return line;
}

export function createRodBetween(a, b, radius, material, radialSegments = 12) {
  const geometry = new THREE.CylinderGeometry(radius, radius, 1, radialSegments);
  const mesh = new THREE.Mesh(geometry, material);
  mesh.userData.set = (start, end) => {
    const delta = end.clone().sub(start);
    mesh.position.copy(start).add(end).multiplyScalar(0.5);
    mesh.quaternion.setFromUnitVectors(UP, delta.clone().normalize());
    mesh.scale.set(1, delta.length(), 1);
  };
  mesh.userData.set(a, b);
  return mesh;
}

export function createHelix(length, {
  turns = 14,
  radius = 0.16,
  wireRadius = 0.014,
  radialSegments = 10,
  material,
} = {}) {
  const segments = turns * 24;
  const points = [];
  for (let index = 0; index <= segments; index += 1) {
    const progress = index / segments;
    const angle = progress * turns * Math.PI * 2;
    points.push(new THREE.Vector3(radius * Math.cos(angle), -length * progress, radius * Math.sin(angle)));
  }
  const curve = new THREE.CatmullRomCurve3(points);
  return new THREE.Mesh(
    new THREE.TubeGeometry(curve, segments, wireRadius, radialSegments, false),
    material ?? createMetalMaterial('#5c7f92', { roughness: 0.22 }),
  );
}
