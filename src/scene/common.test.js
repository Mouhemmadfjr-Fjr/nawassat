import assert from 'node:assert/strict';
import * as THREE from 'three';
import test from 'node:test';
import { COLORS, createDashedLine, createGlossMaterial, createLabel, createMetalMaterial, createStudioFloor, STUDIO_FLOOR_Y, updateLabelText } from './common.js';

test('scene labels use larger, heavier, high-contrast lettering', () => {
  const originalDocument = Object.getOwnPropertyDescriptor(globalThis, 'document');
  let canvas;
  const fillColors = [];
  const lineColors = [];
  const strokeWidths = [];
  const drawingContext = {
    measureText: () => ({ width: 40 }),
    strokeText() {},
    fillText() { fillColors.push(this.fillStyle); },
    stroke() {
      lineColors.push(this.strokeStyle);
      strokeWidths.push(this.lineWidth);
    },
    clearRect() {},
    beginPath() {},
    moveTo() {},
    lineTo() {},
  };
  canvas = {
    width: 0,
    height: 0,
    getContext: () => drawingContext,
  };
  Object.defineProperty(globalThis, 'document', {
    configurable: true,
    value: { createElement: () => canvas },
  });

  try {
    const label = createLabel('θ');

    assert.equal(canvas.width, 1280);
    assert.equal(canvas.height, 360);
    assert.equal(drawingContext.font, '900 160px Cairo, Arial');
    assert.equal(drawingContext.lineWidth, 32);
    assert.equal(fillColors[0], '#f8fafc');
    assert.equal(label.scale.x, 0.48 * 3.55 * 3.5);
    assert.equal(label.scale.y, 0.48 * 3.5);
    label.material.map.dispose();
    label.material.dispose();

    const darkLabel = createLabel('M', { color: '#991b1b' });
    assert.notEqual(fillColors[1], '#991b1b');
    assert.ok(Number.parseInt(fillColors[1].slice(1, 3), 16) >= 200);
    darkLabel.material.map.dispose();
    darkLabel.material.dispose();

    const darkVectorLabel = createLabel('v', { color: '#991b1b', vec: true });
    assert.ok(Number.parseInt(lineColors[0].slice(1, 3), 16) >= 200);
    assert.equal(strokeWidths[0], 16);
    assert.equal(strokeWidths[1], 14);
    darkVectorLabel.material.map.dispose();
    darkVectorLabel.material.dispose();
  } finally {
    if (originalDocument) Object.defineProperty(globalThis, 'document', originalDocument);
    else delete globalThis.document;
  }
});

test('scene labels redraw their canvas texture when the label text changes', () => {
  const originalDocument = Object.getOwnPropertyDescriptor(globalThis, 'document');
  const drawnTexts = [];
  const drawingContext = {
    measureText: () => ({ width: 40 }),
    strokeText() {},
    fillText(text) { drawnTexts.push(text); },
    stroke() {},
    clearRect() {},
    beginPath() {},
    moveTo() {},
    lineTo() {},
  };
  const canvas = {
    width: 0,
    height: 0,
    getContext: () => drawingContext,
  };
  Object.defineProperty(globalThis, 'document', {
    configurable: true,
    value: { createElement: () => canvas },
  });

  try {
    const label = createLabel('m1');
    const texture = label.material.map;
    const initialVersion = texture.version;

    updateLabelText(label, 'm1 · 0.10 kg');

    assert.equal(drawnTexts.at(-1), 'm1 · 0.10 kg');
    assert.equal(texture.version, initialVersion + 1);
    const drawCount = drawnTexts.length;
    updateLabelText(label, 'm1 · 0.10 kg');
    assert.equal(drawnTexts.length, drawCount);
    texture.dispose();
    label.material.dispose();
  } finally {
    if (originalDocument) Object.defineProperty(globalThis, 'document', originalDocument);
    else delete globalThis.document;
  }
});

test('dashed lines resize their position buffer when the point count changes', () => {
  const line = createDashedLine([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(1, 0, 0),
  ]);
  const expandedPoints = Array.from({ length: 5 }, (_, index) => new THREE.Vector3(index, index, 0));

  line.setPoints(expandedPoints);
  assert.equal(line.geometry.getAttribute('position').count, expandedPoints.length);
  assert.equal(line.geometry.drawRange.count, expandedPoints.length);
  assert.equal(line.geometry.getAttribute('position').getX(4), 4);

  line.setPoints(expandedPoints.slice(0, 2));
  assert.equal(line.geometry.getAttribute('position').count, 2);
  assert.equal(line.geometry.drawRange.count, 2);
  line.geometry.dispose();
  line.material.dispose();
});

test('shared metal and lacquer materials use controlled studio reflections by default', () => {
  const metal = createMetalMaterial('#87939a');
  const lacquer = createGlossMaterial('#527f98');

  assert.ok(metal.roughness >= 0.3 && metal.roughness <= 0.45);
  assert.ok(metal.metalness >= 0.65 && metal.metalness < 1);
  assert.ok(metal.clearcoat >= 0.2 && metal.clearcoat <= 0.35);
  assert.ok(lacquer.roughness >= 0.3 && lacquer.roughness <= 0.45);
  assert.ok(lacquer.metalness < 0.2);
  assert.ok(lacquer.clearcoat > 0.45 && lacquer.clearcoat <= 0.65);

  metal.dispose();
  lacquer.dispose();
});

test('high-contrast scientific colors remain readable on the dark lab backdrop', () => {
  assert.equal(COLORS.weight, '#ffb020');
  assert.equal(COLORS.tension, '#5bc9ff');
  assert.equal(COLORS.restoring, '#ff668c');
  assert.equal(COLORS.reaction, '#55d97c');
  assert.equal(COLORS.equilibrium, '#cbd5e1');
});

test('bootstrap distinguishes technical load failures from connectivity advice', async () => {
  const { readFile } = await import('node:fs/promises');
  const source = await readFile(new URL('../bootstrap.js', import.meta.url), 'utf8');
  assert.doesNotMatch(source, /تحقق من اتصال الإنترنت ثم أعد المحاولة/);
  assert.match(source, /سبب تقني:/);
});

test('earth texture uses the Vite base URL and is bundled publicly', async () => {
  const { readFile, access } = await import('node:fs/promises');
  const source = await readFile(new URL('../main.js', import.meta.url), 'utf8');
  assert.doesNotMatch(source, /TextureLoader\(\)\.load\(['"]\/earth-atmosphere\.jpg/);
  assert.match(source, /import\.meta\.env\.BASE_URL.*earth-atmosphere\.jpg/);
  await access(new URL('../../public/earth-atmosphere.jpg', import.meta.url));
});

test('studio floor is a matte shadow-receiving plane rather than a room shell', () => {
  const floor = createStudioFloor();

  assert.ok(floor.isMesh);
  assert.equal(floor.name, 'studio-floor');
  assert.equal(floor.position.y, STUDIO_FLOOR_Y);
  assert.ok(Math.abs(floor.rotation.x + Math.PI / 2) < 1e-10);
  assert.equal(floor.receiveShadow, true);
  assert.equal(floor.castShadow, false);
  assert.ok(floor.material.roughness >= 0.9);
  assert.equal(floor.material.metalness, 0);
  assert.equal(floor.material.map, null);

  const flatPositions = floor.geometry.getAttribute('position');
  for (let index = 0; index < flatPositions.count; index += 1) {
    assert.equal(flatPositions.getZ(index), 0);
  }

  floor.geometry.dispose();
  floor.material.dispose();
});

test('curved studio floor lowers its corners while keeping its center level', () => {
  const curvature = 0.5;
  const floor = createStudioFloor({ width: 10.8, depth: 8.4, curvature });
  const positions = floor.geometry.getAttribute('position');
  const rowLength = 33;
  const centerIndex = 12 * rowLength + 16;
  const cornerIndices = [0, 32, 24 * rowLength, 24 * rowLength + 32];

  assert.equal(positions.count, rowLength * 25);
  assert.ok(Math.abs(positions.getZ(centerIndex)) < 1e-10);
  for (const index of cornerIndices) {
    assert.ok(Math.abs(positions.getZ(index) + curvature) < 1e-10);
  }
  assert.equal(floor.geometry.parameters.width, 10.8);
  assert.equal(floor.geometry.parameters.height, 8.4);
  assert.equal(floor.position.y, STUDIO_FLOOR_Y);
  assert.equal(floor.receiveShadow, true);
  assert.equal(floor.castShadow, false);

  floor.geometry.dispose();
  floor.material.dispose();
});
