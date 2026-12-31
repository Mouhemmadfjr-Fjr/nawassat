# Torsion Mass-Imbalance Lean Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a capped visual lean to the torsion rod toward its center of mass while preserving vertical-axis torsion and all physics outputs.

**Architecture:** Add a pure helper in `src/scene/torsion/rotor.js` that computes the signed center offset and visual lean from the existing rod and point-mass parameters. Keep `rotor.rotation.y` as the torsion rotation and place the rod, masses, spindle, wire anchor, and selection ring under a nested local lean group whose `rotation.z` is updated independently. Do not change the scene API or physics model.

**Tech Stack:** JavaScript ES modules, Three.js r170, Node.js `node:test`, Vite.

## Global Constraints

- Visual lean is an educational display cue, not a physical simulation of wire flexibility.
- Maximum absolute visual lean is `12 * Math.PI / 180` radians.
- Balanced mass distribution produces exactly zero lean.
- Preserve the existing side rule: `angle >= Math.PI / 2` maps to the negative rod side; all other angles map to the positive rod side.
- Clamp valid rod length to `[0.5, 4]` and point-mass distance to `[0.02, safeLength / 2]` for the display calculation.
- Do not change `src/physics.js`, torsion formulas, scene public API, or add dependencies.
- Preserve the already-modified `src/scene/torsion.js` and `src/torsion-trig-circle.test.js`; those user changes are unrelated to this feature.

---

### Task 1: Specify the center-offset and lean calculation with unit tests

**Files:**
- Create: `src/scene/torsion/rotor.test.js`
- Modify: none

**Interfaces:**
- Consumes: `src/scene/torsion/rotor.js` module namespace.
- Produces: expected export `torsionMassImbalanceLean({ M, L, masses })`, returning `{ centerOffset, leanRadians }`.

- [x] **Step 1: Write the failing unit tests**

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import * as rotorModule from './rotor.js';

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

  assert.ok(rightHeavy.centerOffset > 0);
  assert.ok(rightHeavy.leanRadians < 0, 'positive-x center of mass must lower the positive-x end');
  assert.ok(leftHeavy.centerOffset < 0);
  assert.ok(leftHeavy.leanRadians > 0, 'negative-x center of mass must lower the negative-x end');
});

test('lean magnitude grows with imbalance and is capped at twelve degrees', () => {
  const small = leanFor({ M: 0, L: 1, masses: [{ m: 0.1, r: 0.1, angle: 0 }] });
  const large = leanFor({ M: 0, L: 1, masses: [{ m: 1, r: 0.5, angle: 0 }] });

  assert.ok(Math.abs(large.leanRadians) > Math.abs(small.leanRadians));
  assert.ok(Math.abs(large.leanRadians) <= 12 * Math.PI / 180);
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
  assert.ok(Math.abs(result.leanRadians) <= 12 * Math.PI / 180);
});

test('no effective point masses and invalid values produce a finite zero lean', () => {
  for (const params of [
    { M: 0, L: 1, masses: [] },
    { M: 0, L: 1, masses: [{ m: 0, r: 0.5, angle: 0 }] },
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
```

- [x] **Step 2: Run the focused test and verify the intended RED result**

Run: `node --test src/scene/torsion/rotor.test.js`
Expected: the five tests fail at the explicit assertion that `torsionMassImbalanceLean` is not yet a function; the test module itself loads successfully.

- **Commit note:** Do not create a commit automatically; keep changes in the working tree for user review.

### Task 2: Implement the pure, bounded lean calculation

**Files:**
- Modify: `src/scene/torsion/rotor.js`
- Test: `src/scene/torsion/rotor.test.js`

**Interfaces:**
- Consumes: test expectations from Task 1.
- Produces: `torsionMassImbalanceLean({ M, L, masses })` returning finite `{ centerOffset, leanRadians }`.

- [x] **Step 1: Add only the helper required by the failing tests**

Add this export after the imports in `rotor.js`. Scale each mass by the largest effective mass before accumulation so large finite values cannot overflow the center-of-mass calculation:

```js
export function torsionMassImbalanceLean({ M, L, masses }) {
  const safeLength = THREE.MathUtils.clamp(Number(L) || 1, 0.5, 4);
  const rodMass = Number(M);
  const effectiveRodMass = Number.isFinite(rodMass) && rodMass > 0 ? rodMass : 0;
  const pointMasses = [];
  let maximumMass = effectiveRodMass;

  if (Array.isArray(masses)) {
    for (const mass of masses) {
      const pointMass = Number(mass?.m);
      const radius = Number(mass?.r);
      if (!(Number.isFinite(pointMass) && pointMass > 0 && Number.isFinite(radius))) continue;

      const angle = Number(mass?.angle);
      const side = Number.isFinite(angle) && angle >= Math.PI / 2 ? -1 : 1;
      const distance = THREE.MathUtils.clamp(radius, 0.02, safeLength / 2);
      pointMasses.push({ pointMass, side, distance });
      maximumMass = Math.max(maximumMass, pointMass);
    }
  }

  let normalizedTotalMass = maximumMass > 0 ? effectiveRodMass / maximumMass : 0;
  let normalizedWeightedOffset = 0;
  if (maximumMass > 0) {
    for (const { pointMass, side, distance } of pointMasses) {
      const normalizedMass = pointMass / maximumMass;
      normalizedTotalMass += normalizedMass;
      normalizedWeightedOffset += normalizedMass * side * distance;
    }
  }
  const centerOffset = normalizedTotalMass > 0
    ? normalizedWeightedOffset / normalizedTotalMass
    : 0;
  const maxLeanRadians = 12 * Math.PI / 180;
  const leanMagnitude = maxLeanRadians * THREE.MathUtils.clamp(
    Math.abs(centerOffset) / (safeLength / 2),
    0,
    1,
  );
  const leanRadians = centerOffset === 0 ? 0 : -Math.sign(centerOffset) * leanMagnitude;

  return { centerOffset, leanRadians };
}
```

- [x] **Step 2: Run focused unit tests and verify GREEN**

Run: `node --test src/scene/torsion/rotor.test.js`
Expected: all five tests pass.

- **Commit note:** Keep the implementation and tests in the working tree; do not stage or commit unrelated user changes.

### Task 3: Compose the visual lean with torsion rotation

**Files:**
- Modify: `src/scene/torsion/rotor.js`
- Modify: `src/scene/torsion/rotor.test.js`
- Do not modify: `src/scene/torsion.js`

**Interfaces:**
- Consumes: `torsionMassImbalanceLean({ M, L, masses })` from Task 2.
- Produces: `createTorsionRotor(...).leanGroup`, a nested `THREE.Group` rotated about local Z; `createTorsionRotor(...).group.rotation.y` continues to represent torsion angle.

- [x] **Step 1: Add an integration test for independent yaw and lean**

Append this test to `src/scene/torsion/rotor.test.js`:

```js
import * as THREE from 'three';
import { createTorsionRotor } from './rotor.js';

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

  params.masses[0].m = 0.2;
  params.masses[1].m = 0.4;
  rotor.update({ params, detail: false, theta: 0.1 });
  assert.equal(rotor.group.rotation.y, 0.1);
  assert.ok(rotor.leanGroup.rotation.z > 0);
});
```

- [x] **Step 2: Run the focused test and verify RED**

Run: `node --test src/scene/torsion/rotor.test.js`
Expected: the earlier five tests pass and the integration test fails because the rotor has no `leanGroup` yet.

- [x] **Step 3: Create a nested lean group and parent the moving rotor parts to it**

In `createTorsionRotor`, create `const leanGroup = new THREE.Group()` after the rotor group, name it `torsion-leaning-assembly`, and add it to `rotor`. Parent `wireAnchor`, `rod`, `spindle`, `massSelectionRing`, and each mass mesh to `leanGroup` instead of `rotor`. Keep `rotor.rotation.y = theta` in `update`, set `leanGroup.rotation.z` from the helper on every update, and return `leanGroup` from the unit. Do not reparent the trigonometric circle marker or angle annotations that are managed by `src/scene/torsion.js`.

The `update` method must calculate the display state before moving meshes:

```js
const { centerOffset, leanRadians } = torsionMassImbalanceLean(nextParams);
rotor.rotation.y = theta;
leanGroup.rotation.z = leanRadians;
```

Include the two computed display values in the existing update result without removing its current fields:

```js
return {
  span,
  maxRadius: Math.max(0, ...nextParams.masses
    .filter((mass) => mass.m > 0)
    .map((mass) => mass.r * scale)),
  centerOffset,
  leanRadians,
};
```

- [x] **Step 4: Run focused rotor tests and verify GREEN**

Run: `node --test src/scene/torsion/rotor.test.js`
Expected: all six tests pass; the integration test confirms `rotation.y` follows theta and the signed local-Z lean follows the heavier side independently.

- [x] **Step 5: Run the existing torsion scene tests**

Run: `node --test src/scene/torsion/frame.test.js src/torsion-trig-circle.test.js`
Expected: all listed torsion tests pass, including the existing user changes in `src/scene/torsion.js` and `src/torsion-trig-circle.test.js`.

### Task 4: Full regression and build verification

**Files:**
- Verify only: `src/physics.js`, `src/scene/torsion.js`, `src/scene/torsion/rotor.js`, `src/scene/torsion/rotor.test.js`

- [x] **Step 1: Run the full test suite**

Run: `npm test`
Expected: process exits with code 0 and no failing tests.

- [x] **Step 2: Run the production build**

Run: `npm run build`
Expected: Vite completes and exits with code 0.

- [x] **Step 3: Review the final diff and confirm scope**

Run: `git diff --check`
Run: `git status --short`
Run: `git diff -- src/physics.js`
Expected: no whitespace errors; `src/physics.js` has no feature changes; the pre-existing user edits remain present and are not reverted or overwritten.

- **Commit note:** Leave all workspace changes uncommitted for the user to review and choose how to integrate.
