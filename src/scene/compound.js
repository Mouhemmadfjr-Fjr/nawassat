import * as THREE from 'three';
import {
  G,
  SMALL_ANGLE,
  compoundCentreOffset,
  compoundProps,
  compoundReaction,
  largeAmplitudePeriod,
  stepPendulumRK4,
} from '../physics.js';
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
  createPivotBearing,
  createWoodMaterial,
} from './common.js';

export const compoundDefaults = Object.freeze({
  M: 0.8,
  l: 1,
  f: 0.408,
  mp: 0,
  r1: 0.592,
  mp2: 0,
  r2: 0.142,
  thetaMax: 0.2,
});

export function createCompoundPendulum(xStage = 5.7) {
  const params = { ...compoundDefaults };
  const defaults = { ...compoundDefaults };
  const group = new THREE.Group();
  group.position.x = xStage;
  const scale = 2.2;
  const pivotPoint = new THREE.Vector3(0, 2.15, 0);
  let time = 0;
  let numericalState = { theta: params.thetaMax, omega: 0 };
  let initialPhase = 0;
  const properties = () => compoundProps(params);
  const visual = PENDULUM_VISUAL_GUIDE.compound;

  const frameMaterial = createGlossMaterial(visual.frameColor, { roughness: 0.44, metalness: 0.18, clearcoat: 0.18 });
  const beam = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.12, 0.3), frameMaterial);
  beam.position.copy(pivotPoint);
  beam.castShadow = true;
  beam.receiveShadow = true;
  const supportLeft = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.34, 0.24), frameMaterial);
  supportLeft.position.set(-0.82, pivotPoint.y - 0.22, 0);
  supportLeft.castShadow = true;
  supportLeft.receiveShadow = true;
  const supportRight = supportLeft.clone();
  supportRight.position.x = 0.82;
  const ceilingCable = new THREE.Mesh(
    new THREE.CylinderGeometry(0.018, 0.018, 2.6, 12),
    createMetalMaterial('#8b969a', { roughness: 0.35, metalness: 0.55 }),
  );
  ceilingCable.position.set(0, 3.45, 0);
  const ceilingPlate = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.18, 0.06, 24),
    createMetalMaterial('#9aa5a2', { roughness: 0.28, metalness: 0.52 }),
  );
  ceilingPlate.position.set(0, 4.75, 0);
  group.add(beam, supportLeft, supportRight, ceilingCable, ceilingPlate);

  const axis = new THREE.Mesh(
    new THREE.CylinderGeometry(0.09, 0.09, 0.58, 24),
    createMetalMaterial('#3f4a46', { roughness: 0.3 }),
  );
  axis.rotation.x = Math.PI / 2;
  axis.position.copy(pivotPoint);
  const pivotBearing = createPivotBearing({ radius: 0.15, color: visual.frameColor, metalness: 0.64 });
  pivotBearing.position.copy(pivotPoint).add(new THREE.Vector3(0, 0, 0.04));
  group.add(axis, pivotBearing);

  const rotor = new THREE.Group();
  rotor.position.copy(pivotPoint);
  group.add(rotor);
  const rod = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.062, 0.876, 8, 20),
    createWoodMaterial({ roughness: 0.55 }),
  );
  rod.position.y = scale * params.l * (params.f - 0.5);
  rotor.add(rod);
  const endpointMass = new THREE.Mesh(
    new THREE.BoxGeometry(1.8, 1.32, 1.24, 4, 4, 4),
    createMetalMaterial(visual.accentColor, {
      roughness: 0.3,
      metalness: 0.28,
      clearcoat: 0.16,
      clearcoatRoughness: 0.22,
      emissive: visual.accentColor,
      emissiveIntensity: 0.32,
    }),
  );
  endpointMass.castShadow = true;
  endpointMass.receiveShadow = true;
  const endpointMassRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.84, 0.05, 10, 32),
    createMetalMaterial('#d2c8bf', { roughness: 0.24, metalness: 0.78 }),
  );
  endpointMassRing.rotation.x = Math.PI / 2;
  endpointMassRing.position.y = 0.32;
  endpointMass.add(endpointMassRing);
  rotor.add(endpointMass);
  const secondMass = new THREE.Mesh(
    new THREE.BoxGeometry(1.8, 1.32, 1.24, 4, 4, 4),
    createMetalMaterial(visual.bodyColor, {
      roughness: 0.3,
      metalness: 0.28,
      clearcoat: 0.16,
      clearcoatRoughness: 0.22,
      emissive: visual.bodyColor,
      emissiveIntensity: 0.32,
    }),
  );
  secondMass.castShadow = true;
  secondMass.receiveShadow = true;
  const secondMassRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.84, 0.05, 10, 32),
    createMetalMaterial('#d2c8bf', { roughness: 0.24, metalness: 0.78 }),
  );
  secondMassRing.rotation.x = Math.PI / 2;
  secondMassRing.position.y = 0.32;
  secondMass.add(secondMassRing);
  rotor.add(secondMass);
  const firstMassLabel = createLabel('m1', { color: '#f8fafc', size: 0.34 });
  const secondMassLabel = createLabel('m2', { color: '#f8fafc', size: 0.34 });
  rotor.add(firstMassLabel, secondMassLabel);
  const centre = new THREE.Mesh(
    new THREE.SphereGeometry(0.075, 24, 18),
    createMetalMaterial(visual.accentColor, { roughness: 0.36, metalness: 0.38 }),
  );
  rotor.add(centre);
  const centreLabel = createLabel('c', { color: '#b91c1c', size: 0.34 });
  group.add(centreLabel);

  const equilibrium = createDashedLine([
    pivotPoint.clone().add(new THREE.Vector3(0, -0.08, 0.06)),
    pivotPoint.clone().add(new THREE.Vector3(0, -2.9, 0.06)),
  ]);
  group.add(equilibrium);
  const originLabel = createLabel('O');
  originLabel.position.copy(pivotPoint).add(new THREE.Vector3(-0.2, 0.14, 0.12));
  const deltaLabel = createLabel('Δ');
  deltaLabel.position.copy(pivotPoint).add(new THREE.Vector3(0.34, 0.04, 0.26));
  group.add(originLabel, deltaLabel);

  const distanceLine = createDimensionLine(pivotPoint, pivotPoint, { label: 'd', offset: [0.42, 0, 0.12] });
  const leverArm = createDashedLine([
    pivotPoint.clone(),
    pivotPoint.clone(),
  ], { color: COLORS.equilibrium, dash: 0.09, gap: 0.06 });
  const leverLabel = createLabel('d sin θ', { size: 0.3 });
  group.add(distanceLine, leverArm, leverLabel);
  const angleArc = createArcArrow({ radius: 0.52, color: COLORS.restoring });
  const thetaLabel = createLabel('θ');
  group.add(angleArc, thetaLabel);

  const weightArrow = createForceArrow(COLORS.weight);
  const reactionArrow = createForceArrow(COLORS.reaction);
  group.add(weightArrow, reactionArrow);
  const weightLabel = createLabel('w', { color: COLORS.weight });
  const reactionLabel = createLabel('R', { color: COLORS.reaction });
  group.add(weightLabel, reactionLabel);
  group.userData = {
    arrows: { w: weightArrow, R: reactionArrow },
    rotor,
    rod,
    endpointMass,
    secondMass,
    firstMassLabel,
    secondMassLabel,
    centre,
    pivot: pivotPoint.clone(),
  };

  function getState() {
    if (params.thetaMax <= SMALL_ANGLE) {
      const { omega0 } = properties();
      return {
        theta: params.thetaMax * Math.cos(omega0 * time + initialPhase),
        omega: -omega0 * params.thetaMax * Math.sin(omega0 * time + initialPhase),
      };
    }
    return numericalState;
  }

  function stats() {
    const props = properties();
    const state = getState();
    const omega0Sq = props.omega0 ** 2;
    const alpha = params.thetaMax <= SMALL_ANGLE ? -omega0Sq * state.theta : -omega0Sq * Math.sin(state.theta);
    const reaction = compoundReaction({
      m: props.m,
      d: props.d,
      theta: state.theta,
      omega: state.omega,
      alpha,
    });
    const torque = -props.m * G * props.d * Math.sin(state.theta);
    const centreOffset = compoundCentreOffset(props.d, state.theta, scale);
    return {
      ...props,
      theta: state.theta,
      omega: state.omega,
      alpha,
      torque,
      reaction,
      reactionMagnitude: Math.hypot(reaction.Rx, reaction.Ry),
      centrePosition: new THREE.Vector3(
        centreOffset.x,
        pivotPoint.y + centreOffset.y,
        0,
      ),
      rows: [
        ['m', props.m, 'kg'],
        ['d', props.d, 'm'],
        ['I<sub>Δ</sub>', props.I, 'kg·m²'],
        ['ω₀', props.omega0, 'rad/s'],
        ['T₀', props.T0, 's'],
        ['L<sub>eq</sub>', props.Leq, 'm'],
        ['θ', state.theta, 'rad'],
        ['θ̇', state.omega, 'rad/s'],
        ['Γ<sub>w</sub>', torque, 'N·m'],
        ['|R|', Math.hypot(reaction.Rx, reaction.Ry), 'N'],
        ...(params.thetaMax > SMALL_ANGLE ? [['T′₀', largeAmplitudePeriod(props.T0, params.thetaMax), 's']] : []),
      ],
    };
  }

  function reset() {
    time = 0;
    initialPhase = 0;
    numericalState = { theta: params.thetaMax, omega: 0 };
  }

  // Used by direct dragging: hold the rod at a chosen angle, then release from rest.
  function setInitialAngle(angle) {
    if (!Number.isFinite(angle)) return 0;
    const initialAngle = Math.max(-1.05, Math.min(1.05, angle));
    params.thetaMax = Math.abs(initialAngle);
    initialPhase = initialAngle < 0 ? Math.PI : 0;
    time = 0;
    numericalState = { theta: initialAngle, omega: 0 };
    return initialAngle;
  }

  function setTime(nextTime) {
    if (!Number.isFinite(nextTime)) return;
    time = Math.max(0, nextTime);
    if (params.thetaMax <= SMALL_ANGLE) {
      const { omega0 } = properties();
      numericalState = {
        theta: params.thetaMax * Math.cos(omega0 * time + initialPhase),
        omega: -omega0 * params.thetaMax * Math.sin(omega0 * time + initialPhase),
      };
    }
  }

  function update(dt, flags) {
    if (flags.play) {
      time += dt;
      if (params.thetaMax > SMALL_ANGLE) {
        const props = properties();
        numericalState = stepPendulumRK4(numericalState, props.omega0 ** 2, dt);
      }
    }
    if (flags.render === false) return;
    const values = stats();
    // The rotor must follow the computed angle so the compound pendulum visibly swings.
    rotor.rotation.z = values.theta;
    const endRadius = params.mp > 0 ? 0.055 + Math.cbrt(params.mp) * 0.09 : 0;
    rod.scale.y = params.l / compoundDefaults.l;
    rod.position.y = scale * params.l * (params.f - 0.5);
    endpointMass.visible = params.mp > 0;
    endpointMass.scale.setScalar(endRadius);
    endpointMass.position.set(0, -scale * params.r1, 0);
    firstMassLabel.visible = params.mp > 0;
    firstMassLabel.position.set(0, -scale * params.r1 + 0.28 * endRadius, 0.16);
    const secondRadius = params.mp2 > 0 ? 0.055 + Math.cbrt(params.mp2) * 0.09 : 0;
    secondMass.visible = params.mp2 > 0;
    secondMass.scale.setScalar(secondRadius);
    secondMass.position.set(0, -scale * params.r2, 0);
    secondMassLabel.visible = params.mp2 > 0;
    secondMassLabel.position.set(0, -scale * params.r2 + 0.28 * secondRadius, 0.16);

    const centreOffset = compoundCentreOffset(values.d, values.theta, scale);
    const centrePosition = new THREE.Vector3(centreOffset.x, centreOffset.y, 0.11);
    centre.position.set(0, -values.d * scale, 0.08);
    centreLabel.position.set(centrePosition.x + 0.15, pivotPoint.y + centrePosition.y + 0.18, 0.13);
    const worldCentre = pivotPoint.clone().add(centrePosition);
    distanceLine.set(pivotPoint.clone().add(new THREE.Vector3(0, 0, 0.12)), worldCentre);

    const verticalProjection = new THREE.Vector3(pivotPoint.x, worldCentre.y, 0.16);
    leverArm.setPoints([verticalProjection, new THREE.Vector3(worldCentre.x, worldCentre.y, 0.16)]);
    leverLabel.position.copy(verticalProjection).lerp(worldCentre, 0.5).add(new THREE.Vector3(0, 0.06, 0.08));
    angleArc.set(pivotPoint.clone().add(new THREE.Vector3(0, 0, 0.12)), -Math.PI / 2, -Math.PI / 2 + values.theta, 0.52);
    thetaLabel.position.set(
      pivotPoint.x + 0.46 * Math.sin(values.theta / 2),
      pivotPoint.y - 0.43 * Math.cos(values.theta / 2),
      0.15,
    );

    const forceArrowLength = 0.7;
    const weightOrigin = worldCentre.clone().add(new THREE.Vector3(0.28, 0, 0.15));
    weightArrow.set(weightOrigin, new THREE.Vector3(0, -1, 0), forceArrowLength);
    const reactionOrigin = pivotPoint.clone().add(new THREE.Vector3(0.15, 0, 0.2));
    reactionArrow.set(
      reactionOrigin,
      new THREE.Vector3(values.reaction.Rx, values.reaction.Ry, 0),
      forceArrowLength,
    );
    weightLabel.position.copy(weightOrigin).add(new THREE.Vector3(0.1, -forceArrowLength - 0.08, 0));
    reactionLabel.position.copy(reactionOrigin).addScaledVector(
      new THREE.Vector3(values.reaction.Rx, values.reaction.Ry, 0).normalize(),
      forceArrowLength,
    ).add(new THREE.Vector3(0.17, 0.23, 0));

    const detail = flags.detail;
    [equilibrium, centre].forEach((item) => { item.visible = true; });
    [originLabel, deltaLabel, centreLabel, distanceLine, leverArm, leverLabel, angleArc, thetaLabel]
      .forEach((item) => { item.visible = detail; });
    [weightArrow, reactionArrow].forEach((item) => { item.visible &&= flags.showForces; });
    [weightLabel, reactionLabel].forEach((item) => { item.visible = detail && flags.showForces; });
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
    theoryHTML: '<p>ω₀² = mgd/I<sub>Δ</sub></p><p>Γ<sub>w</sub> = −mgd sinθ</p><p>θ<sub>max</sub> ≤ 0.24 rad: &nbsp; T₀ = 2π√(I<sub>Δ</sub>/(mgd))</p>',
  };
}
