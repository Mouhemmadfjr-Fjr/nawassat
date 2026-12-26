import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('torsion circle toggle stays in the upper-right corner on narrow screens', async () => {
  const cssSource = await readFile(new URL('./style.css', import.meta.url), 'utf8');
  const compactToggleRule = cssSource.match(/@media \(max-width: 820px\) \{\s*\.torsion-circle-toggle \{([^}]+)\}/);
  const phoneHelpRule = cssSource.match(/\.scene-help-toggle\s*\{\s*top:\s*64px;\s*right:\s*10px;\s*left:\s*auto;/);

  assert.ok(compactToggleRule, 'compact-screen toggle rule exists');
  assert.match(compactToggleRule[1], /top:\s*14px/);
  assert.match(compactToggleRule[1], /right:\s*10px/);
  assert.ok(phoneHelpRule, 'phone scene-help rule keeps the adjacent control below the toggle');
});
