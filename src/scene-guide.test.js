import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const readSource = (file) => readFile(new URL(file, import.meta.url), 'utf8');

test('scene guide toggle replaces focus in the header and controls the guide panel accessibly', async () => {
  const uiSource = await readSource('./ui.js');
  const toolbarStart = uiSource.indexOf('class="scene-header-actions"');
  const toolbarEnd = uiSource.indexOf('</div>', toolbarStart);
  const visualStart = uiSource.indexOf('class="scene-visual"');
  const visualEnd = uiSource.indexOf('\n            </div>\n          </div>\n        </section>', visualStart);
  const toolbar = uiSource.slice(toolbarStart, toolbarEnd);
  const visual = uiSource.slice(visualStart, visualEnd);

  assert.ok(toolbarStart >= 0, 'scene header toolbar exists');
  assert.match(toolbar, /id="scene-help-toggle"/);
  assert.match(toolbar, /aria-expanded="false"\s+aria-controls="scene-help-panel"/);
  assert.match(toolbar, /<span>دليل المشهد<\/span>/);
  assert.doesNotMatch(visual, /id="scene-help-toggle"/, 'the scene canvas has no second guide trigger');
  assert.match(uiSource, /id="scene-help-panel"[\s\S]*?id="scene-help-close"/);
  assert.match(uiSource, /id="onboarding-open"/);
});

test('guide content covers each mode and documents only the actual mode controls', async () => {
  const uiSource = await readSource('./ui.js');

  for (const mode of ['shared', 'spring', 'torsion', 'simple', 'compound', 'all']) {
    assert.match(uiSource, new RegExp(`${mode}:\\s*\\{`), `guide data contains ${mode}`);
  }
  assert.match(uiSource, /0\.25×[\s\S]*?0\.5×[\s\S]*?1×[\s\S]*?2×/);
  assert.match(uiSource, /0\.25×[\s\S]*?0\.5×[\s\S]*?1×/);
  assert.match(uiSource, /Space/);
  assert.doesNotMatch(uiSource, /WASD/, 'guide copy must not advertise unavailable walk controls');
  assert.match(uiSource, /renderSceneGuide\(mode\)/);
  assert.match(uiSource, /renderSceneGuide\(state\.activeMode\)/);
});

test('focus mode is removed while unrelated walk-mode Escape handling remains', async () => {
  const [uiSource, cssSource] = await Promise.all([
    readSource('./ui.js'),
    readSource('./style.css'),
  ]);

  assert.doesNotMatch(uiSource, /scene-focus-toggle|setFocusMode|scene-focus/);
  assert.doesNotMatch(cssSource, /scene-focus/);
  assert.match(uiSource, /if \(state\.walkMode\)[\s\S]{0,180}stopWalkMode\(\)/);
  assert.match(uiSource, /if \(event\.key !== 'Escape'\) return;/);
});
