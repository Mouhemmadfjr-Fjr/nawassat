import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('all pendulum parameter rows use unified gold cards and accessible range controls', async () => {
  const style = await readFile(new URL('./style.css', import.meta.url), 'utf8');

  assert.match(style, /#scene-symbol-list \.scene-symbol-row\s*\{[^}]*border:[^}]*border-radius:[^}]*background:/);
  assert.match(style, /#scene-symbol-list \.scene-symbol-reading-editable\s*\{[^}]*border:[^}]*background:/);
  assert.match(style, /#scene-symbol-list \.scene-symbol-editor output\s*\{[^}]*color:\s*var\(--parameter-glass-gold-light\)/);
  assert.match(style, /#scene-symbol-list \.scene-symbol-editor input\[type="range"\]\s*\{[^}]*accent-color:\s*var\(--parameter-glass-gold\)/);
  assert.match(style, /#scene-symbol-list \.scene-symbol-editor input\[type="range"\]:focus-visible\s*\{[^}]*outline:/);
  assert.match(style, /html\[data-appearance\] \.controls-panel \.control-group\[data-mode\] summary::before\s*\{[^}]*color:\s*var\(--parameter-glass-gold-light\)/);
  assert.match(style, /html\[data-appearance\] \.controls-panel \.control input\[type="range"\]\s*\{[^}]*accent-color:\s*var\(--parameter-glass-gold\)/);
  assert.match(style, /#scene-symbol-list \.scene-symbol-row\s*\{[^}]*backdrop-filter:\s*blur/);
  assert.match(style, /#scene-symbol-list \.scene-symbol-reading-editable\s*\{[^}]*backdrop-filter:\s*blur/);
  assert.match(style, /#scene-symbol-list \.scene-symbol-editor output\s*\{[^}]*border-radius:\s*999px/);
  assert.match(style, /html\[data-appearance\] \.controls-panel \.control-group\s*\{[^}]*backdrop-filter:\s*blur/);
  assert.match(style, /html\[data-appearance\] \.controls-panel \.control output\s*\{[^}]*border-radius:\s*999px[^}]*color:\s*var\(--parameter-glass-gold-light\)/);
  assert.match(style, /\.controls-panel\s*\{[^}]*--parameter-glass-gold:\s*#c9ad78[^}]*--parameter-glass-gold-light:\s*#f3dfb2/);
  assert.match(style, /\.controls-panel #scene-symbol-list \.displacement-tool\s*\{[^}]*border:[^}]*border-radius:[^}]*background:[^}]*backdrop-filter:/);
  assert.match(style, /#scene-symbol-list \.displacement-calculate,[^}]*border:[^}]*border-radius:[^}]*background:/);
  assert.match(style, /#scene-symbol-list \.displacement-solution,[^}]*border:[^}]*border-radius:[^}]*background:[^}]*backdrop-filter:/);
  assert.match(style, /\.displacement-detailed-solution \.displacement-result-steps div\s*\{[^}]*border:[^}]*border-radius:[^}]*background:[^}]*backdrop-filter:/);
  assert.match(style, /#scene-symbol-list \.scene-symbol-row\s*\{[^}]*padding:\s*8px[^}]*border:[^}]*border-radius:\s*11px[^}]*backdrop-filter:\s*blur/);
});
