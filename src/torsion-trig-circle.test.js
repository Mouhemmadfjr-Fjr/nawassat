import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import * as THREE from 'three';
import * as torsionScene from './scene/torsion.js';
import { createTorsionRotor } from './scene/torsion/rotor.js';

test('torsion trigonometric circle diameter tracks the rod length', () => {
  assert.equal(typeof torsionScene.createTorsionTrigCircle, 'function');
  const { line, axes, ticks, orientationMarker, setDiameter } = torsionScene.createTorsionTrigCircle({ diameter: 4.4 });

  assert.ok(line instanceof THREE.LineLoop);
  assert.ok(axes instanceof THREE.LineSegments);
  assert.ok(ticks instanceof THREE.LineSegments);
  assert.ok(orientationMarker instanceof THREE.Mesh);
  assert.equal(orientationMarker.name, 'torsion-trigonometric-circle-orientation-marker');
  assert.ok(Math.abs(orientationMarker.position.x - (2.2 * Math.cos((5 * Math.PI) / 12))) < 1e-9);
  assert.ok(Math.abs(orientationMarker.position.z + (2.2 * Math.sin((5 * Math.PI) / 12))) < 1e-9);
  assert.equal(line.geometry.attributes.position.count, 96);
  assert.ok(Math.abs(line.geometry.attributes.position.getX(0) - 1) < 1e-9);
  assert.ok(Math.abs(line.geometry.attributes.position.getY(0)) < 1e-9);
  assert.ok(Math.abs(line.geometry.attributes.position.getZ(0)) < 1e-9);
  assert.equal(line.scale.x, 2.2);
  assert.equal(line.scale.z, 2.2);
  assert.equal(axes.scale.x, 2.2);
  assert.equal(ticks.scale.z, 2.2);
  assert.equal(axes.geometry.attributes.position.count, 4);
  assert.equal(ticks.geometry.attributes.position.count, 14);

  setDiameter(2);
  assert.equal(line.scale.x * 2, 2);
  assert.equal(line.scale.z * 2, 2);
  assert.equal(axes.scale.x * 2, 2);
  assert.equal(ticks.scale.z * 2, 2);
  assert.ok(Math.abs(orientationMarker.position.x - Math.cos((5 * Math.PI) / 12)) < 1e-9);

  setDiameter(0);
  assert.equal(line.scale.x, 0);
  assert.equal(line.scale.z, 0);
  assert.equal(orientationMarker.position.x, 0);

  setDiameter(-1);
  assert.equal(line.scale.x, 0);
  assert.equal(line.scale.z, 0);

  line.geometry.dispose();
  line.material.dispose();
  axes.geometry.dispose();
  axes.material.dispose();
  ticks.geometry.dispose();
  ticks.material.dispose();
  orientationMarker.geometry.dispose();
  orientationMarker.material.dispose();
});

test('an asymmetric circle marker visibly follows rotor rotation', () => {
  const circle = torsionScene.createTorsionTrigCircle({ diameter: 2 });
  const params = { L: 1, masses: [] };
  const rotorUnit = createTorsionRotor({ params, visual: {}, scale: 1, rotorY: 0 });
  rotorUnit.group.add(circle.orientationMarker);

  rotorUnit.update({ params, detail: false, theta: 0 });
  rotorUnit.group.updateMatrixWorld(true);
  const markerTip = circle.orientationMarker.localToWorld(new THREE.Vector3());
  assert.ok(Math.abs(markerTip.x - Math.cos((5 * Math.PI) / 12)) < 1e-9);
  assert.ok(Math.abs(markerTip.z + Math.sin((5 * Math.PI) / 12)) < 1e-9);

  rotorUnit.update({ params, detail: false, theta: Math.PI / 2 });
  rotorUnit.group.updateMatrixWorld(true);
  const rotatedMarkerTip = circle.orientationMarker.localToWorld(new THREE.Vector3());
  assert.ok(Math.abs(rotatedMarkerTip.x + Math.sin((5 * Math.PI) / 12)) < 1e-9);
  assert.ok(Math.abs(rotatedMarkerTip.z + Math.cos((5 * Math.PI) / 12)) < 1e-9);
});

test('torsion unit circle exposes quadrant-one special angles and major axes', () => {
  assert.deepEqual(torsionScene.TORSION_TRIG_ANGLE_MARKS?.map(({ label }) => label), [
    '0 = 2π', 'π/6', 'π/4', 'π/3', 'π/2', 'π', '3π/2',
  ]);
  assert.equal(torsionScene.TORSION_TRIG_QUADRANTS, undefined);

  const angles = torsionScene.TORSION_TRIG_ANGLE_MARKS.map(({ angle }) => angle);
  assert.equal(new Set(angles).size, 7);
  assert.ok(angles.every((angle) => Number.isFinite(angle) && angle >= 0 && angle < Math.PI * 2));
});

test('the fixed circle does not stop the torsion rod from rotating', () => {
  const scene = new THREE.Group();
  const circle = torsionScene.createTorsionTrigCircle({ diameter: 2 });
  const params = { L: 1, masses: [] };
  const rotorUnit = createTorsionRotor({ params, visual: {}, scale: 1, rotorY: 0 });
  scene.add(circle.line, circle.axes, circle.ticks, rotorUnit.group);
  rotorUnit.group.add(circle.orientationMarker);
  assert.equal(rotorUnit.rod.parent, rotorUnit.leanGroup);
  assert.equal(rotorUnit.leanGroup.parent, rotorUnit.group);

  rotorUnit.update({ params, detail: false, theta: 0 });
  scene.updateMatrixWorld(true);
  const circleBefore = circle.line.getWorldPosition(new THREE.Vector3());
  const rodDirectionBefore = rotorUnit.rod.getWorldDirection(new THREE.Vector3());
  rotorUnit.update({ params, detail: false, theta: Math.PI / 2 });
  scene.updateMatrixWorld(true);
  const circleAfter = circle.line.getWorldPosition(new THREE.Vector3());
  const rodDirectionAfter = rotorUnit.rod.getWorldDirection(new THREE.Vector3());

  assert.ok(circleBefore.distanceTo(circleAfter) < 1e-9, 'the trigonometric circle remains stationary');
  assert.ok(rodDirectionBefore.distanceTo(rodDirectionAfter) > 0.5, 'the rod continues to rotate with the rotor');
});

test('the circle overlays are attached to the stationary pendulum group, not the rotor', async () => {
  const source = await readFile(new URL('./scene/torsion.js', import.meta.url), 'utf8');

  assert.match(source, /group\.add\(trigCircle, trigAxes, trigTicks, \.\.\.trigAngleLabels\)/);
  assert.match(source, /rotor\.add\(trigOrientationMarker/);
  assert.doesNotMatch(source, /rotor\.add\(trigCircle, trigAxes, trigTicks/);
  assert.match(source, /const worldTrigCircleY = rotor\.position\.y \+ trigCircleY/);
});

test('static circle angle labels use the equilibrium line style', async () => {
  const source = await readFile(new URL('./scene/torsion.js', import.meta.url), 'utf8');

  assert.match(source, /trigCircle\.position\.set\(0, worldTrigCircleY, 0\)/);
  assert.match(source, /trigAxes\.position\.set\(0, worldTrigCircleY, 0\)/);
  assert.match(source, /trigTicks\.position\.set\(0, worldTrigCircleY, 0\)/);
  assert.match(source, /group\.add\(trigCircle, trigAxes, trigTicks, \.\.\.trigAngleLabels\)/);
  assert.match(source, /rotor\.add\(trigOrientationMarker/);
  assert.match(source, /trigAngleLabels\.push/);
  assert.match(source, /color:\s*COLORS\.equilibrium/);
});

test('theta follows the rod once while theta max stays anchored to equilibrium', async () => {
  const source = await readFile(new URL('./scene/torsion.js', import.meta.url), 'utf8');

  assert.match(source, /thetaArc\.set\([\s\S]*?-values\.theta,[\s\S]*?0,[\s\S]*?trigArcRadius/);
  assert.match(source, /thetaMaxArc\.set\([\s\S]*?-values\.theta,[\s\S]*?params\.thetaMax - values\.theta[\s\S]*?trigArcRadius/);
  assert.match(source, /thetaLabel\.position\.set\s*\(/);
  assert.match(source, /thetaMaxLabel\.position\.set\s*\(/);
  assert.match(source, /thetaArc\.visible = showTorsionCircle/);
  assert.match(source, /thetaMaxArc\.visible = showTorsionCircle/);
});

test('torsion circle and its three angle labels are gated by the circle flag', async () => {
  const source = await readFile(new URL('./scene/torsion.js', import.meta.url), 'utf8');

  assert.match(source, /const showTorsionCircle = detail && Boolean\(flags\.showTorsionCircle\)/);
  assert.match(source, /trigCircle\.visible = showTorsionCircle/);
  assert.match(source, /trigAxes\.visible = showTorsionCircle/);
  assert.match(source, /trigTicks\.visible = showTorsionCircle/);
  assert.match(source, /trigOrientationMarker\.visible = showTorsionCircle/);
  assert.match(source, /trigAngleLabels\.forEach\(\(label\) => \{ label\.visible = showTorsionCircle; \}\)/);
  assert.match(source, /thetaMaxLabel\.visible = showTorsionCircle/);
  assert.match(source, /thetaLabel\.visible = showTorsionCircle/);
  assert.match(source, /alphaLabel\.visible = showTorsionCircle &&/);
  assert.match(source, /setTrigCircleDiameter\(span\)/);
  assert.match(source, /Math\.cos\(angle\) \* radius/);
  assert.match(source, /-Math\.sin\(angle\) \* radius/);
});

test('the scene toggle starts hidden and passes its state to the torsion scene', async () => {
  const [uiSource, mainSource] = await Promise.all([
    readFile(new URL('./ui.js', import.meta.url), 'utf8'),
    readFile(new URL('./main.js', import.meta.url), 'utf8'),
  ]);

  assert.match(uiSource, /showTorsionCircle: false/);
  assert.match(uiSource, /id="toggle-torsion-circle"/);
  assert.match(uiSource, /torsionControlsStack\.hidden = mode !== 'torsion'/);
  assert.match(uiSource, /state\.showTorsionCircle = !state\.showTorsionCircle/);
  assert.match(uiSource, /setAttribute\('aria-pressed', String\(state\.showTorsionCircle\)\)/);
  assert.match(mainSource, /animationFlags\.showTorsionCircle = Boolean\(ui\.state\.showTorsionCircle\)/);
});
