import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('scene header and panel use the exact hero background', async () => {
  const css = await readFile(new URL('./style.css', import.meta.url), 'utf8');
  assert.match(css, /\.scene-panel,\s*\n\.scene-header\s*\{[^}]*linear-gradient\(115deg, rgba\(16, 29, 48, \.98\), rgba\(14, 30, 48, \.93\) 60%, rgba\(23, 38, 63, \.96\)\)[^}]*\}/);
});
