import * as THREE from 'three';
import { G, torsionState } from '../physics.js';
import { createTorsionFrame } from './torsion/frame.js';
import { createTorsionWire } from './torsion/wire.js';
import { createTorsionRotor } from './torsion/rotor.js';
import { PENDULUM_VISUAL_GUIDE } from '../pendulum-visual.js';
import {
  COLORS,
  createArcArrow,
  createDimensionLine,
  createForceArrow,
  createGlossMaterial,
  createLabel,
  createMaterial,
  createMetalMaterial,
  updateLabelText,
} from './common.js';

export const TORSION_MAX_ANGLE = Math.PI / 2;
export const torsionDefaults = Object.freeze({ M: 0, L: 1, m: 0.2, r: 0.5, k: 0.1, rWire: 0.0012, LWire: 1, thetaMax: TORSION_MAX_ANGLE });

export function clampTorsionAngle(angle) {
  if (!Number.isFinite(angle)) return 0;
  return THREE.MathUtils.clamp(angle, -TORSION_MAX_ANGLE, TORSION_MAX_ANGLE);
}

export const TORSION_TRIG_ANGLE_MARKS = Object.freeze([
  { label: '0 = 2π', angle: 0 },
  { label: 'π/6', angle: Math.PI / 6 },
  { label: 'π/4', angle: Math.PI / 4 },
  { label: 'π/3', angle: Math.PI / 3 },
  { label: 'π/2', angle: Math.PI / 2 },
  { label: 'π', angle: Math.PI },
  { label: '3π/2', angle: (3 * Math.PI) / 2 },
].map(Object.freeze));

export function createTorsionTrigCircle({ diameter = 0, color = COLORS.equilibrium } = {}) {
  const segments = 96;
  const points = Array.from({ length: segments }, (_, index) => {
    const angle = (index / segments) * Math.PI * 2;
    return new THREE.Vector3(Math.cos(angle), 0, Math.sin(angle));
  });
  const geometry = new THREE.BufferGeometry().setFromPoints(points);
  const material = new THREE.LineBasicMaterial({
    color,
    transparent: true,
    opacity: 0.82,
    depthTest: false,
    toneMapped: false,
  });
  const line = new THREE.LineLoop(geometry, material);
  line.name = 'torsion-trigonometric-circle';
  line.renderOrder = 16;

  const axesGeometry = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(-1, 0, 0), new THREE.Vector3(1, 0, 0),
    new THREE.Vector3(0, 0, -1), new THREE.Vector3(0, 0, 1),
  ]);
  const axesMaterial = new THREE.LineBasicMaterial({
    color: COLORS.equilibrium,
    transparent: true,
    opacity: 0.62,
    depthTest: false,
    toneMapped: false,
  });
  const axes = new THREE.LineSegments(axesGeometry, axesMaterial);
  axes.name = 'torsion-trigonometric-axes';
  axes.renderOrder = 17;

  const tickPoints = TORSION_TRIG_ANGLE_MARKS.flatMap(({ angle }) => [
    new THREE.Vector3(Math.cos(angle) * 0.95, 0, -Math.sin(angle) * 0.95),
    new THREE.Vector3(Math.cos(angle) * 1.045, 0, -Math.sin(angle) * 1.045),
  ]);
  const ticksGeometry = new THREE.BufferGeometry().setFromPoints(tickPoints);
  const ticksMaterial = new THREE.LineBasicMaterial({
    color: COLORS.amplitude,
    transparent: true,
    opacity: 0.9,
    depthTest: false,
    toneMapped: false,
  });
  const ticks = new THREE.LineSegments(ticksGeometry, ticksMaterial);
  ticks.name = 'torsion-trigonometric-angle-ticks';
  ticks.renderOrder = 18;

  const orientationMarker = new THREE.Mesh(
    new THREE.SphereGeometry(0.055, 12, 8),
    new THREE.MeshBasicMaterial({ color: COLORS.amplitude, depthTest: false, toneMapped: false }),
  );
  orientationMarker.name = 'torsion-trigonometric-circle-orientation-marker';
  orientationMarker.renderOrder = 19;
  const orientationMarkerAngle = (5 * Math.PI) / 12;

  const setDiameter = (nextDiameter) => {
    const safeDiameter = Number.isFinite(nextDiameter) ? Math.max(0, nextDiameter) : 0;
    const radius = safeDiameter / 2;
    line.scale.set(radius, 1, radius);
    axes.scale.set(radius, 1, radius);
    ticks.scale.set(radius, 1, radius);
    orientationMarker.position.set(
      Math.cos(orientationMarkerAngle) * radius,
      0,
      -Math.sin(orientationMarkerAngle) * radius,
    );
  };
  setDiameter(diameter);
  return { line, axes, ticks, orientationMarker, setDiameter };
}

export function createTorsionPendulum(xStage = -1.9) {
  const params = {
    ...torsionDefaults,
    masses: [
      { id: 'm1', m: 0.25, r: 0.5, angle: 0 },
      { id: 'm2', m: 0.25, r: 0.5, angle: Math.PI },
      { id: 'm3', m: 0.25, r: 0.32, angle: Math.PI / 2 },
      { id: 'm4', m: 0.25, r: 0.32, angle: -Math.PI / 2 },
    ],
  };
  const defaults = { ...torsionDefaults };
  const group = new THREE.Group();
  group.position.x = xStage;
  const scale = 4.4;
  const visual = PENDULUM_VISUAL_GUIDE.torsion;
  const frameUnit = createTorsionFrame({ visual });
  const ceilingY = frameUnit.beam.position.y;
  const rotorY = 0.62;
  let time = 0;
  const rodLength = () => scale * params.L;
  const beam = frameUnit.beam;
  const supportLeft = frameUnit.supportLeft;
  const supportRight = frameUnit.supportRight;
  const clamp = frameUnit.clamp;
  const ceilingCable = frameUnit.cable;
  const ceilingPlate = frameUnit.plate;
  group.add(frameUnit.group);

  let initialPhase = 0;

  const rotorUnit = createTorsionRotor({ params, visual, scale, rotorY });
  const rotor = rotorUnit.group;
  group.add(rotor);
  const rod = rotorUnit.rod;
  const endMasses = rotorUnit.masses;
  const spindle = rotorUnit.spindle;

  const wireUnit = createTorsionWire({
    startY: clamp.position.y - clamp.geometry.parameters.height / 2,
    endY: rotorUnit.wireAttachmentY,
    baseRadius: torsionDefaults.rWire,
  });
  const wire = wireUnit.mesh;
  group.add(wireUnit.group);

  const ROD_SYMBOL_COLOR = '#ac8451';
  const WIRE_SYMBOL_COLOR = '#6b7772';

  const deltaLabel = createLabel('Δ', { size: 0.24, color: ROD_SYMBOL_COLOR });
  deltaLabel.position.set(0.12, 2.18, 0.08);
  group.add(deltaLabel);

  const rodLengthMeasure = createDimensionLine(new THREE.Vector3(-0.5, 0, 0), new THREE.Vector3(0.5, 0, 0), {
    label: 'L',
    labelOptions: { size: 0.2, color: ROD_SYMBOL_COLOR },
    offset: [0, -0.2, 0.1],
  });
  rodLengthMeasure.visible = false;
  rotor.add(rodLengthMeasure);

  const rodMassLabel = createLabel('M', { size: 0.2, color: ROD_SYMBOL_COLOR });
  const massLabels = params.masses.map((massState) =>
    createLabel(massState.id, { color: '#f8fafc', size: 0.17 }),
  );
  rotor.add(rodMassLabel, ...massLabels);
  const wireConstantLabel = createLabel('k', { size: 0.2, color: WIRE_SYMBOL_COLOR });
  const inertiaLabel = createLabel('IΔ', { size: 0.19, color: ROD_SYMBOL_COLOR });
  const thetaMaxLabel = createLabel('θₘₐₓ', { size: 0.19, color: ROD_SYMBOL_COLOR });
  const thetaLabel = createLabel('θ', { size: 0.24, color: ROD_SYMBOL_COLOR });
  const thetaArc = createArcArrow({ radius: 0.6, axis: 'y', color: ROD_SYMBOL_COLOR });
  const thetaMaxArc = createArcArrow({ radius: 0.72, axis: 'y', color: COLORS.amplitude });
  const {
    line: trigCircle,
    axes: trigAxes,
    ticks: trigTicks,
    orientationMarker: trigOrientationMarker,
    setDiameter: setTrigCircleDiameter,
  } = createTorsionTrigCircle({ diameter: rodLength() });
  const trigCircleY = 0.015;
  const worldTrigCircleY = rotor.position.y + trigCircleY;
  trigCircle.position.set(0, worldTrigCircleY, 0);
  trigAxes.position.set(0, worldTrigCircleY, 0);
  trigTicks.position.set(0, worldTrigCircleY, 0);
  const trigAngleLabels = [];
  TORSION_TRIG_ANGLE_MARKS.forEach(({ label }) => {
    trigAngleLabels.push(createLabel(label, { color: COLORS.equilibrium, size: label.includes('=') ? 0.16 : 0.18 }));
  });
  group.add(trigCircle, trigAxes, trigTicks, ...trigAngleLabels);
  rotor.add(trigOrientationMarker, thetaLabel, thetaArc, thetaMaxArc, thetaMaxLabel);
  group.add(wireConstantLabel, inertiaLabel);

  const weightArrow = createForceArrow(COLORS.weight, 0.06);
  const tensionArrow = createForceArrow(COLORS.tension, 0.06);
  const restoringForceArrows = [
    createForceArrow(COLORS.restoring, 0.06),
    createForceArrow(COLORS.restoring, 0.06),
  ];
  group.add(weightArrow, tensionArrow, ...restoringForceArrows);
  const gravityLabel = createLabel('w', { color: COLORS.weight, vec: true, size: 0.24 });
  const tensionLabel = createLabel('T', { color: COLORS.tension, vec: true, size: 0.24 });
  const gammaArc = createArcArrow({ radius: 0.525, axis: 'y', color: COLORS.restoring });
  group.add(gravityLabel, tensionLabel, gammaArc);
  const gammaLabel = createLabel('Γ', { color: COLORS.restoring, vec: true, sub: 'η⃗/Δ', size: 0.24 });
  const restoringForceLabel = createLabel('F', { color: COLORS.restoring, vec: true, size: 0.2 });
  const alphaLabel = createLabel('α', { color: COLORS.restoring, size: 0.19 });
  group.add(gammaLabel, restoringForceLabel, alphaLabel);
  group.userData = {
    arrows: { w: weightArrow, T: tensionArrow, F: restoringForceArrows, Gamma: gammaArc },
    thetaArcs: { theta: thetaArc, thetaMax: thetaMaxArc },
    beam,
    rotor,
    rod,
    masses: endMasses,
    gammaArc,
  };

  function stats() {
    const state = torsionState({
      ...params,
      t: time,
      phi: initialPhase,
      masses: params.masses,
      rWire: params.rWire,
      LWire: params.LWire,
      baseR: torsionDefaults.rWire,
      baseL: torsionDefaults.LWire,
    });
    return {
      Irod: params.M * params.L ** 2 / 12,
      ...state,
      frequency: state.omega0,
      period: state.T0,
      angularVelocity: state.omega,
      angularAcceleration: state.alpha,
      potentialEnergy: state.Ep,
      kineticEnergy: state.Ek,
      energy: state.E,
      phi: initialPhase,
      tension: (params.M + params.masses.reduce((sum, mass) => sum + (mass.m > 0 ? mass.m : 0), 0)) * G,
      restoringForce: params.L > 0 ? Math.abs(state.torque) / params.L : 0,
      weight: (params.M + params.masses.reduce((sum, mass) => sum + (mass.m > 0 ? mass.m : 0), 0)) * G,
      rows: [
        ['I<sub dir="rtl">ساق</sub>', params.M * params.L ** 2 / 12, 'kg·m²'],
        ['I<sub>Δ</sub>', state.I, 'kg·m²'],
        ['kₑ', state.k, 'N·m/rad'],
        ['ω₀', state.omega0, 'rad/s'],
        ['T₀', state.T0, 's'],
        ['θ', state.theta, 'rad'],
        ['θ̇', state.omega, 'rad/s'],
        ['θ̈', state.alpha, 'rad/s²'],
        ['Γ⃗η⃗/Δ = −kθ̅', state.torque, 'N·m'],
        ['Eₖ', state.Ek, 'J'],
        ['Eₚ', state.Ep, 'J'],
        ['E', state.E, 'J'],
      ],
    };
  }

  function reset() {
    time = 0;
    initialPhase = 0;
  }

  function setInitialAngle(angle) {
    const initialAngle = clampTorsionAngle(angle);
    params.thetaMax = Math.abs(initialAngle);
    initialPhase = initialAngle < 0 ? Math.PI : 0;
    time = 0;
    return initialAngle;
  }

  function setTime(nextTime) {
    if (!Number.isFinite(nextTime)) return;
    time = Math.max(0, nextTime);
  }

  function update(dt, flags) {
    if (flags.play) time += dt;
    if (flags.render === false) return;
    const detail = Boolean(flags.detail);
    const values = stats();
    params.L = THREE.MathUtils.clamp(Number(params.L) || 1, 0.5, 4);
    const span = rodLength();
    const trigRadius = span / 2;
    setTrigCircleDiameter(span);
    TORSION_TRIG_ANGLE_MARKS.forEach(({ angle }, index) => {
      const radius = trigRadius * 1.16;
      trigAngleLabels[index].position.set(
        Math.cos(angle) * radius,
        worldTrigCircleY + 0.08,
        -Math.sin(angle) * radius,
      );
    });
    frameUnit.update({ span });
    wireUnit.update({ rWire: params.rWire, baseR: torsionDefaults.rWire });
    const supportHalfWidth = Math.max(1.12, span / 2 + 0.38);
    beam.scale.x = supportHalfWidth / 1.3;
    const rotorResult = rotorUnit.update({
      params,
      detail,
      theta: values.theta,
      selectedMassId: group.userData.selectedTorsionMassId,
    });
    for (const [indexNumber, mass] of endMasses.entries()) {
      const massState = params.masses[indexNumber];
      if (massLabels[indexNumber]) {
        const editing = Boolean(group.userData.selectedTorsionMass && group.userData.selectedTorsionMassId === massState?.id);
        const labelText = editing
          ? `${massState.id} · ${(Math.round(massState.m * 10) / 10).toString()} kg · r = ${massState.r.toFixed(2)} m`
          : massState?.id ?? '';
        updateLabelText(massLabels[indexNumber], labelText);
        massLabels[indexNumber].visible = detail && !Boolean(group.userData.selectedTorsionMass) && Boolean(massState?.m > 0);
        massLabels[indexNumber].visible ||= editing;
        massLabels[indexNumber].position.copy(mass.position).add(new THREE.Vector3(0, -0.12, 0.12));
      }
    }
    group.userData.rodScale = params.L > 0 ? span / params.L : 4.4;
    rodLengthMeasure.set(new THREE.Vector3(-span / 2, 0, 0), new THREE.Vector3(span / 2, 0, 0));
    const activeRadii = params.masses
      .filter((mass) => mass.m > 0)
      .map((mass) => mass.r * scale);
    const maxRadius = activeRadii.length ? Math.max(...activeRadii) : 0;
    rodMassLabel.position.set(-0.3, 0.16, 0.12);
    wireConstantLabel.position.set(0.12, (ceilingY + rotorY) / 2, 0.06);
    inertiaLabel.position.set(-0.3, rotorY - 0.36, 0.12);
    const trigArcRadius = Math.max(0.22, trigRadius * 0.78);
    thetaMaxArc.set(
      new THREE.Vector3(0, trigCircleY, 0),
      -values.theta,
      params.thetaMax - values.theta,
      trigArcRadius * 1.08,
      params.thetaMax > 0.015,
    );
    thetaMaxLabel.position.set(
      Math.cos(params.thetaMax / 2 - values.theta) * trigArcRadius * 1.08,
      trigCircleY + 0.08,
      -Math.sin(params.thetaMax / 2 - values.theta) * trigArcRadius * 1.08,
    );

    const forceArrowLength = 0.7;
    const weightPoint = new THREE.Vector3(
      maxRadius + 0.32,
      rotorY + 0.3,
      0.3,
    );
    const tensionPoint = new THREE.Vector3(-0.55, rotorY + 0.3, 0.3);
    weightArrow.set(weightPoint, new THREE.Vector3(0, -1, 0), forceArrowLength);
    tensionArrow.set(tensionPoint, new THREE.Vector3(0, 1, 0), forceArrowLength);
    gravityLabel.position.copy(weightPoint).add(new THREE.Vector3(0.14, -forceArrowLength - 0.03, 0));
    tensionLabel.position.copy(tensionPoint).add(new THREE.Vector3(-0.14, forceArrowLength + 0.03, 0));
    const restoringTorqueSign = Math.sign(values.torque);
    const forceLength = forceArrowLength;
    const radialDistance = span / 2;
    const rightPoint = new THREE.Vector3(radialDistance, rotorY, 0)
      .applyAxisAngle(new THREE.Vector3(0, 1, 0), values.theta);
    const leftPoint = new THREE.Vector3(-radialDistance, rotorY, 0)
      .applyAxisAngle(new THREE.Vector3(0, 1, 0), values.theta);
    const rightForceDirection = new THREE.Vector3(
      Math.sin(values.theta),
      0,
      Math.cos(values.theta),
    ).multiplyScalar(-restoringTorqueSign);
    const leftForceDirection = rightForceDirection.clone().negate();
    leftPoint.x -= 0.32;
    rightPoint.x += 0.32;
    leftPoint.z = 0.3;
    rightPoint.z = 0.3;
    restoringForceArrows[0].set(leftPoint, leftForceDirection, forceLength);
    restoringForceArrows[1].set(rightPoint, rightForceDirection, forceLength);
    restoringForceLabel.position.copy(rightPoint)
      .addScaledVector(rightForceDirection, forceLength + 0.08)
      .add(new THREE.Vector3(0, 0.16, 0.12));
    alphaLabel.position.set(-0.6, rotorY + 0.58, 0.08);

    const sign = Math.sign(values.torque);
    const gammaExtent = params.thetaMax > 0
      ? Math.min(2 * Math.PI / 3, 2 * Math.PI / 3 * Math.abs(values.torque) / (params.k * params.thetaMax))
      : 0;
    const gammaRadius = 0.525;
    gammaArc.set(new THREE.Vector3(0, rotorY + 0.45, 0), 0, sign * gammaExtent, gammaRadius, Math.abs(values.theta) >= 0.01);
    thetaArc.set(
      new THREE.Vector3(0, trigCircleY, 0),
      -values.theta,
      0,
      trigArcRadius,
      Math.abs(values.theta) > 0.015,
    );
    thetaLabel.position.set(
      Math.cos(-values.theta / 2) * trigArcRadius,
      trigCircleY + 0.09,
      -Math.sin(-values.theta / 2) * trigArcRadius,
    );
    const gammaTip = new THREE.Vector3(
      Math.cos(sign * gammaExtent) * gammaRadius,
      0,
      -Math.sin(sign * gammaExtent) * gammaRadius,
    );
    gammaLabel.position.set(
      gammaTip.x,
      rotorY + 0.45,
      gammaTip.z,
    ).add(new THREE.Vector3(sign * 0.08, 0.08, sign * 0.08));

    const editingMass = Boolean(group.userData.selectedTorsionMass);
    const editingRod = Boolean(group.userData.selectedTorsionRod);
    const showTorsionCircle = detail && Boolean(flags.showTorsionCircle);
    trigCircle.visible = showTorsionCircle;
    trigAxes.visible = showTorsionCircle;
    trigTicks.visible = showTorsionCircle;
    trigOrientationMarker.visible = showTorsionCircle;
    trigAngleLabels.forEach((label) => { label.visible = showTorsionCircle; });
    thetaArc.visible = showTorsionCircle;
    thetaMaxArc.visible = showTorsionCircle;
    thetaMaxLabel.visible = showTorsionCircle;
    thetaLabel.visible = showTorsionCircle;
    [deltaLabel, rodMassLabel, wireConstantLabel, inertiaLabel]
      .forEach((item) => { item.visible = detail && !editingMass && !editingRod; });
    rodLengthMeasure.visible = detail && editingRod;
    massLabels.forEach((label, index) => {
      label.visible = detail && Boolean(params.masses[index]?.m > 0);
    });
    gammaArc.visible = flags.showForces && !editingMass && Math.abs(values.theta) >= 0.01;
    gammaLabel.visible = detail && !editingMass && gammaArc.visible;
    alphaLabel.visible = showTorsionCircle && !editingMass && flags.showForces && gammaArc.visible;
    restoringForceArrows.forEach((arrow) => { arrow.visible = detail && !editingMass && flags.showForces; });
    restoringForceLabel.visible = detail && !editingMass && flags.showForces && restoringForceArrows.some((arrow) => arrow.visible);
    [weightArrow, tensionArrow, gravityLabel, tensionLabel].forEach((item) => { item.visible = detail && !editingMass && flags.showForces; });
  }

  update(0, { play: false, detail: true, showForces: true });

  return {
    group,
    params,
    defaults,
    reset,
    setInitialAngle,
    setTime,
    update,
    stats,
    get time() { return time; },
    theoryHTML: '',
  };
}
