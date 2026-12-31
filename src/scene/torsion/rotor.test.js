import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import * as rotorModule from './rotor.js';
import { createTorsionRotor } from './rotor.js';

const leanFor = (params) => {
  assert.equal(typeof rotorModule.torsionMassImbalanceLean, 'function');
  return rotorModule.torsionMassImbalanceLean(params);
};

test('balanced torsion masses produce zero center offset and zero lean', () => {
  const result = leanFor({
    M: 0.3,
    L: 1,
    masses: [
      { m: 0.2, r: 0.5, angle: 0 },
      { m: 0.2, r: 0.5, angle: Math.PI },
    ],
  });

  assert.equal(result.centerOffset, 0);
  assert.equal(result.leanRadians, 0);
});

test('center offset and lean point toward the heavier rod side', () => {
  const rightHeavy = leanFor({
    M: 0,
    L: 1,
    masses: [
      { m: 0.4, r: 0.5, angle: 0 },
      { m: 0.2, r: 0.5, angle: Math.PI },
    ],
  });
  const leftHeavy = leanFor({
    M: 0,
    L: 1,
    masses: [
      { m: 0.2, r: 0.5, angle: 0 },
      { m: 0.4, r: 0.5, angle: Math.PI },
    ],
  });
  const nonFiniteAngleUsesPositiveSide = leanFor({
    M: 0,
    L: 1,
    masses: [{ m: 0.2, r: 0.5, angle: Number.POSITIVE_INFINITY }],
  });

  assert.ok(rightHeavy.centerOffset > 0);
  assert.ok(rightHeavy.leanRadians < 0, 'positive-x center of mass must lower the positive-x end');
  assert.ok(leftHeavy.centerOffset < 0);
  assert.ok(leftHeavy.leanRadians > 0, 'negative-x center of mass must lower the negative-x end');
  assert.ok(nonFiniteAngleUsesPositiveSide.centerOffset > 0);
});

test('single side mass reaches a vertical ninety-degree lean', () => {
  const oneSide = leanFor({
    M: 0,
    L: 1,
    masses: [{ m: 1, r: 0.5, angle: 0 }],
  });

  assert.equal(oneSide.leanRadians, -Math.PI / 2);
});

test('lean magnitude grows continuously toward ninety degrees', () => {
  const quarter = leanFor({ M: 0, L: 1, masses: [
    { m: 0.25, r: 0.5, angle: 0 },
    { m: 0.25, r: 0.25, angle: Math.PI },
  ] });
  const partial = leanFor({ M: 0, L: 1, masses: [
    { m: 0.5, r: 0.5, angle: 0 },
    { m: 0.25, r: 0.25, angle: Math.PI },
  ] });
  const oneSide = leanFor({ M: 0, L: 1, masses: [{ m: 1, r: 0.5, angle: 0 }] });

  assert.ok(Math.abs(partial.leanRadians) > 0);
  assert.ok(Math.abs(partial.leanRadians) < Math.abs(oneSide.leanRadians));
  assert.ok(Math.abs(partial.leanRadians) > Math.abs(quarter.leanRadians));
  assert.ok(Math.abs(oneSide.leanRadians) === Math.PI / 2);
});

test('no effective point masses and invalid values produce a finite zero lean', () => {
  for (const params of [
    { M: 0, L: 1, masses: [] },
    { M: 0, L: 1, masses: [{ m: 0, r: 0.5, angle: 0 }] },
    { M: 0, L: 1, masses: [{ m: -0.5, r: 0.5, angle: 0 }] },
    { M: Number.NaN, L: Number.POSITIVE_INFINITY, masses: [
      { m: Number.POSITIVE_INFINITY, r: 0.5, angle: 0 },
      { m: 1, r: Number.NaN, angle: 0 },
    ] },
  ]) {
    const result = leanFor(params);
    assert.ok(Number.isFinite(result.centerOffset));
    assert.ok(Number.isFinite(result.leanRadians));
    assert.equal(result.leanRadians, 0);
  }
});

test('very large finite masses keep the lean finite and within its cap', () => {
  const result = leanFor({
    M: 0,
    L: 1,
    masses: [
      { m: 1e308, r: 0.5, angle: 0 },
      { m: 1e308, r: 0.5, angle: 0 },
      { m: 1e308, r: 0.5, angle: 0 },
      { m: 1e308, r: 0.5, angle: 0 },
    ],
  });

  assert.ok(Number.isFinite(result.centerOffset));
  assert.ok(Number.isFinite(result.leanRadians));
  assert.ok(result.leanRadians < 0);
  assert.ok(Math.abs(result.leanRadians) <= Math.PI / 2);
});

test('rotor keeps vertical torsion rotation independent from mass-imbalance lean', () => {
  const params = {
    M: 0.2,
    L: 1,
    masses: [
      { id: 'm1', m: 0.2, r: 0.5, angle: 0 },
      { id: 'm2', m: 0.2, r: 0.5, angle: Math.PI },
    ],
  };
  const rotor = createTorsionRotor({ params, visual: {}, scale: 4.4, rotorY: 0.62 });

  rotor.update({ params, detail: false, theta: 0.35 });
  assert.ok(rotor.leanGroup instanceof THREE.Group);
  assert.equal(rotor.group.rotation.y, 0.35);
  assert.equal(rotor.leanGroup.rotation.z, 0);

  params.masses[0].m = 0.4;
  rotor.update({ params, detail: false, theta: -0.2 });
  assert.equal(rotor.group.rotation.y, -0.2);
  assert.ok(rotor.leanGroup.rotation.z < 0);
  const rightEnd = rotor.leanGroup.localToWorld(new THREE.Vector3(2.2, 0, 0));
  const assemblyCenter = rotor.leanGroup.localToWorld(new THREE.Vector3(0, 0, 0));
  assert.ok(rightEnd.y < assemblyCenter.y, 'the positive-x rod end should lower toward the center of mass');

  params.masses[0].m = 0.2;
  params.masses[1].m = 0.4;
  rotor.update({ params, detail: false, theta: 0.1 });
  assert.equal(rotor.group.rotation.y, 0.1);
  assert.ok(rotor.leanGroup.rotation.z > 0);

  params.masses[1].m = 0.2;
  rotor.update({ params, detail: false, theta: 0.2 });
  assert.equal(rotor.group.rotation.y, 0.2);
  assert.equal(rotor.leanGroup.rotation.z, 0);
});
