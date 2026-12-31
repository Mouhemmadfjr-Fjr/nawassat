import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('hero scene and header use project neutral card palette', async () => {
  const css = await readFile(new URL('./style.css', import.meta.url), 'utf8');
  assert.match(css, /\.hero,\s*\n\.scene-panel,\s*\n\.scene-header\s*\{[^}]*background:\s*var\(--bg-card\)\s*!important;/);
  assert.match(css, /--bg-card:\s*#141414/);
  assert.match(css, /--bg-deep:\s*#080808/);
});

test('page CSS contains no known purple background or accent colors', async () => {
  const css = await readFile(new URL('./style.css', import.meta.url), 'utf8');
  assert.doesNotMatch(css, /#a78bfa|#8b5cf6|#4f46a5|#6366b8|#434879|129\s*,\s*140\s*,\s*248|129,140,248|#c4b5fd/i);
});
