import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import * as THREE from 'three';
import * as torsionScene from './scene/torsion.js';

test('torsion trigonometric circle diameter tracks the rod length', () => {
  assert.equal(typeof torsionScene.createTorsionTrigCircle, 'function');
  const { line, setDiameter } = torsionScene.createTorsionTrigCircle({ diameter: 4.4 });

  assert.ok(line instanceof THREE.LineLoop);
  assert.equal(line.geometry.attributes.position.count, 96);
  assert.ok(Math.abs(line.geometry.attributes.position.getX(0) - 1) < 1e-9);
  assert.ok(Math.abs(line.geometry.attributes.position.getY(0)) < 1e-9);
  assert.ok(Math.abs(line.geometry.attributes.position.getZ(0)) < 1e-9);
  assert.equal(line.scale.x, 2.2);
  assert.equal(line.scale.z, 2.2);

  setDiameter(2);
  assert.equal(line.scale.x * 2, 2);
  assert.equal(line.scale.z * 2, 2);

  setDiameter(0);
  assert.equal(line.scale.x, 0);
  assert.equal(line.scale.z, 0);

  setDiameter(-1);
  assert.equal(line.scale.x, 0);
  assert.equal(line.scale.z, 0);

  line.geometry.dispose();
  line.material.dispose();
});

test('torsion circle and its three angle labels are gated by the circle flag', async () => {
  const source = await readFile(new URL('./scene/torsion.js', import.meta.url), 'utf8');

  assert.match(source, /const showTorsionCircle = detail && Boolean\(flags\.showTorsionCircle\)/);
  assert.match(source, /trigCircle\.visible = showTorsionCircle/);
  assert.match(source, /thetaMaxLabel\.visible = showTorsionCircle/);
  assert.match(source, /thetaLabel\.visible = showTorsionCircle/);
  assert.match(source, /alphaLabel\.visible = showTorsionCircle &&/);
  assert.match(source, /setTrigCircleDiameter\(span\)/);
});

test('the scene toggle starts hidden and passes its state to the torsion scene', async () => {
  const [uiSource, mainSource, cssSource] = await Promise.all([
    readFile(new URL('./ui.js', import.meta.url), 'utf8'),
    readFile(new URL('./main.js', import.meta.url), 'utf8'),
    readFile(new URL('./style.css', import.meta.url), 'utf8'),
  ]);

  assert.match(uiSource, /showTorsionCircle: false/);
  assert.match(uiSource, /id="toggle-torsion-circle"/);
  assert.match(uiSource, /torsionControlsStack\.hidden = mode !== 'torsion'/);
  assert.match(uiSource, /state\.showTorsionCircle = !state\.showTorsionCircle/);
  assert.match(uiSource, /setAttribute\('aria-pressed', String\(state\.showTorsionCircle\)\)/);
  assert.match(mainSource, /animationFlags\.showTorsionCircle = Boolean\(ui\.state\.showTorsionCircle\)/);
  assert.match(cssSource, /\.torsion-controls-stack[\s\S]*?position:\s*absolute[\s\S]*?right:\s*14px/);
});
