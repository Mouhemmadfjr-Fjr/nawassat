# Torsion Trigonometric Circle Implementation Plan

> **For agentic workers:** Use this plan task-by-task. Implement test-first and keep the user's existing working-tree changes intact.

**Goal:** Add an optional horizontal trigonometric circle to the torsion scene whose diameter follows the rod length, toggled by an accessible button at the scene's upper right; the circle and `θₘₐₓ`, `θ`, and `α` labels start hidden and appear only with the circle.

**Architecture:** The torsion scene owns a reusable `THREE.LineLoop` built from unit-circle vertices and scales it to half the current rod span. UI state owns a default-false toggle and `main.js` passes it through the existing animation flags. A scene overlay button appears only in torsion mode and keeps its accessible pressed state synchronized.

**Tech Stack:** JavaScript ES modules, Three.js, CSS, Node.js built-in test runner (`node:test`).

## Global Constraints

- Do not alter existing uncommitted user changes outside the requested feature.
- The circle's diameter must equal the full visible rod length; it lies in the rod's horizontal rotation plane and is centered on the torsion axis.
- The circle, four quadrants, 16 radian angle labels, and `θₘₐₓ`, `θ`, `α` labels are initially hidden and are controlled together.
- The default shared label size and unrelated force/torque visibility behavior remain unchanged.
- Use semantic button markup and synchronize `aria-pressed`, title, and accessible label.

---

### Task 1: Test-first circle geometry

**Files:**
- Create: `src/torsion-trig-circle.test.js`
- Modify: `src/scene/torsion.js`

**Interfaces:**
- Produces: `createTorsionTrigCircle({ diameter = 0, color })` → `{ line, setDiameter(diameter) }`.
- `line` is a `THREE.LineLoop` with unit-circle vertices in the XZ plane; `setDiameter` sets its X/Z scale to `diameter / 2`.

- [ ] Write tests importing `createTorsionTrigCircle` from `./scene/torsion.js` and assert: returned line is `THREE.LineLoop`, geometry vertices lie on the unit circle in XZ, diameter 4.4 produces x/z scales 2.2, updating to diameter 2 changes scales to 1, and zero diameter gives zero scales.
- [ ] Run `node --test src/torsion-trig-circle.test.js`; expected RED: the named helper export is missing.
- [ ] Implement the helper with one static `BufferGeometry`, `LineBasicMaterial`, and scale-only updates; clamp invalid/negative diameters to zero.
- [ ] Re-run the focused test; expected GREEN for all geometry assertions.

### Task 2: Integrate circle and conditional labels into the torsion scene

**Files:**
- Modify: `src/scene/torsion.js`
- Modify: `src/torsion-trig-circle.test.js`

**Interfaces:**
- Consumes: `flags.showTorsionCircle` from `main.js`.
- Updates: circle diameter to current `span` on every torsion update.
- Visibility: circle, `thetaMaxLabel`, `thetaLabel`, and `alphaLabel` are all hidden unless `detail && flags.showTorsionCircle`; existing force visibility may continue to further hide `alphaLabel`.

- [ ] Add a source-level integration test that confirms these four objects are controlled by `showTorsionCircle`, labels no longer become visible from `detail` alone, and the circle diameter is updated from `span`.
- [ ] Run the focused test; expected RED because the scene has not yet consumed `showTorsionCircle` or created a circle.
- [ ] Create the circle once in the torsion scene, position it at the rotor's center height, parent it to the scene group, update its diameter from `span`, and use the passed flag to control the circle and three labels.
- [ ] Re-run focused tests; expected GREEN.

### Task 3: Add accessible mode-specific scene toggle

**Files:**
- Modify: `src/ui.js`
- Modify: `src/style.css`
- Modify: `src/main.js`
- Modify: `src/torsion-trig-circle.test.js`

**Interfaces:**
- UI state: `state.showTorsionCircle`, initial value `false`.
- Button: `#toggle-torsion-circle`, inside `.scene-visual`, visible only for `activeMode === 'torsion'`; an overlay anchored at the upper-right corner.
- Integration flag: `animationFlags.showTorsionCircle = Boolean(ui.state.showTorsionCircle)`.

- [ ] Add source-level tests for default-hidden state, mode-gated button, click state/ARIA updates, and main-loop flag propagation; run focused test and confirm RED.
- [ ] Add the button with a visible Arabic caption and pressed state; click toggles it, updates title/aria-label/aria-pressed and `.is-off`, and requests a redraw via existing document click handling.
- [ ] Toggle button `hidden` in `setMode`; set initial title and `aria-pressed=false`.
- [ ] Add responsive upper-right overlay styles using the existing scene overlay button tokens and ensure it does not overlap the help button on mobile (place it below the help control when needed).
- [ ] Propagate the state through `animationFlags` in `main.js`.
- [ ] Run focused tests, then `npm test` and `npm run build`. Record any baseline failure separately; do not repair unrelated user changes as part of this feature.
