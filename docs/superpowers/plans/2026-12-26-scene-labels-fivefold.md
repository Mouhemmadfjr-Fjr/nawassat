# Fivefold Scene Labels Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use `superpowers:executing-plans` to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Increase the displayed size of all shared Three.js scene labels, symbols, and measurements by exactly 5× while retaining crisp rendering and current contrast behavior.

**Architecture:** Keep the existing `createLabel(text, options) -> THREE.Sprite` interface. Increase the Sprite's world-space width and height by a shared factor of five, and double the canvas backing resolution and all internal drawing metrics proportionally so the aspect ratio and stroke proportions remain unchanged. Test the common helper because all four scenes use it.

**Tech Stack:** JavaScript ES modules, Three.js `Sprite`/`CanvasTexture`, Node.js built-in test runner (`node:test`), Vite.

## Global Constraints

- The `createLabel` options `color`, `size`, `vec`, `bar`, and `sub` remain unchanged.
- The visual Sprite scale is exactly 5× its current scale in both dimensions.
- Canvas backing dimensions are exactly 2× the current dimensions (`1280×360` from `640×180`), and internal text/line drawing dimensions scale proportionally.
- Keep the current label positions and contrast behavior; overlaps are an accepted consequence of the requested literal 5× increase.
- Do not modify individual scene files or unrelated pre-existing changes.

---

### Task 1: Scale the shared label renderer and lock it with tests

**Files:**
- Modify: `src/scene/common.test.js`
- Modify: `src/scene/common.js`

**Interfaces:**
- Consumes: Existing `createLabel(text, { color, size, vec, bar, sub })` helper.
- Produces: The same `THREE.Sprite` interface, with `scale.x = size * 3.55 * 5`, `scale.y = size * 5`, a `1280×360` canvas, and proportionally scaled text and strokes.

- [ ] **Step 1: Update the label test expectations first**

In `src/scene/common.test.js`, add stroke-width capture to the existing test double:

```js
const strokeWidths = [];
const drawingContext = {
  measureText: () => ({ width: 40 }),
  strokeText() {},
  fillText() { fillColors.push(this.fillStyle); },
  stroke() {
    lineColors.push(this.strokeStyle);
    strokeWidths.push(this.lineWidth);
  },
  beginPath() {},
  moveTo() {},
  lineTo() {},
};
```

Then update the label test expectations:

```js
assert.equal(canvas.width, 1280);
assert.equal(canvas.height, 360);
assert.equal(drawingContext.font, '900 160px Cairo, Arial');
assert.equal(drawingContext.lineWidth, 32);
assert.equal(fillColors[0], '#f8fafc');
assert.equal(label.scale.x, 0.48 * 3.55 * 5);
assert.equal(label.scale.y, 0.48 * 5);
```

Keep the checks that dark label fills and vector strokes are lightened for contrast. For the dark vector label, also assert `strokeWidths[0] === 16` and `strokeWidths[1] === 14` (the existing line widths `8` and `7`, each doubled).

- [ ] **Step 2: Run the focused test and verify the expected failure**

Run from the repository root:

```powershell
node --test src/scene/common.test.js
```

Expected: the label-rendering test fails because the current canvas, font, and Sprite scale are smaller than the new specified values; unrelated tests in the same file remain green.

- [ ] **Step 3: Implement the proportional 2× raster and 5× Sprite scale**

Replace `createLabel` in `src/scene/common.js` with this implementation, keeping `ensureLabelContrast` immediately above it unchanged:

```js
export function createLabel(text, {
  color = '#f8fafc',
  size = 0.48,
  vec = false,
  bar = false,
  sub = '',
} = {}) {
  const labelColor = ensureLabelContrast(color);
  const canvas = document.createElement('canvas');
  canvas.width = 1280;
  canvas.height = 360;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Unable to create a canvas context for a scene label.');
  context.font = '900 160px Cairo, Arial';
  context.textAlign = 'left';
  context.textBaseline = 'middle';
  const textWidth = context.measureText(text).width;
  const subWidth = sub ? (context.font = '900 104px Cairo, Arial', context.measureText(sub).width) : 0;
  const combinedWidth = textWidth + (sub ? subWidth + 10 : 0);
  const textStart = (canvas.width - combinedWidth) / 2;
  context.font = '900 160px Cairo, Arial';
  context.lineWidth = 32;
  context.strokeStyle = '#111827';
  context.fillStyle = labelColor;
  context.strokeText(text, textStart, 180);
  context.fillText(text, textStart, 180);
  if (sub) {
    const subX = textStart + textWidth + 10;
    context.font = '900 104px Cairo, Arial';
    context.strokeText(sub, subX, 230);
    context.fillText(sub, subX, 230);
  }
  if (vec || bar) {
    const lineStart = textStart + textWidth * 0.12;
    const lineEnd = textStart + textWidth * 0.9;
    const lineY = 80;
    context.beginPath();
    context.lineWidth = 16;
    context.strokeStyle = labelColor;
    context.moveTo(lineStart, lineY);
    context.lineTo(lineEnd, lineY);
    context.stroke();
    if (vec) {
      context.beginPath();
      context.lineWidth = 14;
      context.moveTo(lineEnd - 30, lineY - 24);
      context.lineTo(lineEnd, lineY);
      context.lineTo(lineEnd - 30, lineY + 24);
      context.stroke();
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    depthTest: false,
  }));
  sprite.scale.set(size * 3.55 * 5, size * 5, 1);
  sprite.renderOrder = 25;
  return sprite;
}
```

This doubles the existing canvas, font, outline, sub-label, and vector-drawing dimensions, while applying the 5× factor only to the Sprite's world-space dimensions. Preserve the helper, options, contrast behavior, texture color space, material flags, and render order.

- [ ] **Step 4: Run the focused test and verify it passes**

Run:

```powershell
node --test src/scene/common.test.js
```

Expected: all tests in `common.test.js` pass, including assertions for the 5× scale, 2× canvas resolution, and dark-color contrast.

- [ ] **Step 5: Run the complete test suite and production build**

Run:

```powershell
npm test
npm run build
```

Expected: `npm test` reports zero failures, and `npm run build` exits with code 0.

- [ ] **Step 6: Visually inspect the available scenes**

Open the app at `http://127.0.0.1:4173`, inspect the elastic and torsion scenes, and confirm the large labels are rendered and not clipped by the Canvas texture. Note that label overlap/occlusion is expected by the approved design; do not reposition them. The simple and compound scenes require unlock codes and are not to be unlocked as part of this task.

- [ ] **Step 7: Review and commit only the implementation files**

Check:

```powershell
git diff -- src/scene/common.js src/scene/common.test.js
git status --short
```

Stage and commit only these implementation files; do not include existing work or generated build output:

```powershell
git add -- src/scene/common.js src/scene/common.test.js
git commit --only -m "feat: enlarge scene labels fivefold" -- src/scene/common.js src/scene/common.test.js
```

Expected: the commit contains only the shared label implementation and its focused test.
