import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('torsion circle toggle stays in the upper-right corner on narrow screens', async () => {
  const cssSource = await readFile(new URL('./style.css', import.meta.url), 'utf8');
  const compactToggleRule = cssSource.match(/@media \(max-width: 820px\) \{\s*\.torsion-controls-stack \{([^}]+)\}/);

  assert.ok(compactToggleRule, 'compact-screen toggle rule exists');
  assert.match(compactToggleRule[1], /top:\s*14px/);
  assert.match(compactToggleRule[1], /right:\s*10px/);
  assert.doesNotMatch(cssSource, /\.scene-help-toggle\s*\{/, 'the guide trigger is no longer a scene overlay control');
});
