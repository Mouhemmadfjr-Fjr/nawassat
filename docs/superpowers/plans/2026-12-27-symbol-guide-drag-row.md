# Symbol Guide Drag Row Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [x]`) syntax for tracking.

**Goal:** Keep the original drag handle styling for the symbol guide and the spring QA group handles, so blocks keep their natural layout and can be reordered by pressing the drag handle and dragging.

**Architecture:** Keep the existing DOM and drag behavior (HTML5 drag with `draggable` handles). No scoped CSS overrides turn drag handles into full-width, borderless rows.

**Tech Stack:** CSS, Node.js built-in test runner.

## Global Constraints

- Limit visual changes to none for drag handles; preserve the original styles.
- Preserve existing drag behavior, accessible labels, and focus indicators.
- Do not alter the unrelated in-progress changes in `src/ui.js` or other files.

---

### Task 1: Restore the original drag handle CSS contract

**Files:**
- Read: `src/style.css`

**Interfaces:**
- Test input: source text from `src/style.css`.
- Expected contract: no scoped full-width/borderless rule for `#below-stage-blocks > .reorderable-block[data-order-id="scene-key"] > .drag-handle` or `section.spring-qa-group > div.spring-qa-group-row > button.drag-handle.group-drag-handle`; the base rules remain (`.reorderable-block > .drag-handle` absolute at `top: 10px; inset-inline-start: 10px`, `.drag-handle` 44×44 with `cursor: grab`).

- [x] **Step 1: Verify no scoped full-width/borderless rule exists** for the symbol guide handle and the spring QA group handles.

- [x] **Step 2: Verify the original drag handle rules remain** in `src/style.css`.

### Task 2: Verify the drag-to-reorder interaction

**Files:**
- Live page (browser) and `src/ui.js` reorderable container logic.

- [x] **Step 1: Simulate a drag**: dispatch `dragstart` on a handle, `dragover` on another block, then `drop`; confirm the dragged block moves after/before the target block according to the pointer position.

- [x] **Step 2: Restore the original order** after the simulation.

### Task 3: Run full tests and build

**Files:**
- Project test runner and Vite build.

- [x] **Step 1: Run `npm test`** — expect 129/129 pass.
- [x] **Step 2: Run `npm run build`** — expect exit code 0.
