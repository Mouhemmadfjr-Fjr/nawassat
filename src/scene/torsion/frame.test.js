import test from 'node:test';
import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createTorsionFrame } from './frame.js';
import { createTorsionWire } from './wire.js';
import { createTorsionRotor } from './rotor.js';

const visual = Object.freeze({ frameColor: '#64758a', bodyColor: '#5fffd8' });

test('torsion symbols use rod and wire colors and torque arc grows by 25 percent', async () => {
  const source = await import('node:fs/promises').then(({ readFile }) => readFile(new URL('./../../scene/torsion.js', import.meta.url), 'utf8'));
  assert.match(source, /ROD_SYMBOL_COLOR = '#ac8451'/);
  assert.match(source, /WIRE_SYMBOL_COLOR = '#6b7772'/);
  assert.match(source, /const gammaRadius = 0\.525/);
  assert.match(source, /0\.525/);
});

test('torsion scene units expose independent Three.js groups', () => {
  const frame = createTorsionFrame({ visual });
  const wire = createTorsionWire({ startY: 2.29, endY: 0.248, baseRadius: 0.012 });
  const rotor = createTorsionRotor({
    params: {
      L: 1,
      masses: [
        { id: 'm1', m: 0.1, r: 0.5, angle: 0 },
        { id: 'm2', m: 0.1, r: 0.5, angle: Math.PI },
      ],
    },
    visual,
    scale: 4.4,
    rotorY: 0.62,
  });

  assert.equal(frame.group.name, 'torsion-frame');
  assert.equal(wire.group.name, 'torsion-wire-unit');
  assert.equal(rotor.group.name, 'torsion-rotor-unit');
  assert.equal(rotor.masses.length, 2);
  frame.update({ span: 4.4 });
  wire.update({ rWire: 0.0012, baseR: 0.0012 });
  const result = rotor.update({ params: { L: 1, masses: [{ id: 'm1', m: 0.1, r: 0.5, angle: 0 }, { id: 'm2', m: 0.1, r: 0.5, angle: Math.PI }] }, detail: true, theta: 0 });
  assert.ok(result.span > 0);
  assert.equal(result.maxRadius, 2.2);
  wire.dispose();
});

test('torsion rod length stays recoverable and never reaches zero', async () => {
  const mainSource = await readFile(new URL('../../main.js', import.meta.url), 'utf8');

  assert.match(mainSource, /min="0\.01"[^>]*value="1"/);
  assert.match(mainSource, /THREE\.MathUtils\.clamp\(length, 0\.01, 1\.5\)/);
  assert.match(mainSource, /data-editor-reset-length/);
  assert.match(mainSource, /pendulum\.params\.L = 1/);
});

test('torsion numeric fields use Latin numeric keyboards and spin buttons stay hidden', async () => {
  const mainSource = await readFile(new URL('../../main.js', import.meta.url), 'utf8');
  const styleSource = await readFile(new URL('../../style.css', import.meta.url), 'utf8');
  const sceneSource = await readFile(new URL('../torsion.js', import.meta.url), 'utf8');

  assert.match(mainSource, /data-editor-weight[^>]*type="number"[^>]*inputmode="decimal"[^>]*lang="en"[^>]*dir="ltr"/);
  assert.match(mainSource, /data-editor-length[^>]*type="number"[^>]*inputmode="decimal"[^>]*lang="en"[^>]*dir="ltr"/);
  assert.match(mainSource, /data-editor-rod-mass[^>]*type="number"[^>]*inputmode="decimal"[^>]*lang="en"[^>]*dir="ltr"/);
  assert.match(mainSource, /toLocaleString\('en-US'/);
  assert.match(styleSource, /appearance:\s*textfield/);
  assert.match(styleSource, /-webkit-appearance:\s*none/);
  assert.match(sceneSource, /Irod: params\.M \* params\.L \*\* 2 \/ 12/);
  assert.doesNotMatch(sceneSource, /rod\.visible\s*=\s*params\.M/);
});

test('torsion rod editor shows length and rod mass and reveals L only for selection', async () => {
  const mainSource = await readFile(new URL('../../main.js', import.meta.url), 'utf8');
  const sceneSource = await readFile(new URL('../torsion.js', import.meta.url), 'utf8');

  assert.match(mainSource, /data-editor-length/);
  assert.match(mainSource, /data-editor-rod-mass/);
  assert.match(mainSource, /pendulum\.params\.L =/);
  assert.match(mainSource, /pendulum\.params\.M =/);
  assert.match(mainSource, /selectedTorsionRod = true/);
  assert.match(mainSource, /hit\.part === 'rod'/);
  assert.match(sceneSource, /rodLengthMeasure\.visible = false/);
  assert.match(sceneSource, /rodLengthMeasure\.visible = detail && editingRod/);
});

test('torsion mass editor uses numeric weight and continuous radius through L/2', async () => {
  const mainSource = await readFile(new URL('../../main.js', import.meta.url), 'utf8');
  const styleSource = await readFile(new URL('../../style.css', import.meta.url), 'utf8');

  assert.match(mainSource, /data-editor-weight/);
  assert.match(mainSource, /type="number"/);
  assert.match(mainSource, /بعد الكتلة عن مركز تعليق الجسم/);
  assert.match(mainSource, /data-editor-radius/);
  assert.match(mainSource, /type="range"/);
  assert.match(mainSource, /min="0"/);
  assert.match(mainSource, /maximumRadius = pendulum\.params\.L \/ 2/);
  assert.match(mainSource, /radiusInput\.step = '0\.005'/);
  assert.doesNotMatch(mainSource, /data-editor-weight" type="range"/);
  assert.doesNotMatch(mainSource, /data-editor-radius="quarter"/);
  assert.match(styleSource, /torsion-mass-radius-control/);
});

test('selecting torsion mass keeps motion stopped until the editor closes', async () => {
  const source = await readFile(new URL('../../main.js', import.meta.url), 'utf8');

  assert.match(source, /pendulum\.group\.userData\.selectedTorsionMass = true/);
  assert.match(source, /drag\.mode === 'torsion'/);
  assert.match(source, /drag\.part === 'mass'|drag\.part === 'rod'/);
  assert.match(source, /torsionMassEditor\.querySelector\('\[data-editor-close\]'\)\.addEventListener/);
  assert.match(source, /pendulums\.torsion\.group\.userData\.selectedTorsionMass = false/);
  assert.match(source, /ui\.setPlayback\(false\)/);
});

test('selected torsion mass editor anchors below the beam', async () => {
  const source = await readFile(new URL('../../main.js', import.meta.url), 'utf8');

  assert.match(source, /const beam = pendulum\.group\.userData\.beam/);
  assert.match(source, /beamLeft - editorWidth \/ 2/);
  assert.match(source, /beamTop \+ 20/);
  assert.doesNotMatch(source, /massMesh\.getWorldPosition/);
});

test('torsion wire has a visible real-cable thickness and scales with radius', () => {
  const wire = createTorsionWire({ startY: 1.8, endY: 0.2, baseRadius: 0.0012 });

  wire.update({ rWire: 0.0012, baseR: 0.0012 });
  const baseThickness = wire.mesh.geometry.parameters.radius;
  wire.update({ rWire: 0.0024, baseR: 0.0012 });
  const doubledThickness = wire.mesh.geometry.parameters.radius;

  assert.ok(baseThickness >= 0.018, 'base wire should be visibly thick');
  assert.ok(doubledThickness > baseThickness, 'wire thickness should scale with rWire');
  assert.ok(doubledThickness / baseThickness <= 3, 'wire thickness should stay within the visual scale limit');

  wire.dispose();
});

test('torsion scene keeps the delta label but omits the dashed vertical axis', async () => {
  const source = await readFile(new URL('../torsion.js', import.meta.url), 'utf8');

  assert.match(source, /createLabel\('Δ'/);
  assert.doesNotMatch(source, /\bcreateDashedLine\b|\baxisLine\b/);
});

test('torsion wires meet their mechanical attachment surfaces without crossing the rod', () => {
  const frame = createTorsionFrame({ visual });
  const rotor = createTorsionRotor({
    params: {
      L: 1,
      masses: [{ id: 'm1', m: 0.1, r: 0.5, angle: 0 }],
    },
    visual,
    scale: 4.4,
    rotorY: 0.62,
  });
  const wire = createTorsionWire({
    startY: frame.clamp.position.y - frame.clamp.geometry.parameters.height / 2,
    endY: rotor.wireAttachmentY,
    baseRadius: 0.012,
  });

  const beamTop = frame.beam.position.y + frame.beam.geometry.parameters.height / 2;
  const plateBottom = frame.plate.position.y - frame.plate.geometry.parameters.height / 2;
  const cableHalfLength = frame.cable.geometry.parameters.height / 2;
  const cableBottom = frame.cable.position.y - cableHalfLength;
  const cableTop = frame.cable.position.y + cableHalfLength;
  const rodTop = rotor.group.position.y + rotor.rod.geometry.parameters.radiusTop;
  const anchorBottom = rotor.group.position.y + rotor.wireAnchor.position.y - rotor.wireAnchor.geometry.parameters.height / 2;
  const wirePath = wire.mesh.geometry.parameters.path;

  assert.ok(Math.abs(frame.cable.geometry.parameters.height - 2.33 / 6) < 1e-9,
    'raising the beam should not lengthen the upper cable');
  assert.ok(Math.abs(cableBottom - beamTop) < 1e-9, 'upper cable should touch the beam');
  assert.ok(Math.abs(cableTop - plateBottom) < 1e-9, 'upper cable should touch the plate');
  assert.ok(Math.abs(anchorBottom - rodTop) < 1e-9, 'wire anchor should sit on top of the rod');
  assert.ok(Math.abs(wirePath.v1.y - (frame.clamp.position.y - frame.clamp.geometry.parameters.height / 2)) < 1e-9,
    'torsion wire should start at the clamp bottom');
  assert.ok(Math.abs(wirePath.v2.y - rotor.wireAttachmentY) < 1e-9,
    'torsion wire should end at the top of the rod anchor');
  assert.ok(wirePath.v2.y > rodTop, 'torsion wire should not pass through the rod');

  wire.dispose();
});
