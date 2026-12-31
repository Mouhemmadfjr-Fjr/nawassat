# Torsion Moment-of-Inertia Tab Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a live «حساب عزم العطالة» tab to the torsion displacement tool.

**Architecture:** Keep the existing torsion displacement tool as the owner of tab state. Add a pure inertia breakdown export for testable calculations, then add an inertial panel renderer that reads `torsion.params` from the existing refresh cycle. No physics formula or scene API changes.

**Tech Stack:** Vanilla JavaScript, HTML DOM, CSS, Chart-free tab panel, Node.js `node:test`, Vite.

## Global Constraints

- The tab is part of `torsion-displacement-tool` and appears only in torsion mode.
- The visible label is `حساب عزم العطالة`.
- The tab operation key is `inertia`.
- It displays rod inertia, point-mass inertias, and total inertia only.
- It updates from `M`, `L`, `m`, and `r` on the existing `refresh()` path.
- It contains no new editing controls.
- It must not change `src/physics.js`, torsion equations, `I`, `omega0`, `T0`, or energy calculations.
- Balanced point-mass behavior and the existing 90-degree visual lean remain unchanged.

---

### Task 1: Specify the inertia breakdown and tab contract

**Files:**
- Create: `src/torsion-displacement.test.js`
- Modify: `src/torsion-displacement.js`

**Interfaces:**
- Consumes: `torsion.params.M`, `torsion.params.L`, and `torsion.params.masses`.
- Produces: `torsionInertiaBreakdown({ M, L, masses })` returning rod, point-mass, and total inertia values.

- [ ] **Step 1: Write failing calculation tests**

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { torsionInertiaBreakdown } from './torsion-displacement.js';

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
```

- [ ] **Step 2: Run test to verify RED**

Run: `node --test src/torsion-displacement.test.js`
Expected: FAIL because `torsionInertiaBreakdown` is not yet exported.

- [ ] **Step 3: Implement the pure breakdown**

Export `torsionInertiaBreakdown` from `src/torsion-displacement.js`. Apply the contract rules: positive finite rod mass and safe length, positive finite point mass, finite radius clamped to `[0.02, safeLength / 2]`, and sum total inertia.

- [ ] **Step 4: Run test to verify GREEN**

Run: `node --test src/torsion-displacement.test.js`
Expected: calculation tests pass.

### Task 2: Add the fourth tab and live panel

**Files:**
- Modify: `src/torsion-displacement.js`
- Modify: `src/style.css`
- Test: `src/torsion-displacement.test.js`

**Interfaces:**
- Consumes: the existing `operation`, `tabs`, `inputs`, `solution`, and `torsion.refresh()` data flow.
- Produces: a `data-operation="inertia"` tab and live panel markup.

- [ ] **Step 1: Add failing DOM-contract tests**

```js
import { readFile } from 'node:fs/promises';

 test('torsion tool declares the inertia tab fourth', async () => {
  const source = await readFile(new URL('./torsion-displacement.js', import.meta.url), 'utf8');
  assert.match(source, /data-operation="inertia"/);
  assert.match(source, /حساب عزم العطالة/);
  assert.match(source, /repeat\(4, minmax\(0, 1fr\)\)/);
});

test('inertia tab reads live scene parameters on refresh', async () => {
  const source = await readFile(new URL('./torsion-displacement.js', import.meta.url), 'utf8');
  assert.match(source, /torsion\.params\.M/);
  assert.match(source, /torsion\.params\.L/);
  assert.match(source, /torsion\.params\.masses/);
  assert.match(source, /function refresh/);
  assert.match(source, /operation === 'inertia'/);
});
```

- [ ] **Step 2: Run test to verify RED**

Run: `node --test src/torsion-displacement.test.js`
Expected: FAIL on missing fourth tab and live inertia panel markers.

- [ ] **Step 3: Implement tab state and panel markup**

Add the fourth button to `root.innerHTML`, update tab grid to four columns when a CSS class is used by the torsion tool, set `operation` on the existing tab listener, and add an `renderInertiaPanel()` branch in `renderInputs()` or an equivalent existing render flow. Display rod inertia, each active point mass, and total inertia. Keep existing `displacement`, `phase`, and `time` operations unchanged.

- [ ] **Step 4: Run test to verify GREEN**

Run: `node --test src/torsion-displacement.test.js`
Expected: calculation and DOM-contract tests pass.

### Task 3: Integrate live refresh and verify scene isolation

**Files:**
- Modify: `src/torsion-displacement.js`
- Modify: `src/ui.js`
- Test: `src/torsion-displacement.test.js`

**Interfaces:**
- Consumes: existing `sceneSymbolList._torsionTool.refresh()` calls.
- Produces: live inertia values after scene parameter changes.

- [ ] **Step 1: Add failing source integration test**

```js
 test('refresh rebuilds the inertia panel from live torsion parameters', async () => {
  const source = await readFile(new URL('./torsion-displacement.js', import.meta.url), 'utf8');
  assert.match(source, /function refresh\(\)[\s\S]*?operation === 'inertia'[\s\S]*?renderInertiaPanel/);
  assert.doesNotMatch(source, /torsion\.params\.[MmLr].*=|torsion\.stats\(\)/);
});
```

- [ ] **Step 2: Run test to verify RED**

Run: `node --test src/torsion-displacement.test.js`
Expected: FAIL until the live refresh branch exists.

- [ ] **Step 3: Integrate live refresh**

Inside the existing `refresh()` function, call `renderInertiaPanel()` when `operation === 'inertia'`. If no existing refresh function is suitable, preserve the public `refresh()` contract and call it from the existing UI refresh path. Do not assign scene parameters or invoke a physics mutation.

- [ ] **Step 4: Run full targeted verification**

Run: `node --test src/torsion-displacement.test.js src/torsion-motion-controls.test.js src/torsion-trig-circle.test.js`
Expected: all targeted torsion UI and rotor tests pass.

### Task 4: Full verification and scope review

**Files:**
- Modify: `src/torsion-displacement.js`, `src/style.css`, `src/torsion-displacement.test.js`
- Verify: `src/physics.js`, `src/scene/torsion.js`, `src/scene/torsion/rotor.js`

- [ ] **Step 1: Run full test suite**

Run: `npm test`
Expected: exit 0, no failures.

- [ ] **Step 2: Run production build**

Run: `npm run build`
Expected: Vite build succeeds.

- [ ] **Step 3: Review diff scope**

Run: `git diff --check`
Run: `git diff --stat`
Run: `git diff -- src/physics.js`
Expected: no whitespace errors, no physics changes, only UI and test files plus styles change.

- [ ] **Step 4: Leave changes uncommitted for review**

No automatic commit is included in this plan. Review and integrate the implementation when ready.
