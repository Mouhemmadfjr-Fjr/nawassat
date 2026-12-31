import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('torsion rotation controls cycle speed and pause torsion without affecting other modes', async () => {
  let controls;
  try {
    controls = await import('./torsion-motion-controls.js');
  } catch {
    assert.fail('torsion-motion-controls.js must expose the rotation-control helpers');
  }

  const {
    nextTorsionRotationSpeed,
    toggleTorsionRotation,
    isAnimationPlaying,
    getPlaybackSpeedForMode,
  } = controls;
  assert.equal(nextTorsionRotationSpeed(1), 0.25);
  assert.equal(nextTorsionRotationSpeed(0.25), 0.5);
  assert.equal(nextTorsionRotationSpeed(0.5), 1);
  assert.equal(nextTorsionRotationSpeed(99), 0.25);
  assert.deepEqual(toggleTorsionRotation({ play: true, torsionRotationPaused: false }), {
    play: true,
    torsionRotationPaused: true,
  });
  assert.deepEqual(toggleTorsionRotation({ play: true, torsionRotationPaused: true }), {
    play: true,
    torsionRotationPaused: false,
  });
  assert.deepEqual(toggleTorsionRotation({ play: false, torsionRotationPaused: false }), {
    play: true,
    torsionRotationPaused: false,
  });

  const state = {
    play: true,
    activeMode: 'torsion',
    torsionRotationPaused: true,
    torsionRotationSpeed: 0.25,
    playbackSpeed: 2,
  };
  assert.equal(isAnimationPlaying(state), false);
  assert.equal(getPlaybackSpeedForMode(state), 0.25);
  assert.equal(isAnimationPlaying({ ...state, activeMode: 'spring' }), true);
  assert.equal(getPlaybackSpeedForMode({ ...state, activeMode: 'spring' }), 2);
});

test('torsion angle clamping permits the full 90-degree displacement in controls and dragging', async () => {
  const [{ clampTorsionAngle }, torsionSource, mainSource] = await Promise.all([
    import('./scene/torsion.js'),
    readFile(new URL('./scene/torsion.js', import.meta.url), 'utf8'),
    readFile(new URL('./main.js', import.meta.url), 'utf8'),
  ]);

  assert.equal(clampTorsionAngle(Math.PI), Math.PI / 2);
  assert.equal(clampTorsionAngle(-Math.PI), -Math.PI / 2);
  assert.equal(clampTorsionAngle(0.5), 0.5);
  assert.match(torsionSource, /function setInitialAngle\(angle\) \{\s*const initialAngle = clampTorsionAngle\(angle\);/);
  assert.match(mainSource, /pendulum\.setInitialAngle\(clampTorsionAngle\(drag\.startAngle \+ angle - drag\.pointerAngle\)\)/);
});

test('mobile QA group headers keep the drag handle and title in one row', async () => {
  const styleSource = await readFile(new URL('./style.css', import.meta.url), 'utf8');
  const mobileRule = styleSource.match(/#below-stage-blocks \.spring-qa-group-row\s*\{([^}]*)\}/);

  assert.ok(mobileRule);
  assert.doesNotMatch(mobileRule[1], /display:\s*block/);
  assert.match(mobileRule[1], /display:\s*flex/);
  assert.match(mobileRule[1], /align-items:\s*center/);
  assert.match(styleSource, /#below-stage-blocks \.spring-qa-group-heading\s*\{[^}]*\bwidth:\s*100%/);
  assert.match(styleSource, /#below-stage-blocks \.spring-qa-group-title\s*\{[^}]*\bwhite-space:\s*nowrap/);
});

test('torsion starts at 90 degrees and limits its angle control to 90 degrees', async () => {
  const [{ torsionDefaults }, uiSource] = await Promise.all([
    import('./scene/torsion.js'),
    readFile(new URL('./ui.js', import.meta.url), 'utf8'),
  ]);

  assert.equal(torsionDefaults.thetaMax, Math.PI / 2);
  assert.match(uiSource, /\{ key: 'thetaMax', label: 'زاوية البدء \(θₘₐₓ\)', unit: 'rad', min: 0, max: Math\.PI \/ 2, step: 0\.01 \}/);
  assert.match(uiSource, /simple: \[[\s\S]*?key: 'thetaMax'[^\]]*max: 1\.05/);
});

test('torsion controls keep the circle toggle and present two icon-only controls below it', async () => {
  const [uiSource, mainSource, cssSource] = await Promise.all([
    readFile(new URL('./ui.js', import.meta.url), 'utf8'),
    readFile(new URL('./main.js', import.meta.url), 'utf8'),
    readFile(new URL('./style.css', import.meta.url), 'utf8'),
  ]);

  const stackStart = uiSource.indexOf('id="torsion-controls-stack"');
  const circleToggle = uiSource.indexOf('id="toggle-torsion-circle"', stackStart);
  const motionControls = uiSource.indexOf('id="torsion-motion-controls"', circleToggle);
  assert.ok(stackStart >= 0, 'torsion controls stack exists');
  assert.ok(circleToggle > stackStart, 'circle toggle stays in the stack');
  assert.ok(motionControls > circleToggle, 'rotation controls appear below the circle toggle');
  assert.match(uiSource, /id="toggle-torsion-rotation"/);
  assert.match(uiSource, /id="cycle-torsion-rotation-speed"/);
  assert.match(uiSource, /id="global-speed-control"/);
  assert.match(uiSource, /globalSpeedControl\.hidden = mode === 'torsion'/);
  assert.match(uiSource, /iconSvg\('speedometer'\)/);
  assert.match(uiSource, /class="torsion-speed-value">×1<\/span>/);
  assert.match(uiSource, /torsionSpeedValue\.textContent = `×\$\{state\.torsionRotationSpeed\}`/);
  assert.match(
    cssSource,
    /\.torsion-speed-control\s*\{[^}]*display:\s*inline-flex;[^}]*gap:\s*3px;/,
    'the speed icon and its number sit side by side without overlap',
  );
  assert.doesNotMatch(
    cssSource,
    /\.torsion-speed-value\s*\{[^}]*position:\s*absolute/,
    'the speed number must not be overlaid on top of the icon',
  );
  assert.match(mainSource, /getPlaybackSpeedForMode\(ui\.state\)/);
  assert.match(mainSource, /isAnimationPlaying\(ui\.state\)/);
});

test('spring uses the torsion-style control stack with a Fresnel toggle', async () => {
  const uiSource = await readFile(new URL('./ui.js', import.meta.url), 'utf8');
  const stackStart = uiSource.indexOf('id="torsion-controls-stack"');
  const springStart = uiSource.indexOf('id="spring-controls-stack"');

  assert.ok(stackStart >= 0, 'the shared torsion-style stack host exists');
  assert.ok(springStart >= 0, 'the spring control stack is present');
  assert.equal(uiSource.slice(springStart, springStart + 220).includes('top: 14px'), false, 'spring controls reuse the shared torsion position instead of a separate page location');
  assert.match(uiSource, /id="toggle-spring-fresnel"/);
  assert.match(uiSource, /تمثيل فرينل/);
  assert.match(uiSource, /state\.showFresnel = !state\.showFresnel/);
  assert.match(uiSource, /springControlsStack\.hidden = mode !== 'spring'/);
  assert.match(uiSource, /<button class="torsion-circle-toggle" id="toggle-torsion-circle"/);
  assert.match(uiSource, /<button class="torsion-circle-toggle spring-fresnel-toggle" id="toggle-spring-fresnel"/);
});
