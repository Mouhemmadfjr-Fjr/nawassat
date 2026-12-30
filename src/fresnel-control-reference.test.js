import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('mode switching does not update the removed Fresnel control', async () => {
  const ui = await readFile(new URL('./ui.js', import.meta.url), 'utf8');

  assert.equal(ui.includes("app.querySelector('#toggle-fresnel')"), false);
});
