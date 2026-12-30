import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const forbidden = [
  'scene-controls-toggle',
  'scene-controls-panel',
  'scene-controls-close',
  'scene-controls-header',
  'motion-control-dock',
  'sceneToolCaptions',
];

test('scene controls button and panel are completely absent', async () => {
  const [ui, main, css] = await Promise.all([
    readFile(new URL('./ui.js', import.meta.url), 'utf8'),
    readFile(new URL('./main.js', import.meta.url), 'utf8'),
    readFile(new URL('./style.css', import.meta.url), 'utf8'),
  ]);

  for (const text of [ui, main, css]) {
    for (const name of forbidden) {
      assert.equal(text.includes(name), false, `unexpected scene controls reference: ${name}`);
    }
  }
});
