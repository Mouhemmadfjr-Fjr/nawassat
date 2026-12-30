import test from 'node:test';
import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createTorsionFrame } from './frame.js';
import { createTorsionWire } from './wire.js';
import { createTorsionRotor } from './rotor.js';
import { createTorsionPendulum } from '../torsion.js';
import { torsionMassDragTarget, torsionMassSliderTarget } from './mass-drag.js';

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

test('torsion weight and tension arrows keep a fixed 0.7-unit length as mass and time change', () => {
  const originalDocument = globalThis.document;
  const context = {
    clearRect() {}, measureText() { return { width: 100 }; }, strokeText() {}, fillText() {},
    beginPath() {}, moveTo() {}, lineTo() {}, stroke() {},
  };
  globalThis.document = {
    createElement() {
      return { getContext: () => context };
    },
  };

  try {
    const pendulum = createTorsionPendulum();
    const arrows = [
      pendulum.group.userData.arrows.w,
      pendulum.group.userData.arrows.T,
      ...pendulum.group.userData.arrows.F,
    ];

    for (const [mass, time] of [[0.01, 0], [8, 1.75]]) {
      pendulum.params.masses.forEach((item, index) => {
        item.m = index === 0 ? mass : 0;
      });
      pendulum.setTime(time);
      pendulum.update(0, { play: false, detail: true, showForces: true });

      for (const arrow of arrows) {
        assert.equal(arrow.userData.shaftLength + arrow.userData.headLength, 0.7);
      }
    }
  } finally {
    if (originalDocument === undefined) delete globalThis.document;
    else globalThis.document = originalDocument;
  }
});

test('torsion rod remains visible and uses a safe finite length', async () => {
  const rotorSource = await readFile(new URL('./rotor.js', import.meta.url), 'utf8');
  const sceneSource = await readFile(new URL('../torsion.js', import.meta.url), 'utf8');

  assert.match(rotorSource, /rod\.visible = true/);
  assert.match(rotorSource, /THREE\.MathUtils\.clamp\(Number\(nextParams\.L\) \|\| 1, 0\.5, 4\)/);
  assert.match(sceneSource, /THREE\.MathUtils\.clamp\(Number\(params\.L\) \|\| 1, 0\.5, 4\)/);
});

test('torsion rod length stays between half metre and four metres', async () => {
  const mainSource = await readFile(new URL('../../main.js', import.meta.url), 'utf8');

  assert.match(mainSource, /min="0\.5"[^>]*max="4"[^>]*value="1"/);
  assert.match(mainSource, /THREE\.MathUtils\.clamp\(length, 0\.5, 4\)/);
  assert.match(mainSource, /min="0\.5"[^>]*max="4"/);
  assert.match(mainSource, /data-editor-reset-length/);
  assert.match(mainSource, /pendulum\.params\.L = 1/);
});

test('torsion numeric fields are Latin text inputs and normalize digit scripts', async () => {

  const mainSource = await readFile(new URL('../../main.js', import.meta.url), 'utf8');

  assert.match(mainSource, /function latinNumericInputValue/);
  assert.match(mainSource, /\[٠-٩\]/);
  assert.match(mainSource, /\[۰-۹\]/);
  assert.match(mainSource, /function editorNumber/);
  assert.match(mainSource, /type="text" inputmode="decimal" lang="en-US" dir="ltr"/);
  assert.match(mainSource, /beforeinput/);
  assert.match(mainSource, /clipboardData/);
});

test('torsion editor fields keep typed values while focused and clamp on blur', async () => {
  const mainSource = await readFile(new URL('../../main.js', import.meta.url), 'utf8');

  assert.match(mainSource, /function syncTorsionMassEditor\(force = false\)/);
  assert.match(mainSource, /document\.activeElement !== input/);
  assert.match(mainSource, /syncTorsionMassEditor\(true\)/);
  assert.match(mainSource, /torsionWeightInput\.addEventListener\('blur'/);
  assert.match(mainSource, /torsionLengthInput\.addEventListener\('blur'/);
  assert.match(mainSource, /torsionRodMassInput\.addEventListener\('blur'/);
  assert.doesNotMatch(mainSource, /torsionWeightInput\.value = normalizedWeight/);
  assert.doesNotMatch(mainSource, /torsionLengthInput\.value = normalizedLength/);
});

test('torsion masses can be dragged to either end of a rod up to four metres', async () => {
  const [mainSource, uiSource] = await Promise.all([
    readFile(new URL('../../main.js', import.meta.url), 'utf8'),
    readFile(new URL('../../ui.js', import.meta.url), 'utf8'),
  ]);

  assert.match(mainSource, /const maximumRadius = pendulum\.params\.L \/ 2;/);
  assert.match(mainSource, /clampTorsionMassesToRod\(pendulum\)/);
  assert.doesNotMatch(mainSource, /Math\.min\(0\.5, pendulum\.params\.L \/ 2\)/);
  assert.doesNotMatch(uiSource, /Math\.min\(0\.5, pendulums\.torsion\.params\.L \/ 2\)/);
  assert.doesNotMatch(uiSource, /Math\.min\(0\.5, pendulum\.params\.L \/ 2\)/);
  assert.match(uiSource, /key: 'L', label: 'طول الساق \(L\)', unit: 'm', min: 0\.5, max: 4/);
});

test('torsion numeric fields use Latin numeric keyboards and spin buttons stay hidden', async () => {
  const mainSource = await readFile(new URL('../../main.js', import.meta.url), 'utf8');
  const styleSource = await readFile(new URL('../../style.css', import.meta.url), 'utf8');
  const sceneSource = await readFile(new URL('../torsion.js', import.meta.url), 'utf8');

  assert.match(mainSource, /data-editor-weight[^>]*type="text"[^>]*inputmode="decimal"[^>]*lang="en-US"[^>]*dir="ltr"/);
  assert.match(mainSource, /data-editor-length[^>]*type="text"[^>]*inputmode="decimal"[^>]*lang="en-US"[^>]*dir="ltr"/);
  assert.match(mainSource, /data-editor-rod-mass[^>]*type="text"[^>]*inputmode="decimal"[^>]*lang="en-US"[^>]*dir="ltr"/);
  assert.match(mainSource, /\.toFixed\(3\).*replace/);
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

test('torsion radius slider maps center to zero and ends to opposite sides', () => {
  assert.deepEqual(torsionMassSliderTarget(0, 1), { r: 0, angle: 0, x: 0 });
  assert.deepEqual(torsionMassSliderTarget(-0.5, 1), { r: 0.5, angle: Math.PI, x: -0.5 });
  assert.deepEqual(torsionMassSliderTarget(0.5, 1), { r: 0.5, angle: 0, x: 0.5 });
  assert.deepEqual(torsionMassSliderTarget(-0.25, 2), { r: 0.25, angle: Math.PI, x: -0.25 });
});

test('torsion mass drag follows the rotated rod and crosses back to either side', () => {
  const scale = 4.4;
  const maxRadius = 1;

  for (const theta of [0, 0.45, -0.5, 1.2, -1.2, Math.PI / 2, Math.PI]) {
    const cos = Math.cos(theta);
    const sin = Math.sin(theta);
    const rightEnd = torsionMassDragTarget({
      dx: 2.2 * cos, dz: -2.2 * sin, theta, scale, maxRadius,
    });
    assert.equal(rightEnd.angle, 0);
    assert.ok(Math.abs(rightEnd.r - 0.5) < 1e-9);
    assert.ok(Math.abs(rightEnd.x - 0.5) < 1e-9);

    const leftEnd = torsionMassDragTarget({
      dx: -2.2 * cos, dz: 2.2 * sin, theta, scale, maxRadius,
    });
    assert.equal(leftEnd.angle, Math.PI);
    assert.ok(Math.abs(leftEnd.r - 0.5) < 1e-9);
    assert.ok(Math.abs(leftEnd.x + 0.5) < 1e-9);

    const fullLength = torsionMassDragTarget({
      dx: 6 * cos, dz: -6 * sin, theta, scale, maxRadius,
    });
    assert.equal(fullLength.angle, 0);
    assert.equal(fullLength.r, 1);
  }

  // With the rod rotated far away from the camera, dragging along the visible
  // rod direction must still carry the mass to the opposite end and back.
  const theta = 1.2;
  const cos = Math.cos(theta);
  const sin = Math.sin(theta);
  for (let round = 0; round < 3; round += 1) {
    const toLeft = torsionMassDragTarget({
      dx: -2 * cos, dz: 2 * sin, theta, scale, maxRadius: 0.5,
    });
    assert.equal(toLeft.angle, Math.PI);
    const toRight = torsionMassDragTarget({
      dx: 2 * cos, dz: -2 * sin, theta, scale, maxRadius: 0.5,
    });
    assert.equal(toRight.angle, 0);
  }
});

test('torsion mass drag uses the rod local frame and renders while dragging', async () => {
  const mainSource = await readFile(new URL('../../main.js', import.meta.url), 'utf8');

  assert.match(mainSource, /import \{ torsionMassDragTarget, torsionMassSliderTarget \} from '\.\/scene\/torsion\/mass-drag\.js'/);
  assert.match(mainSource, /dz: dragWorldPoint\.z - pivotWorld\.z/);
  assert.match(mainSource, /theta: drag\.startAngle/);
  assert.match(mainSource, /pendulum\.setInitialAngle\(drag\.startAngle\);\s*\}\s*\}\s*ui\.syncControls\(\);\s*syncTorsionMassEditor\(\);\s*requestSceneRender\(\);/);
  assert.doesNotMatch(mainSource, /const radialX = dragWorldPoint\.x - pivotWorld\.x/);
});

test('torsion mass editor uses numeric weight and continuous radius through L/2', async () => {
  const mainSource = await readFile(new URL('../../main.js', import.meta.url), 'utf8');
  const styleSource = await readFile(new URL('../../style.css', import.meta.url), 'utf8');

  assert.match(mainSource, /data-editor-weight/);
  assert.match(mainSource, /type="text"/);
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
