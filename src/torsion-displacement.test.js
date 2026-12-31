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

test('inertia breakdown includes rod and every effective point mass', () => {
  const result = torsionInertiaBreakdown({
    M: 0.6,
    L: 1,
    masses: [
      { id: 'm1', m: 0.2, r: 0.5, angle: 0 },
      { id: 'm2', m: 0.3, r: 0.25, angle: Math.PI },
    ],
  });
  assert.ok(Math.abs(result.rodInertia - 0.05) < 1e-12);
  assert.equal(result.pointInertias.length, 2);
  assert.ok(Math.abs(result.pointInertias[0].inertia - 0.05) < 1e-12);
  assert.ok(Math.abs(result.pointInertias[1].inertia - 0.01875) < 1e-12);
  assert.ok(Math.abs(result.totalInertia - 0.11875) < 1e-12);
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
  assert.equal(result.rodInertia, 0);
  assert.equal(result.pointInertias.length, 0);
  assert.equal(result.totalInertia, 0);
});

test('torsion tool declares the inertia tab fourth', async () => {
  const source = await readFile(new URL('./torsion-displacement.js', import.meta.url), 'utf8');
  const style = await readFile(new URL('./style.css', import.meta.url), 'utf8');
  assert.match(source, /data-operation="inertia"/);
  assert.match(source, /حساب عزم العطالة/);
  assert.match(style, /repeat\(4, minmax\(0, 1fr\)\)/);
});

test('inertia tab renders the equation with I delta body notation', async () => {
  const source = await readFile(new URL('./torsion-displacement.js', import.meta.url), 'utf8');
  assert.match(source, /I_\{\\\\Delta\/\\\\mathrm\{body\}\}/);
  assert.match(source, /I_\{\\\\Delta\/\\\\mathrm\{rod\}\}/);
  assert.ok(source.includes('const massSymbol = `m_{${index + 1}}`;'));
  assert.ok(source.includes('const inertiaSymbol = `I_{\\\\Delta/${massSymbol}}`;'));
  assert.match(source, /I_\{\\\\Delta\/\\\\mathrm\{body\}\}/);
  assert.doesNotMatch(source, /I_\{\\\\Delta\/\\\\mathrm\{point\}\}/);
  assert.doesNotMatch(source, /\\\\mathrm\{point\}/);
  assert.match(source, /inertia-parameters/);
  assert.match(source, /inertia-law/);
  assert.match(source, /inertia-substitution/);
  assert.match(source, /inertia-result-badge/);
  assert.doesNotMatch(source, /I = ML²\/12/);
});

test('inertia tab reads live scene parameters on refresh', async () => {
  const source = await readFile(new URL('./torsion-displacement.js', import.meta.url), 'utf8');
  assert.match(source, /torsion\.params\.M/);
  assert.match(source, /torsion\.params\.L/);
  assert.match(source, /torsion\.params\.masses/);
  assert.match(source, /function refresh/);
  assert.match(source, /operation === 'inertia'/);
});

test('refresh rebuilds the inertia panel from live torsion parameters', async () => {
  const source = await readFile(new URL('./torsion-displacement.js', import.meta.url), 'utf8');
  assert.match(source, /function refresh\(\)[\s\S]*?operation === 'inertia'[\s\S]*?renderInertiaPanel/);
  assert.doesNotMatch(source, /torsion\.params\.(M|L|masses)[^\n]*=/);
});
