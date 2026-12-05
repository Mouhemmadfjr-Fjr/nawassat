import test from 'node:test';
import assert from 'node:assert/strict';
import {
  classifyTorsionPhaseChoices,
  torsionEquilibriumPassageTimes,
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
  const omega = Math.PI;
  const passages = torsionEquilibriumPassageTimes({ omega, phase: Math.PI, maximumPeriods: 2 });
  assert.deepEqual(passages.slice(0, 4).map(({ time }) => time), [0.5, 1.5, 2.5, 3.5]);
});

test('torsion passage calculation rejects invalid parameters', () => {
  assert.throws(
    () => torsionEquilibriumPassageTimes({ omega: 0, phase: 0 }),
    RangeError,
  );
});
