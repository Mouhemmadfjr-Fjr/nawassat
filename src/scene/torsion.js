import * as THREE from 'three';
import { G, torsionState } from '../physics.js';
import { PENDULUM_VISUAL_GUIDE } from '../pendulum-visual.js';
import {
  COLORS,
  createArcArrow,
  createDashedLine,
  createDimensionLine,
  createForceArrow,
  createGlossMaterial,
  createLabel,
  createMaterial,
  createMetalMaterial,
} from './common.js';

export const torsionDefaults = Object.freeze({ M: 0, L: 1, m: 0.2, r: 0.5, k: 0.1, thetaMax: 0.5 });

export function createTorsionPendulum(xStage = -1.9) {
  const params = { ...torsionDefaults };
  const defaults = { ...torsionDefaults };
  const group = new THREE.Group();
  group.position.x = xStage;
  const scale = 4.4;
  const visual = PENDULUM_VISUAL_GUIDE.torsion;
  const ceilingY = 2.45;
  const rotorY = 0.62;
  let time = 0;
  const rodLength = () => scale * params.L;
  const frameMaterial = createGlossMaterial(visual.frameColor, { roughness: 0.44, metalness: 0.18, clearcoat: 0.18 });
  const beam = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.13, 0.3), frameMaterial);
  beam.position.y = ceilingY;
  beam.castShadow = true;
  beam.receiveShadow = true;
  const supportLeft = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.34, 0.24), frameMaterial);
  supportLeft.position.set(-1.05, ceilingY - 0.22, 0);
  supportLeft.castShadow = true;
  supportLeft.receiveShadow = true;
  const supportRight = supportLeft.clone();
  supportRight.position.x = 1.05;
  const clamp = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.12, 24), createMetalMaterial('#8a9592', { roughness: 0.28, metalness: 0.62 }));
  clamp.position.set(0, ceilingY - 0.1, 0);
  const ceilingCable = new THREE.Mesh(
    new THREE.CylinderGeometry(0.018, 0.018, 2.33, 12),
    createMetalMaterial('#8b969a', { roughness: 0.35, metalness: 0.55 }),
  );
  ceilingCable.position.set(0, 3.615, 0);
  const ceilingPlate = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.18, 0.06, 24),
    createMetalMaterial('#9aa5a2', { roughness: 0.28, metalness: 0.52 }),
  );
  ceilingPlate.position.set(0, 4.75, 0);
  group.add(beam, supportLeft, supportRight, clamp, ceilingCable, ceilingPlate);

  const rotor = new THREE.Group();
  rotor.position.y = rotorY;
  group.add(rotor);
  let initialPhase = 0;
  const wireMaterial = createMetalMaterial('#6b7772', { roughness: 0.34 });
  const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, ceilingY - rotorY, 12), wireMaterial);
  wire.position.set(0, (ceilingY + rotorY) / 2, 0);
  group.add(wire);

  const discY = rotorY - 0.24;
  const disc = new THREE.Mesh(
    new THREE.TorusGeometry(1.38, 0.012, 8, 128),
    new THREE.MeshBasicMaterial({ color: COLORS.equilibrium }),
  );
  disc.rotation.x = Math.PI / 2;
  disc.position.y = discY;
  group.add(disc);
  for (let degree = 0; degree < 360; degree += 10) {
    const angle = degree * Math.PI / 180;
    const inner = degree % 30 === 0 ? 1.23 : 1.29;
    const mark = createDashedLine([
      new THREE.Vector3(Math.cos(angle) * inner, discY, -Math.sin(angle) * inner),
      new THREE.Vector3(Math.cos(angle) * 1.36, discY, -Math.sin(angle) * 1.36),
    ], { color: degree === 0 ? COLORS.restoring : COLORS.equilibrium, dash: 2, gap: 0 });
    group.add(mark);
  }
  const axisLine = createDashedLine([
    new THREE.Vector3(0, ceilingY, 0),
    new THREE.Vector3(0, -0.5, 0),
  ]);
  group.add(axisLine);
  const deltaLabel = createLabel('Δ');
  deltaLabel.position.set(0.12, 2.18, 0.08);
  group.add(deltaLabel);

  const rod = new THREE.Mesh(
    new THREE.CylinderGeometry(0.058, 0.058, 1, 24),
    createMetalMaterial('#ac8451', { roughness: 0.35, metalness: 0.82 }),
  );
  rod.rotation.z = Math.PI / 2;
  rod.userData.torsionPart = 'rod';
  rotor.add(rod);
  const massGeometry = new THREE.CylinderGeometry(0.78, 0.84, 0.72, 28);
  const massMaterial = createMetalMaterial(visual.bodyColor, { roughness: 0.3, metalness: 0.28, clearcoat: 0.16, clearcoatRoughness: 0.22 });
  const endMasses = [new THREE.Mesh(massGeometry, massMaterial)];
  const secondMass = new THREE.Mesh(massGeometry.clone(), massMaterial.clone());
  endMasses[0].castShadow = true;
  endMasses[0].receiveShadow = true;
  secondMass.castShadow = true;
  secondMass.receiveShadow = true;
  endMasses[0].userData.torsionPart = 'mass';
  secondMass.userData.torsionPart = 'mass';
  rotor.add(...endMasses, secondMass);
  const spindle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.09, 0.09, 0.13, 16),
    createMetalMaterial('#6b7772', { roughness: 0.34 }),
  );
  rotor.add(spindle);
  const index = new THREE.Mesh(
    new THREE.SphereGeometry(0.055, 14, 12),
    createGlossMaterial(COLORS.restoring, { roughness: 0.38, metalness: 0.05, clearcoat: 0.28, clearcoatRoughness: 0.34 }),
  );
  index.position.set(rodLength() / 2, 0.035, 0);
  rotor.add(index);

  const rodLengthMeasure = createDimensionLine(new THREE.Vector3(-0.5, 0, 0), new THREE.Vector3(0.5, 0, 0), {
    label: 'L',
    labelOptions: { size: 0.4 },
    offset: [0, -0.2, 0.1],
  });
  const leftRadiusMeasure = createDimensionLine(new THREE.Vector3(), new THREE.Vector3(-0.5, 0, 0), {
    label: 'r',
    labelOptions: { size: 0.38 },
    offset: [0, 0.12, 0.12],
  });
  const rightRadiusMeasure = createDimensionLine(new THREE.Vector3(), new THREE.Vector3(0.5, 0, 0), {
    label: 'r',
    labelOptions: { size: 0.38 },
    offset: [0, -0.08, 0.12],
  });
  rotor.add(rodLengthMeasure, leftRadiusMeasure, rightRadiusMeasure);

  const rodMassLabel = createLabel('M', { size: 0.4 });
  const massLabels = [createLabel('m', { size: 0.38 }), createLabel('m', { size: 0.38 })];
  rotor.add(rodMassLabel, ...massLabels);
  const wireConstantLabel = createLabel('k', { size: 0.4 });
  const inertiaLabel = createLabel('IΔ', { size: 0.38 });
  const thetaMaxLabel = createLabel('θₘₐₓ', { size: 0.38 });
  group.add(wireConstantLabel, inertiaLabel, thetaMaxLabel);

  const weightArrow = createForceArrow(COLORS.weight, 0.06);
  const tensionArrow = createForceArrow(COLORS.tension, 0.06);
  const restoringForceArrows = [
    createForceArrow(COLORS.restoring, 0.06),
    createForceArrow(COLORS.restoring, 0.06),
  ];
  group.add(weightArrow, tensionArrow, ...restoringForceArrows);
  const gravityLabel = createLabel('w', { color: COLORS.weight, vec: true });
  const tensionLabel = createLabel('T', { color: COLORS.tension, vec: true });
  const thetaArc = createArcArrow({ radius: 1.05, axis: 'y', color: COLORS.restoring });
  const gammaArc = createArcArrow({ radius: 0.42, axis: 'y', color: COLORS.restoring });
  group.add(gravityLabel, tensionLabel, thetaArc, gammaArc);
  const thetaLabel = createLabel('θ');
  const gammaLabel = createLabel('Γ', { color: COLORS.restoring, vec: true, sub: 'η⃗/Δ' });
  const restoringForceLabel = createLabel('F', { color: COLORS.restoring, vec: true, size: 0.4 });
  const alphaLabel = createLabel('α', { color: COLORS.restoring, size: 0.38 });
  group.add(thetaLabel, gammaLabel, restoringForceLabel, alphaLabel);
  group.userData = {
    arrows: { w: weightArrow, T: tensionArrow, F: restoringForceArrows, Gamma: gammaArc },
    rotor,
    rod,
    masses: [endMasses[0], secondMass],
    equilibrium: axisLine,
    gammaArc,
  };

  function stats() {
    const state = torsionState({ ...params, t: time, phi: initialPhase });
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
      tension: (params.M + 2 * params.m) * G,
      restoringForce: params.L > 0 ? Math.abs(state.torque) / params.L : 0,
      weight: (params.M + 2 * params.m) * G,
      rows: [
        ['I<sub dir="rtl">ساق</sub>', params.M * params.L ** 2 / 12, 'kg·m²'],
        ['I<sub>Δ</sub>', state.I, 'kg·m²'],
        ['k', params.k, 'N·m/rad'],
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
    if (!Number.isFinite(angle)) return 0;
    const initialAngle = Math.max(-1.2, Math.min(1.2, angle));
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
    const values = stats();
    const span = rodLength();
    const supportHalfWidth = Math.max(1.12, span / 2 + 0.38);
    beam.scale.x = supportHalfWidth / 1.3;
    rotor.rotation.y = values.theta;
    rod.scale.y = span;
    for (const [indexNumber, mass] of endMasses.entries()) {
      const direction = indexNumber === 0 ? -1 : 1;
      const radius = 0.06 + Math.cbrt(params.m) * 0.055;
      mass.scale.setScalar(radius);
      mass.position.set(direction * params.r * scale, 0, 0);
      mass.visible = params.m > 0;
    }
    secondMass.position.copy(endMasses[0].position).multiplyScalar(-1);
    secondMass.scale.copy(endMasses[0].scale);
    secondMass.visible = params.m > 0;
    index.position.set(span * 0.5, 0.045, 0);
    rodLengthMeasure.set(new THREE.Vector3(-span / 2, 0, 0), new THREE.Vector3(span / 2, 0, 0));
    leftRadiusMeasure.set(new THREE.Vector3(0, 0, 0), new THREE.Vector3(-params.r * scale, 0, 0));
    rightRadiusMeasure.set(new THREE.Vector3(0, 0, 0), new THREE.Vector3(params.r * scale, 0, 0));
    rodMassLabel.position.set(-0.3, 0.16, 0.12);
    massLabels[0].position.set(-params.r * scale - 0.07, 0.08, 0.12);
    massLabels[1].position.set(params.r * scale + 0.07, 0.08, 0.12);
    wireConstantLabel.position.set(0.12, (ceilingY + rotorY) / 2, 0.06);
    inertiaLabel.position.set(-0.3, rotorY - 0.36, 0.12);
    thetaMaxLabel.position.set(
      1.4 * Math.cos(params.thetaMax),
      discY - 0.03,
      -1.4 * Math.sin(params.thetaMax),
    );

    const forceScale = 0.2 * values.weight;
    const weightPoint = new THREE.Vector3(
      params.r * scale + 0.32,
      rotorY + 0.3,
      0.3,
    );
    const tensionPoint = new THREE.Vector3(-0.55, rotorY + 0.3, 0.3);
    weightArrow.set(weightPoint, new THREE.Vector3(0, -1, 0), forceScale);
    tensionArrow.set(tensionPoint, new THREE.Vector3(0, 1, 0), forceScale);
    gravityLabel.position.copy(weightPoint).add(new THREE.Vector3(0.14, -forceScale - 0.03, 0));
    tensionLabel.position.copy(tensionPoint).add(new THREE.Vector3(-0.14, forceScale + 0.03, 0));
    const restoringTorqueSign = Math.sign(values.torque);
    const forceLength = 0.72 * Math.abs(values.theta) / 1.2;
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
    gammaArc.set(new THREE.Vector3(0, rotorY + 0.45, 0), 0, sign * gammaExtent, 0.42, Math.abs(values.theta) >= 0.01);
    thetaArc.set(new THREE.Vector3(0, discY - 0.03, 0), 0, values.theta, 1.05);
    thetaLabel.position.set(0.78 * Math.cos(values.theta / 2), discY - 0.03, -0.78 * Math.sin(values.theta / 2));
    gammaLabel.position.set(0.38, rotorY + 0.6, 0.08);

    const detail = flags.detail;
    [axisLine, disc].forEach((item) => { item.visible = true; });
    [deltaLabel, thetaArc, thetaLabel, thetaMaxLabel, rodLengthMeasure, leftRadiusMeasure, rightRadiusMeasure,
      rodMassLabel, wireConstantLabel, inertiaLabel].forEach((item) => { item.visible = detail; });
    massLabels.forEach((label) => { label.visible = detail && params.m > 0; });
    gammaArc.visible = flags.showForces && Math.abs(values.theta) >= 0.01;
    gammaLabel.visible = detail && gammaArc.visible;
    alphaLabel.visible = detail && flags.showForces && gammaArc.visible;
    restoringForceArrows.forEach((arrow) => { arrow.visible &&= detail && flags.showForces; });
    restoringForceLabel.visible = detail && flags.showForces && restoringForceArrows.some((arrow) => arrow.visible);
    [weightArrow, tensionArrow, gravityLabel, tensionLabel].forEach((item) => { item.visible &&= flags.showForces && (item.isSprite ? detail : true); });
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
