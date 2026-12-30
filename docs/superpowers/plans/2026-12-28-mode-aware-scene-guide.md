# Mode-Aware Scene Guide Implementation Plan

> **For agentic workers:** Use inline execution with TDD checkpoints. Do not delegate or create a worktree for this task.

**Goal:** Replace the scene-focus header action with an accessible scene-guide action, remove the in-scene guide trigger and focus-mode feature, and present accurate guidance for the active pendulum mode.

**Architecture:** Keep the existing guide panel and onboarding entry point. Add a local mode-keyed guide content definition in `src/ui.js`, render shared instructions plus the active mode's instructions from `setMode`, and preserve the current panel open/close behavior. Remove only focus-mode-specific DOM, event handling, and CSS; retain unrelated Escape behavior such as walk-mode and menu closure.

**Tech Stack:** Vite, vanilla JavaScript modules, HTML template strings, CSS, Node.js built-in test runner.

## Global Constraints

- Preserve all existing uncommitted user changes; do not reset, revert, or overwrite unrelated files.
- Keep scene simulation APIs and playback behavior unchanged.
- Document spring playback speeds as `0.25×`, `0.5×`, `1×`, and `2×`; torsion rotation speeds as `0.25×`, `0.5×`, and `1×`.
- Use Arabic user-facing guide copy and accessible Arabic button names.
- Do not claim test/build success without fresh command output.

## File Map

- `src/ui.js`: Replace the header focus action with the guide toggle; remove the floating guide toggle; add mode-specific guide content and rendering; remove focus-mode JavaScript; keep guide close, menu, walk, and fullscreen behavior.
- `src/style.css`: Remove only focus-mode rules and floating guide-toggle positioning/visual rules that become unused; keep guide-panel responsive styles and header action styles.
- `src/scene-guide.test.js`: Add Node tests for the guide trigger location, accessible panel wiring, content per mode, accurate documented controls, and focus-mode removal.
- `src/torsion-circle-toggle-position.test.js`: Update the old assertion that assumes the guide trigger remains inside the scene overlay.
- `docs/superpowers/specs/2026-12-28-mode-aware-scene-guide-design.md`: Approved design reference; no changes expected unless implementation reveals a mismatch.
- `docs/superpowers/contracts/2026-12-28-mode-aware-scene-guide-contracts.md`: Approved DOM/content/synchronization contract; no changes expected unless implementation reveals a mismatch.

### Task 1: Lock the scene-guide behavior with failing tests

**Files:** Create `src/scene-guide.test.js`; modify `src/torsion-circle-toggle-position.test.js` only to replace the stale placement expectation after confirming the new contract.

- [ ] **Step 1: Write focused contract tests first.** Assert the header toolbar contains `#scene-help-toggle` with the guide label, `aria-controls`, and initial `aria-expanded`; assert `.scene-visual` no longer contains a guide trigger; assert the five guide modes and expected actual control names/speeds are represented; assert `#scene-focus-toggle`, `.scene-focus`, and focus-only handlers are absent while walk-mode Escape remains.
- [ ] **Step 2: Run the focused test and confirm expected RED.** Run `node --test src/scene-guide.test.js src/torsion-circle-toggle-position.test.js`. Expected: the new requirements fail because the guide is currently in the scene overlay and mode-specific content/focus removal are not implemented. If failure is only a malformed assertion, fix the test and rerun before production changes.

### Task 2: Implement the mode-aware guide and remove focus mode

**Files:** Modify `src/ui.js` and `src/style.css`.

- [ ] **Step 1: Move the existing guide trigger into `.scene-header-actions` in place of `#scene-focus-toggle`.** Keep `#scene-help-panel`, `#scene-help-close`, and `#onboarding-open`; remove only the old trigger from `.scene-visual`.
- [ ] **Step 2: Add a local guide-data object in `src/ui.js`.** Include `shared` and mode keys `spring`, `torsion`, `simple`, `compound`, and `all`. Shared instructions must state camera drag, object drag where available, wheel/pinch zoom, `+`/`-`/`R`, `Space`, and existing header actions without mentioning unavailable WASD/walk activation. Mode entries must match actual mode-specific controls, editable parameters/case menus, and the visuals shown by each scene. Spring speeds must list all four existing values; torsion speeds must list all three existing values.
- [ ] **Step 3: Add one renderer and connect it to initial render and `setMode(mode)`.** Render shared text plus active-mode heading, controls, and visual legend into dedicated panel content nodes. `setMode` must refresh content while the panel is open or closed. Keep text escaped/static (no user-provided HTML).
- [ ] **Step 4: Preserve accessible open/close behavior.** The header guide button controls `#scene-help-panel`; update `aria-expanded` when opening/closing; close case menus when opening the guide; close the guide when a case menu opens; keep Escape closing the guide and returning focus to its header trigger; keep the onboarding entry point.
- [ ] **Step 5: Remove focus-mode behavior only.** Delete `#scene-focus-toggle` lookup, `setFocusMode`, its click handler, and the focus-only Escape branch. Keep `stopWalkMode` and its Escape path, menu Escape handling, guide Escape handling, and fullscreen state. Remove `.scene-focus` CSS blocks and responsive variants. Remove `.scene-help-toggle` overlay-specific CSS and obsolete phone placement rules; keep styles for `.scene-help-panel` and its responsive sheet.

### Task 3: Verify integration and responsive placement

**Files:** Test/verification only unless a focused fix is needed in the files above.

- [ ] **Step 1: Run focused guide/control tests.** Run `node --test src/scene-guide.test.js src/torsion-motion-controls.test.js src/torsion-circle-toggle-position.test.js`. Expected: all tests pass, including the revised mobile placement assertion.
- [ ] **Step 2: Run the complete test suite.** Run `npm test`. Expected: exit code 0 and zero failed tests.
- [ ] **Step 3: Run the production build.** Run `npm run build`. Expected: Vite build exits successfully.
- [ ] **Step 4: Review the final diff and verify only scoped changes.** Inspect `git diff -- src/ui.js src/style.css src/scene-guide.test.js src/torsion-circle-toggle-position.test.js` and confirm no unrelated edits were overwritten. If browser-based visual checking is available, check the header action and guide panel at desktop and mobile widths; otherwise state that visual browser verification was not performed.
- [ ] **Step 5: Report results in Arabic.** Name changed files and exact test/build outcomes; disclose any verification not completed.
