import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import {
  classifyTorsionPhaseChoices,
  torsionEquilibriumPassageTimes,
  torsionInertiaBreakdown,
} from './torsion-displacement.js';

test('torsion phase choices are separated into accepted and rejected values', () => {
  const negative = classifyTorsionPhaseChoices({
    candidates: [-Math.PI / 3, Math.PI / 3],
    direction: 'negative',
  });
  assert.equal(negative.accepted.length, 1);
  assert.ok(Math.abs(negative.accepted[0] - Math.PI / 3) < 1e-12);
  assert.equal(negative.rejected.length, 1);
  assert.ok(Math.abs(negative.rejected[0] + Math.PI / 3) < 1e-12);

  const positive = classifyTorsionPhaseChoices({
    candidates: [-Math.PI / 3, Math.PI / 3],
    direction: 'positive',
  });
  assert.equal(positive.accepted.length, 1);
  assert.ok(Math.abs(positive.accepted[0] + Math.PI / 3) < 1e-12);
  assert.equal(positive.rejected.length, 1);
  assert.ok(Math.abs(positive.rejected[0] - Math.PI / 3) < 1e-12);
});

test('torsion equilibrium passages solve cos(omega*t+phase)=0 in time order', () => {
  const omega = Math.PI;
  const passages = torsionEquilibriumPassageTimes({ omega, phase: 0, maximumPeriods: 2 }).slice(0, 4);
  assert.deepEqual(passages.map(({ time }) => time), [0.5, 1.5, 2.5, 3.5]);
  assert.deepEqual(passages.map(({ direction }) => direction), ['السالب', 'الموجب', 'السالب', 'الموجب']);
});

test('negative extreme initial phase shifts the first torsion passage', () => {
  const passages = torsionEquilibriumPassageTimes({ omega: Math.PI, phase: Math.PI, maximumPeriods: 2 });
  assert.deepEqual(passages.slice(0, 4).map(({ time }) => time), [0.5, 1.5, 2.5, 3.5]);
});

test('torsion passage calculation rejects invalid parameters', () => {
  assert.throws(() => torsionEquilibriumPassageTimes({ omega: 0, phase: 0 }), RangeError);
});

test('inertia breakdown calculates rod, disk, and ring body shapes with point masses', () => {
  const masses = [
    { id: 'm1', m: 0.2, r: 0.5, angle: 0 },
    { id: 'm2', m: 0.3, r: 0.25, angle: Math.PI },
  ];
  const rod = torsionInertiaBreakdown({ M: 0.6, L: 1, masses, shape: 'rod' });
  const disk = torsionInertiaBreakdown({ M: 0.6, L: 1, masses, shape: 'disk' });
  const ring = torsionInertiaBreakdown({ M: 0.6, L: 1, masses, shape: 'ring' });

  assert.ok(Math.abs(rod.bodyInertia - 0.05) < 1e-12);
  assert.ok(Math.abs(disk.bodyInertia - 0.075) < 1e-12);
  assert.ok(Math.abs(ring.bodyInertia - 0.15) < 1e-12);
  for (const result of [rod, disk, ring]) {
    assert.equal(result.pointInertias.length, 2);
    assert.ok(Math.abs(result.pointInertias[0].inertia - 0.05) < 1e-12);
    assert.ok(Math.abs(result.pointInertias[1].inertia - 0.01875) < 1e-12);
  }
  assert.ok(Math.abs(rod.totalInertia - 0.11875) < 1e-12);
  assert.ok(Math.abs(disk.totalInertia - 0.14375) < 1e-12);
  assert.ok(Math.abs(ring.totalInertia - 0.21875) < 1e-12);
});

test('inertia breakdown defaults to rod and treats length as disk or ring diameter', () => {
  const defaultsToRod = torsionInertiaBreakdown({ M: 0.6, L: 1 });
  const disk = torsionInertiaBreakdown({ M: 0.6, L: 2, shape: 'disk' });
  const ring = torsionInertiaBreakdown({ M: 0.6, L: 2, shape: 'ring' });
  assert.equal(defaultsToRod.shape, 'rod');
  assert.ok(Math.abs(disk.radius - 1) < 1e-12);
  assert.ok(Math.abs(disk.bodyInertia - 0.3) < 1e-12);
  assert.ok(Math.abs(ring.bodyInertia - 0.6) < 1e-12);
});

test('inertia breakdown ignores invalid point masses and normalizes radius', () => {
  const result = torsionInertiaBreakdown({
    M: 0,
    L: 1,
    masses: [
      { id: 'bad-m', m: -1, r: 0.5 },
      { id: 'bad-r', m: 0.2, r: Number.NaN },
      { id: 'm1', m: 0.4, r: 2 },
    ],
  });
  assert.equal(result.pointInertias.length, 1);
  assert.equal(result.pointInertias[0].r, 0.5);
  assert.equal(result.pointInertias[0].inertia, 0.1);
  assert.equal(result.totalInertia, 0.1);
});

test('inertia breakdown stays finite for infinite or missing values', () => {
  const result = torsionInertiaBreakdown({
    M: Number.NaN,
    L: Number.POSITIVE_INFINITY,
    masses: [{ id: 'm1', m: Number.POSITIVE_INFINITY, r: 0.5 }],
  });
  assert.equal(result.bodyInertia, 0);
  assert.equal(result.pointInertias.length, 0);
  assert.equal(result.totalInertia, 0);
});

test('spring tool excludes the torsion inertia tab', async () => {
  const torsionSource = await readFile(new URL('./torsion-displacement.js', import.meta.url), 'utf8');
  const springSource = await readFile(new URL('./displacement.js', import.meta.url), 'utf8');

  assert.match(torsionSource, /data-operation="inertia">حساب عزم العطالة</);
  assert.doesNotMatch(springSource, /حساب عزم العطالة|data-operation="inertia"/);
});

test('torsion tool declares the inertia tab fourth', async () => {
  const source = await readFile(new URL('./torsion-displacement.js', import.meta.url), 'utf8');
  const style = await readFile(new URL('./style.css', import.meta.url), 'utf8');
  assert.match(source, /data-operation="inertia"/);
  assert.match(source, /حساب عزم العطالة/);
  assert.match(style, /repeat\(4, minmax\(0, 1fr\)\)/);
  assert.match(style, /\.displacement-tabs\s*\{[^}]*background:[^}]*border-radius/);
  assert.match(style, /\.displacement-tabs button\[aria-selected="true"\][^{]*\{[^}]*background:[^}]*color:/);
  assert.match(style, /\.displacement-tabs button:focus-visible/);
  assert.match(style, /@media \(max-width: 480px\)[\s\S]*?\.displacement-tabs[\s\S]*?repeat\(2, minmax\(0, 1fr\)\)/);
});

test('inertia tab renders the selected shape formula and point-mass breakdown', async () => {
  const source = await readFile(new URL('./torsion-displacement.js', import.meta.url), 'utf8');
  assert.ok(source.includes("law: 'I_{\\\\Delta}=\\\\frac{ML^2}{12}'"));
  assert.ok(source.includes("law: 'I_{\\\\Delta}=\\\\frac{MR^2}{2}'"));
  assert.ok(source.includes("law: 'I_{\\\\Delta}=MR^2'"));
  assert.ok(source.includes('const massSymbol = `m_{${index + 1}}`;'));
  assert.match(source, /I_\{\\\\Delta\}=/);
  assert.ok(source.includes('class="inertia-total-equation"'));
  assert.ok(source.includes('class="inertia-shape-label">${shapeDetails.label}</span>'));
  assert.match(source, /data-katex="I_\{\\\\Delta\}=I_\{\\\\Delta\/\\\\mathrm\{/);
  assert.match(source, /العزم الكلي للجسم/);
  assert.match(source, /inertia-shape-label/);
  assert.doesNotMatch(source, /\\text\{الجسم\}/);
  assert.doesNotMatch(source, /I_\{\\\\Delta\/\\\\mathrm\{body\}\}/);
  assert.match(source, /inertia-parameters/);
  assert.match(source, /inertia-law/);
  assert.match(source, /inertia-substitution/);
  assert.match(source, /inertia-result-badge/);
});

test('inertia shape selector is Arabic, retained on refresh, and chart is tab-scoped', async () => {
  const source = await readFile(new URL('./torsion-displacement.js', import.meta.url), 'utf8');
  const style = await readFile(new URL('./style.css', import.meta.url), 'utf8');
  assert.match(source, /value="rod"/);
  assert.match(source, /value="disk"/);
  assert.match(source, /value="ring"/);
  assert.match(source, /ساق[\s\S]*?قرص[\s\S]*?حلقة/);
  assert.match(source, /let selectedBodyShape = 'rod'/);
  assert.match(source, /selectedBodyShape = event\.currentTarget\.value/);
  assert.match(source, /chartCard\.hidden = operation === 'inertia'/);
  assert.match(style, /displacement-calculator-active[\s\S]*?max-height: 420px[\s\S]*?overflow-x: hidden[\s\S]*?overflow-y: auto/);
  assert.doesNotMatch(source, /I_\{\\\\Delta\/\\\\mathrm\{body\}\}/);
});

test('refresh rebuilds the inertia panel from live torsion parameters', async () => {
  const source = await readFile(new URL('./torsion-displacement.js', import.meta.url), 'utf8');
  assert.match(source, /function refresh\(\)[\s\S]*?operation === 'inertia'[\s\S]*?renderInertiaPanel/);
  assert.doesNotMatch(source, /torsion\.params\.(?:M|L|masses)\s*=/);
  assert.match(source, /let selectedBodyShape = 'rod'/);
  assert.match(source, /shape: selectedBodyShape/);
  assert.match(source, /renderInertiaPanel\(\);[\s\S]*?return;/);
});
