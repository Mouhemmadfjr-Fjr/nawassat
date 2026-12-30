import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const readSource = (file) => readFile(new URL(file, import.meta.url), 'utf8');

test('spring Fresnel toggle uses the torsion circle toggle background states', async () => {
  const [uiSource, cssSource] = await Promise.all([
    readSource('./ui.js'),
    readSource('./style.css'),
  ]);

  assert.match(
    uiSource,
    /<button class="torsion-circle-toggle spring-fresnel-toggle" id="toggle-spring-fresnel"/,
  );
  assert.match(
    cssSource,
    /\.spring-fresnel-toggle\.torsion-circle-toggle\s*\{[^}]*background:\s*rgba\(13, 13, 12, \.94\)[^}]*color:\s*var\(--ui-gold-light/,
  );
  assert.match(
    cssSource,
    /\.spring-fresnel-toggle\.torsion-circle-toggle\[aria-pressed="true"\]\s*\{[^}]*background:\s*var\(--ui-gold/,
  );
});

test('Fresnel is restricted to the spring mode and absent from the torsion scene', async () => {
  const [uiSource, torsionSceneSource] = await Promise.all([
    readSource('./ui.js'),
    readSource('./scene/torsion.js'),
  ]);
  const torsionGuideStart = uiSource.indexOf("  torsion: {", uiSource.indexOf('const sceneGuideData'));
  const torsionGuideEnd = uiSource.indexOf("  simple: {", torsionGuideStart);
  const torsionGuide = uiSource.slice(torsionGuideStart, torsionGuideEnd);

  assert.match(uiSource, /springControlsStack\.hidden = mode !== 'spring'/);
  assert.match(uiSource, /torsionControlsStack\.hidden = mode !== 'torsion'/);
  assert.doesNotMatch(torsionGuide, /فرينل|Fresnel/);
  assert.doesNotMatch(torsionSceneSource, /فرينل|Fresnel|showFresnel/);
});
