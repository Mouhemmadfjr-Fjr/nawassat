import * as THREE from 'three';
import {
  G,
  SMALL_ANGLE,
  largeAmplitudePeriod,
  simpleObservables,
  stepPendulumRK4,
} from '../physics.js';
import {
  COLORS,
  createArcArrow,
  createDashedLine,
  createForceArrow,
  createGlossMaterial,
  createLabel,
  createMaterial,
  createMetalMaterial,
  createRodBetween,
} from './common.js';

export const simpleDefaults = Object.freeze({ L: 1, m: 0.8, g: G, thetaMax: 0.4 });

export function createSimplePendulum(xStage = 1.9) {
  const params = { ...simpleDefaults };
  const defaults = { ...simpleDefaults };
  const group = new THREE.Group();
  group.position.x = xStage;
  const scale = 1.5;
  const pivotPoint = new THREE.Vector3(0, 2.15, 0);
  let time = 0;
  let numericalState = { theta: params.thetaMax, omega: 0 };

  const frameMaterial = createGlossMaterial('#385348', { roughness: 0.42, metalness: 0.4, clearcoat: 0.45 });
  const beam = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.15, 0.3), frameMaterial);
  beam.position.copy(pivotPoint);
  const anchor = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.08, 24), createMetalMaterial('#71717a', { roughness: 0.28 }));
  anchor.position.copy(pivotPoint);
  anchor.rotation.x = Math.PI / 2;
  const ceilingCable = new THREE.Mesh(
    new THREE.CylinderGeometry(0.015, 0.015, 2.63, 12),
    createMetalMaterial('#94a3b8', { roughness: 0.35 }),
  );
  ceilingCable.position.set(0, 3.465, 0);
  const ceilingPlate = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.18, 0.05, 24),
    createMetalMaterial('#71717a', { roughness: 0.25 }),
  );
  ceilingPlate.position.set(0, 4.75, 0);
  group.add(beam, anchor, ceilingCable, ceilingPlate);

  // Realistic lab bob: a brass cylinder with a tapered bottom and a hook.
  const bob = new THREE.Group();
  const brassMaterial = createMetalMaterial('#d4af37', { roughness: 0.18, metalness: 1 });
  const bobBody = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.18, 32), brassMaterial);
  const bobTip = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.06, 32), brassMaterial);
  bobTip.position.y = -0.12;
  bobTip.rotation.x = Math.PI;
  const bobHook = new THREE.Mesh(new THREE.TorusGeometry(0.025, 0.006, 12, 24), brassMaterial);
  bobHook.position.y = 0.11;
  bob.add(bobBody, bobTip, bobHook);
  group.add(bob);

  const stringMaterial = createMaterial('#475569', { roughness: 0.75, metalness: 0.1 });
  const string = createRodBetween(pivotPoint, pivotPoint.clone().add(new THREE.Vector3(0, -1.5, 0)), 0.005, stringMaterial, 8);
  group.add(string);

  const vertical = createDashedLine([
    pivotPoint.clone().add(new THREE.Vector3(0, -0.08, 0.05)),
    pivotPoint.clone().add(new THREE.Vector3(0, -3.2, 0.05)),
  ]);
  group.add(vertical);
  const path = createDashedLine([
    pivotPoint.clone().add(new THREE.Vector3(0, -scale, 0)),
    pivotPoint.clone().add(new THREE.Vector3(0, -scale, 0)),
  ], { color: COLORS.path, dash: 0.1, gap: 0.1 });
  let pathLength = Number.NaN;
  let pathAmplitude = Number.NaN;
  group.add(path);
  const angleArc = createArcArrow({ radius: 0.56, axis: 'z', color: COLORS.restoring });
  const thetaLabel = createLabel('θ');
  thetaLabel.position.copy(pivotPoint).add(new THREE.Vector3(0.45, -0.28, 0.1));
  const originLabel = createLabel('O');
  originLabel.position.copy(pivotPoint).add(new THREE.Vector3(-0.2, 0.15, 0.1));
  const lengthLabel = createLabel('L', { size: 0.34 });
  group.add(angleArc, thetaLabel, originLabel, lengthLabel);

  const weightArrow = createForceArrow(COLORS.weight);
  const tensionArrow = createForceArrow(COLORS.tension);
  const tangentArrow = createForceArrow(COLORS.restoring, 0.018);
  const normalArrow = createForceArrow(COLORS.equilibrium, 0.018);
  group.add(weightArrow, tensionArrow, tangentArrow, normalArrow);
  const forceLabels = [
    createLabel('W', { color: COLORS.weight }),
    createLabel('T', { color: COLORS.tension }),
    createLabel('Wₜ', { color: COLORS.restoring, size: 0.35 }),
    createLabel('Wₙ', { color: COLORS.equilibrium, size: 0.35 }),
  ];
  forceLabels.forEach((label) => group.add(label));
  group.userData = {
    arrows: { w: weightArrow, T: tensionArrow, wt: tangentArrow, wn: normalArrow },
    bob,
    string,
    pivot: pivotPoint.clone(),
  };

  function getState() {
    return numericalState;
  }

  function stats() {
    const state = getState();
    const observables = simpleObservables({ ...params, ...state });
    const { omega0, T0: period0, tension, tangentWeight, normalWeight } = observables;
    return {
      theta: state.theta,
      omega: state.omega,
      omega0,
      T0: period0,
      Tprime: params.thetaMax > SMALL_ANGLE ? largeAmplitudePeriod(period0, params.thetaMax) : null,
      tension,
      tangentWeight,
      normalWeight,
      bobPosition: new THREE.Vector3(
        scale * params.L * Math.sin(state.theta),
        pivotPoint.y - scale * params.L * Math.cos(state.theta),
        0,
      ),
      stringLength: scale * params.L,
      rows: [
        ['L', params.L, 'm'],
        ['g', params.g, 'm/s²'],
        ['m', params.m, 'kg'],
        ['ω₀', omega0, 'rad/s'],
        ['T₀', period0, 's'],
        ...(params.thetaMax > SMALL_ANGLE ? [['T′₀', largeAmplitudePeriod(period0, params.thetaMax), 's']] : []),
        ['θ', state.theta, 'rad'],
        ['ω', state.omega, 'rad/s'],
        ['T', tension, 'N'],
        ['Wₜ', tangentWeight, 'N'],
      ],
    };
  }

  function reset() {
    time = 0;
    numericalState = { theta: params.thetaMax, omega: 0 };
  }

  // Used by direct dragging: hold the bob at a chosen angle, then release from rest.
  function setInitialAngle(angle) {
    if (!Number.isFinite(angle)) return 0;
    const initialAngle = Math.max(-1.05, Math.min(1.05, angle));
    params.thetaMax = Math.abs(initialAngle);
    time = 0;
    numericalState = { theta: initialAngle, omega: 0 };
    return initialAngle;
  }

  function updatePath(length) {
    if (length === pathLength && params.thetaMax === pathAmplitude) return;
    const pathPoints = [];
    for (let index = 0; index <= 64; index += 1) {
      const angle = -params.thetaMax + 2 * params.thetaMax * index / 64;
      pathPoints.push(pivotPoint.clone().add(new THREE.Vector3(
        length * Math.sin(angle),
        -length * Math.cos(angle),
        0.015,
      )));
    }
    path.setPoints(pathPoints);
    pathLength = length;
    pathAmplitude = params.thetaMax;
  }

  function update(dt, flags) {
    if (flags.play) {
      time += dt;
      const stepCount = Math.max(1, Math.ceil(dt * 120));
      const stepSize = dt / stepCount;
      for (let step = 0; step < stepCount; step += 1) {
        numericalState = stepPendulumRK4(numericalState, params.g / params.L, stepSize);
      }
    }
    if (flags.render === false) return;
    const values = stats();
    const length = params.L * scale;
    const bobPosition = pivotPoint.clone().add(new THREE.Vector3(
      length * Math.sin(values.theta),
      -length * Math.cos(values.theta),
      0,
    ));
    bob.position.copy(bobPosition);
    string.userData.set(pivotPoint, bobPosition);
    updatePath(length);
    angleArc.set(pivotPoint.clone().add(new THREE.Vector3(0, 0, 0.1)), -Math.PI / 2, -Math.PI / 2 + values.theta, 0.56);
    thetaLabel.position.set(
      pivotPoint.x + 0.47 * Math.sin(values.theta / 2),
      pivotPoint.y - 0.42 * Math.cos(values.theta / 2),
      0.16,
    );
    lengthLabel.position.copy(pivotPoint).add(bobPosition).multiplyScalar(0.5).add(new THREE.Vector3(-0.16, 0, 0.16));

    const radial = bobPosition.clone().sub(pivotPoint).normalize();
    const towardPivot = pivotPoint.clone().sub(bobPosition).normalize();
    const tangent = new THREE.Vector3(Math.cos(values.theta), Math.sin(values.theta), 0);
    const forceScale = 1;
    weightArrow.set(bobPosition.clone().add(new THREE.Vector3(0.24, 0, 0.22)), new THREE.Vector3(0, -1, 0), forceScale);
    tensionArrow.set(bobPosition.clone().add(new THREE.Vector3(-0.24, 0, 0.22)), towardPivot, forceScale * Math.abs(values.tension / (params.m * params.g)));
    tangentArrow.set(bobPosition.clone().add(new THREE.Vector3(-0.44, 0, 0.22)), tangent.clone().multiplyScalar(Math.sign(values.tangentWeight)), forceScale * Math.abs(values.tangentWeight / (params.m * params.g)));
    normalArrow.set(bobPosition.clone().add(new THREE.Vector3(0.44, 0, 0.22)), radial.clone().multiplyScalar(Math.sign(values.normalWeight)), forceScale * Math.abs(values.normalWeight / (params.m * params.g)));
    forceLabels[0].position.copy(bobPosition).add(new THREE.Vector3(0.25, -0.48, 0.2));
    forceLabels[1].position.copy(bobPosition).add(towardPivot.multiplyScalar(0.5)).add(new THREE.Vector3(-0.34, 0.18, 0.2));
    forceLabels[2].position.copy(bobPosition).add(new THREE.Vector3(-0.42, -0.16, 0.2));
    forceLabels[3].position.copy(bobPosition).add(radial.multiplyScalar(0.48)).add(new THREE.Vector3(0.12, 0.14, 0.2));

    const detail = flags.detail;
    [vertical, path].forEach((item) => { item.visible = true; });
    [angleArc, thetaLabel, originLabel, lengthLabel].forEach((item) => { item.visible = detail; });
    forceLabels.forEach((item) => { item.visible = detail && flags.showForces; });
    [weightArrow, tensionArrow, tangentArrow, normalArrow]
      .forEach((item) => { item.visible &&= flags.showForces; });
  }

  update(0, { play: false, detail: true, showForces: true });

  return {
    group,
    params,
    defaults,
    reset,
    setInitialAngle,
    update,
    stats,
    get time() { return time; },
    theoryHTML: '<p>θ̈ = −(g/L) sinθ</p><p>θ<sub>max</sub> ≤ 0.24 rad: &nbsp; ω₀ = √(g/L)</p><p>θ<sub>max</sub> &gt; 0.24 rad: &nbsp; T′₀ ≈ T₀(1 + θ<sub>max</sub>²/16)</p>',
  };
}
