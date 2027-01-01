import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('mobile torsion inertia layout constrains grid children and the total equation', async () => {
  const style = await readFile(new URL('./style.css', import.meta.url), 'utf8');

  assert.match(style, /\.displacement-tool\s*\{[^}]*min-width:\s*0/);
  assert.match(style, /\.displacement-grid\s*\{[^}]*grid-template-columns:\s*minmax\(0, 1fr\)/);
  assert.match(style, /\.displacement-grid\s*>\s*\*\s*\{[^}]*min-width:\s*0/);
  assert.match(style, /\.inertia-total-equation\s*\{[^}]*min-width:\s*0[^}]*flex-wrap:\s*wrap/);
  assert.match(style, /\.inertia-total-equation\s*>?\s*\.katex-display\s*\{[^}]*font-size:\s*clamp\(/);
  assert.match(style, /\.inertia-total\s*\{[^}]*padding:[^}]*border:[^}]*border-radius:/);
  assert.match(style, /\.inertia-shape-label\s*\{[^}]*padding:[^}]*border-radius:[^}]*background:/);
  assert.match(style, /\.inertia-equation\s*\{[^}]*width:\s*fit-content[^}]*min-height:\s*0[^}]*padding:[^}]*background:/);
  assert.match(style, /\.inertia-equation\s*>\s*\.katex-display\s*\{[^}]*margin:[^}]*padding:/);
  assert.match(style, /\.inertia-law,[^}]*\.inertia-substitution\s*\{[^}]*backdrop-filter:\s*blur/);
  assert.match(style, /\.inertia-result-badge\s*\{[^}]*min-width:\s*0/);
  assert.match(style, /\.inertia-result-badge\s*\{[^}]*width:\s*fit-content/);
  assert.match(style, /\.inertia-result-badge\s*\{[^}]*min-height:\s*0/);
  assert.match(style, /\.inertia-result-badge\s*\{[^}]*padding:\s*2px 6px/);
  assert.match(style, /\.inertia-result-badge\s*\{[^}]*border-radius:\s*999px/);
  assert.match(style, /\.inertia-total\s*\{[^}]*border:[^}]*border-radius:[^}]*background:[^}]*backdrop-filter:\s*blur/);
  assert.match(style, /\.inertia-total-equation\s*\{[^}]*border:\s*0[^}]*background:\s*none/);
  assert.match(style, /\.inertia-total-equation\s*\{[^}]*border:\s*0[^}]*background:\s*none/);
});
