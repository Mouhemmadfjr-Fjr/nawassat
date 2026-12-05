import test from 'node:test';
import assert from 'node:assert/strict';
import {
  displacementAt,
  equilibriumPassTime,
  getOmega,
  phaseSolutions,
  timeSolutions,
  normalizePhase,
} from './displacement.js';

test('displacement uses amplitude, omega, phase and time', () => {
  const result = displacementAt({ amplitude: 0.1, omega: 2 * Math.PI, phase: 0, time: 0.5 });
  assert.ok(Math.abs(result.displacement - (-0.1)) < 1e-10);
  assert.ok(Math.abs(result.normalizedPhase - Math.PI) < 1e-10);
});

test('omega is derived from period and validated', () => {
  assert.ok(Math.abs(getOmega({ period: 2, omega: null }) - Math.PI) < 1e-12);
  assert.throws(() => getOmega({ period: 0, omega: null }), RangeError);
});

test('equilibrium crossing times follow the first four passages in the notes', () => {
  const omega = Math.PI;
  assert.deepEqual(
    [1, 2, 3, 4].map((passage) => equilibriumPassTime({ omega, passage })),
    [0.5, 1.5, 2.5, 3.5],
  );
  assert.throws(() => equilibriumPassTime({ omega, passage: 0 }), RangeError);
});

test('phase calculation preserves unknown and direction branches', () => {
  const unknown = phaseSolutions({ amplitude: 0.1, omega: 2, time: 0.25, displacement: 0.05, direction: 'unknown' });
  assert.equal(unknown.length, 2);
  assert.equal(phaseSolutions({ amplitude: 0.1, omega: 2, time: 0.25, displacement: 0.05, direction: 'positive' }).length, 1);
  assert.equal(phaseSolutions({ amplitude: 0.1, omega: 2, time: 0.25, displacement: 0.05, direction: 'negative' }).length, 1);
  assert.throws(() => phaseSolutions({ amplitude: 0.1, omega: 2, time: 0, displacement: 0.11 }), RangeError);
});

test('time solutions are non-negative and include positive and negative branches', () => {
  const solutions = timeSolutions({ amplitude: 0.1, omega: 2 * Math.PI, phase: 0, displacement: 0.05, branch: 'all', maximumPeriods: 1 });
  assert.ok(solutions.length >= 2);
  assert.ok(solutions.every((item) => item.time >= 0));
  assert.ok(solutions.some((item) => item.branch === 'باتجاه المطال الموجب'));
  assert.ok(solutions.some((item) => item.branch === 'باتجاه المطال السالب'));
});

test('time solutions do not duplicate coincident endpoint branches', () => {
  const solutions = timeSolutions({ amplitude: 0.1, omega: 2 * Math.PI, phase: 0, displacement: 0.1, branch: 'all', maximumPeriods: 1 });
  assert.deepEqual(solutions.map((item) => item.time), [0, 1]);
});

test('phase normalization stays within one turn', () => {
  assert.ok(normalizePhase(-Math.PI / 2) >= 0);
  assert.ok(normalizePhase(-Math.PI / 2) < 2 * Math.PI);
  assert.throws(() => timeSolutions({ amplitude: 0.1, omega: 2, phase: 0, displacement: 0.11 }), RangeError);
});
