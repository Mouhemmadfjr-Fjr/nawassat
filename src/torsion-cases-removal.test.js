import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('torsion case selector UI and behavior are fully removed', async () => {
  const [uiSource, cssSource] = await Promise.all([
    readFile(new URL('./ui.js', import.meta.url), 'utf8'),
    readFile(new URL('./style.css', import.meta.url), 'utf8'),
  ]);

  assert.doesNotMatch(uiSource, /torsion-cases|torsion-case|torsionCases|torsionCase|torsionMotionCases|torsionApparatusIllustration/);
  assert.doesNotMatch(cssSource, /torsion-cases|torsion-case|torsion-reference|torsion-sketch/);
});
