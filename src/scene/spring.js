import * as THREE from 'three';
import { G, springFresnel, springState, springX0 } from '../physics.js';
import { PENDULUM_VISUAL_GUIDE } from '../pendulum-visual.js';
import {
  COLORS,
  createArcArrow,
  createAxisArrow,
  createDashedLine,
  createDimensionLine,
  createForceArrow,
  createGlossMaterial,
  createHelix,
  createLabel,
  createMaterial,
  createMetalMaterial,
} from './common.js';

function createSegment(color, { opacity = 1, dashed = false } = {}) {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(6), 3));
  const material = dashed
    ? new THREE.LineDashedMaterial({ color, dashSize: 0.06, gapSize: 0.045, transparent: opacity < 1, opacity, depthTest: false })
    : new THREE.LineBasicMaterial({ color, transparent: opacity < 1, opacity, depthTest: false });
  const line = new THREE.Line(geometry, material);
  line.renderOrder = 16;
  line.setEndpoints = (start, end) => {
    const positions = geometry.getAttribute('position');
    positions.setXYZ(0, start.x, start.y, start.z);
    positions.setXYZ(1, end.x, end.y, end.z);
    positions.needsUpdate = true;
    geometry.computeBoundingSphere();
    if (dashed) line.computeLineDistances();
  };
  return line;
}

export const springDefaults = Object.freeze({ m: 2, k: 50, Xmax: 0.1, phi: 0 });

export function createSpringPendulum(xStage = -5.7) {
  const params = { ...springDefaults };
  const defaults = { ...springDefaults };
  const group = new THREE.Group();
  group.position.x = xStage;
  const top = 2.45;
  const naturalLength = 0.3;
  const scale = 3;
  const fresnelScale = 20.25;
  const motionScale = fresnelScale;
  const bodyRadius = () => 0.12 + ((params.m - 0.1) / 1.9) * 0.08;
  let time = 0;
  let helixLength = 0;

  const visual = PENDULUM_VISUAL_GUIDE.spring;
  const frameMaterial = createGlossMaterial(visual.frameColor, { roughness: 0.44, metalness: 0.18, clearcoat: 0.18 });
  const beam = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.12, 0.42), frameMaterial);
  beam.position.set(0, top, 0);
  beam.castShadow = true;
  beam.receiveShadow = true;
  const supportPostLeft = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.34, 0.36), frameMaterial);
  supportPostLeft.position.set(-0.86, top - 0.22, 0);
  const supportPostRight = supportPostLeft.clone();
  supportPostRight.position.x = 0.86;
  const clampBlock = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.18, 0.2), createMetalMaterial('#6e7f86', { roughness: 0.32, metalness: 0.58 }));
  clampBlock.position.set(0, top - 0.15, 0);
  const ceilingAnchor = new THREE.Mesh(
    new THREE.CylinderGeometry(0.04, 0.04, 2.33, 16),
    createMetalMaterial('#7f8a8e', { roughness: 0.34, metalness: 0.45 }),
  );
  ceilingAnchor.position.set(0, 3.615, 0);
  const ceilingPlate = new THREE.Mesh(
    new THREE.CylinderGeometry(0.2, 0.2, 0.06, 28),
    createMetalMaterial('#98a3a0', { roughness: 0.28, metalness: 0.5 }),
  );
  ceilingPlate.position.set(0, 4.75, 0);
  group.add(beam, supportPostLeft, supportPostRight, clampBlock, ceilingAnchor, ceilingPlate);
  const hanger = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.3), createMetalMaterial('#8d9691', { roughness: 0.36 }));
  hanger.position.set(0, top - 0.13, 0);
  group.add(hanger);

  const initialX0 = springX0(params.m, params.k);
  const equilibriumY = top - scale * (naturalLength + initialX0) - bodyRadius();
  const equilibrium = createDashedLine([
    new THREE.Vector3(-0.96, equilibriumY, 0.08),
    new THREE.Vector3(0.96, equilibriumY, 0.08),
  ]);
  group.add(equilibrium);
  const originLabel = createLabel('O', { size: 0.42 });
  originLabel.position.set(0.76, equilibriumY + 0.13, 0.12);
  group.add(originLabel);

  const mass = new THREE.Group();
  const massBody = new THREE.Mesh(
    new THREE.BoxGeometry(2.0, 1.75, 1.5, 4, 4, 4),
    createMetalMaterial(visual.bodyColor, {
      metalness: 0.46,
      roughness: 0.26,
      clearcoat: 0.16,
      clearcoatRoughness: 0.24,
      emissive: visual.bodyColor,
      emissiveIntensity: 0.32,
    }),
  );
  massBody.position.y = -0.12;
  massBody.castShadow = true;
  massBody.receiveShadow = true;
  mass.add(massBody);
  const massCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.84, 0.28, 32),
    createMetalMaterial('#aeb7bc', { roughness: 0.22, metalness: 0.82 }),
  );
  massCap.position.y = 0.66;
  massCap.castShadow = true;
  massCap.receiveShadow = true;
  mass.add(massCap);
  const hookRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.2, 0.045, 14, 28),
    createMetalMaterial('#c7ced2', { roughness: 0.24, metalness: 0.86 }),
  );
  hookRing.position.y = 0.95;
  hookRing.rotation.x = Math.PI / 2;
  hookRing.castShadow = true;
  mass.add(hookRing);
  const massLabel = createLabel('m1', { color: '#f8fafc', size: 0.34 });
  massLabel.position.set(0, 0.08, 0.36);
  mass.add(massLabel);
  mass.userData.bodyMesh = massBody;
  group.add(mass);
  group.userData.body = mass;
  const springPosition = new THREE.Vector3();
  const springMaterial = createMetalMaterial(visual.accentColor, { roughness: 0.32, metalness: 0.72 });
  const helixReferenceLength = 0.8;
  let spring = createHelix(helixReferenceLength, { material: springMaterial });
  group.add(spring);

  const naturalEndY = top - scale * naturalLength;
  const restTick = createDashedLine([
    new THREE.Vector3(-0.23, naturalEndY, 0.04),
    new THREE.Vector3(0.23, naturalEndY, 0.04),
  ], { color: COLORS.path, dash: 0.08, gap: 0.06 });
  group.add(restTick);
  const restDimension = createDimensionLine(
    new THREE.Vector3(0, naturalEndY, 0.08),
    new THREE.Vector3(0, equilibriumY + bodyRadius(), 0.08),
    { label: 'x₀', offset: [1.15, 0, 0] },
  );
  group.add(restDimension);
  const displacementDimension = createDimensionLine(
    new THREE.Vector3(0, equilibriumY, 0.1),
    new THREE.Vector3(0, equilibriumY, 0.1),
    { label: 'x', labelOptions: { bar: true }, offset: [1.15, 0, 0] },
  );
  group.add(displacementDimension);

  const ruler = new THREE.Group();
  const rulerX = -0.78;
  group.add(ruler);
  const amplitudeMarks = new THREE.Group();
  group.add(amplitudeMarks);
  let rulerPositionKey = '';

  function rebuildRuler(currentEquilibriumY) {
    for (const child of ruler.children) {
      child.geometry?.dispose();
      child.material?.dispose();
      if (child.isSprite) child.material.map?.dispose();
    }
    ruler.clear();
    const extent = params.Xmax + 0.03;
    const axisTop = new THREE.Vector3(rulerX, currentEquilibriumY - motionScale * extent, 0.1);
    const axisBottom = new THREE.Vector3(rulerX, currentEquilibriumY + motionScale * extent, 0.1);
    ruler.add(createAxisArrow(axisTop, axisBottom, '#334155'));
    const xPrime = createLabel('x′', { size: 0.34 });
    xPrime.position.set(rulerX + 0.15, axisTop.y, 0.16);
    const x = createLabel('x', { size: 0.34 });
    x.position.set(rulerX + 0.15, axisBottom.y, 0.16);
    ruler.add(xPrime, x);
    for (let centimetre = -Math.ceil(extent * 100); centimetre <= Math.floor(extent * 100); centimetre += 1) {
      const y = currentEquilibriumY + centimetre / 100 * motionScale;
      const major = centimetre % 5 === 0;
      ruler.add(createDashedLine([
        new THREE.Vector3(rulerX, y, 0.11),
        new THREE.Vector3(rulerX + (major ? 0.16 : 0.08), y, 0.11),
      ], { color: '#475569', dash: 2, gap: 0 }));
      if (major) {
        const label = createLabel(`${centimetre}`, { size: 0.32 });
        label.position.set(rulerX - 0.21, y, 0.16);
        ruler.add(label);
      }
    }

    for (const child of amplitudeMarks.children) {
      child.geometry?.dispose();
      child.material?.dispose();
      if (child.isSprite) child.material.map?.dispose();
    }
    amplitudeMarks.clear();
    for (const sign of [-1, 1]) {
      const y = currentEquilibriumY + sign * motionScale * params.Xmax;
      amplitudeMarks.add(createDashedLine([
        new THREE.Vector3(rulerX - 0.07, y, 0.12),
        new THREE.Vector3(rulerX + 0.3, y, 0.12),
      ], { color: COLORS.restoring, dash: 0.07, gap: 0.04 }));
      const label = createLabel(
        sign < 0 ? '−Xₘₐₓ' : '+Xₘₐₓ',
        { color: COLORS.restoring, size: 0.34 },
      );
      label.position.set(rulerX + 0.38, y, 0.15);
      amplitudeMarks.add(label);
    }
    rulerPositionKey = `${currentEquilibriumY}:${params.Xmax}`;
  }

  let fresnelGroup;
  let fresnelItems;
  let fresnelAmplitude = NaN;

  function rebuildFresnel(currentEquilibriumY) {
    if (fresnelGroup) {
      group.remove(fresnelGroup);
      fresnelGroup.traverse((object) => {
        object.geometry?.dispose();
        if (Array.isArray(object.material)) object.material.forEach((material) => material.dispose());
        else object.material?.dispose();
        object.material?.map?.dispose();
      });
    }
    const radius = fresnelScale * params.Xmax;
    const centreX = 2 + radius;
    const centre = new THREE.Vector3(centreX, currentEquilibriumY, 0.06);
    fresnelGroup = new THREE.Group();
    fresnelGroup.name = 'fresnelGroup';

    const disk = new THREE.Mesh(
      new THREE.CircleGeometry(radius, 64),
      new THREE.MeshBasicMaterial({
        color: COLORS.fresnel,
        transparent: true,
        opacity: 0.14,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    );
    disk.position.copy(centre);
    disk.renderOrder = 4;
    fresnelGroup.add(disk);
    const rim = new THREE.Mesh(
      new THREE.RingGeometry(Math.max(0, radius - 0.008), radius, 64),
      new THREE.MeshBasicMaterial({ color: COLORS.fresnel, transparent: true, opacity: 0.8, side: THREE.DoubleSide }),
    );
    rim.position.copy(centre).add(new THREE.Vector3(0, 0, 0.005));
    rim.renderOrder = 5;
    fresnelGroup.add(rim);

    const axis = createAxisArrow(
      new THREE.Vector3(centreX, currentEquilibriumY + 1.3 * radius, 0.075),
      new THREE.Vector3(centreX, currentEquilibriumY - 1.3 * radius, 0.075),
      '#334155',
    );
    fresnelGroup.add(axis);
    const horizontalAxis = createSegment(COLORS.projection, { opacity: 0.45 });
    horizontalAxis.setEndpoints(
      new THREE.Vector3(centreX - radius, currentEquilibriumY, 0.08),
      new THREE.Vector3(centreX + radius, currentEquilibriumY, 0.08),
    );
    fresnelGroup.add(horizontalAxis);
    const originDot = new THREE.Mesh(
      new THREE.SphereGeometry(0.026, 12, 10),
      new THREE.MeshBasicMaterial({ color: '#0f172a' }),
    );
    originDot.position.copy(centre).add(new THREE.Vector3(0, 0, 0.02));
    fresnelGroup.add(originDot);

    const M = new THREE.Mesh(
      new THREE.SphereGeometry(Math.max(0.028, 0.11 * radius), 18, 14),
      new THREE.MeshBasicMaterial({ color: '#dc2626', depthTest: false }),
    );
    const M0 = new THREE.Mesh(
      new THREE.SphereGeometry(Math.max(0.028, 0.09 * radius), 16, 12),
      new THREE.MeshBasicMaterial({ color: '#dc2626', transparent: true, opacity: 0.3, depthTest: false }),
    );
    const P = new THREE.Mesh(
      new THREE.SphereGeometry(0.025, 12, 10),
      new THREE.MeshBasicMaterial({ color: COLORS.amplitude, depthTest: false }),
    );
    fresnelGroup.add(M, M0, P);

    const radial = createForceArrow('#dc2626', 0.018);
    fresnelGroup.add(radial);
    const ghostRadial = createSegment('#dc2626', { opacity: 0.35 });
    fresnelGroup.add(ghostRadial);
    const projection = createSegment(COLORS.projection, { opacity: 0.85, dashed: true });
    const displacement = createSegment(COLORS.amplitude);
    const massProjection = createSegment(COLORS.projection, { opacity: 0.7, dashed: true });
    const positiveProjection = createSegment(COLORS.projection, { opacity: 0.55, dashed: true });
    const negativeProjection = createSegment(COLORS.projection, { opacity: 0.55, dashed: true });
    fresnelGroup.add(projection, displacement, massProjection, positiveProjection, negativeProjection);

    const initialArc = createArcArrow({ radius: 0.4 * radius, color: COLORS.restoring });
    const phaseArc = createArcArrow({ radius: 0.68 * radius, color: COLORS.restoring });
    const rotationArc = createArcArrow({ radius: 0.9 * radius, color: COLORS.restoring });
    fresnelGroup.add(initialArc, phaseArc, rotationArc);

    const centerLabel = createLabel('O', { size: 0.26 });
    const movingLabel = createLabel('M', { color: '#991b1b', size: 0.28 });
    const initialLabel = createLabel('M₀', { color: '#991b1b', size: 0.28 });
    const radiusLabel = createLabel('Xₘₐₓ', { color: '#991b1b', size: 0.30 });
    const initialPhaseLabel = createLabel('φ', { color: '#be185d', size: 0.28 });
    const phaseLabel = createLabel('ω₀t + φ', { color: '#be185d', size: 0.28 });
    const rotationLabel = createLabel('ω₀', { color: '#be185d', size: 0.26 });
    const xLabel = createLabel('x', { color: '#92400e', size: 0.28 });
    const axisXLabel = createLabel('x', { size: 0.26 });
    const xPrimeLabel = createLabel('x′', { size: 0.26 });
    const xBar = createSegment('#eab308');
    const phiBar = createSegment(COLORS.restoring);
    const xNotationBar = createSegment('#a16207');
    const phaseBar = createSegment(COLORS.restoring);
    [centerLabel, movingLabel, initialLabel, radiusLabel, initialPhaseLabel,
      phaseLabel, rotationLabel, xLabel, axisXLabel, xPrimeLabel, xBar, phiBar, xNotationBar, phaseBar]
      .forEach((item) => fresnelGroup.add(item));

    fresnelItems = {
      centreX, radius, M, M0, P, radial, ghostRadial, projection, displacement, massProjection,
      positiveProjection, negativeProjection, initialArc, phaseArc, rotationArc,
      centerLabel, movingLabel, initialLabel, radiusLabel, initialPhaseLabel,
      phaseLabel, rotationLabel, xLabel, axisXLabel, xPrimeLabel, xBar, phiBar, xNotationBar, phaseBar,
    };
    fresnelAmplitude = params.Xmax;
    group.add(fresnelGroup);
    group.userData.fresnel = fresnelGroup;
  }

  function updateFresnel(values, currentEquilibriumY, massY, detail, showFresnel) {
    if (fresnelAmplitude !== params.Xmax) rebuildFresnel(currentEquilibriumY);
    const items = fresnelItems;
    const radius = fresnelScale * params.Xmax;
    const centre = new THREE.Vector3(items.centreX, currentEquilibriumY, 0.06);
    const fresnel = springFresnel({ Xmax: params.Xmax, omega0: values.omega0, phi: params.phi, t: time });
    const movingPoint = new THREE.Vector3(
      items.centreX + fresnelScale * fresnel.uM,
      currentEquilibriumY + fresnelScale * fresnel.wM,
      0.06,
    );
    const initialPhase = springFresnel({ Xmax: params.Xmax, omega0: values.omega0, phi: params.phi, t: 0 });
    const initialPoint = new THREE.Vector3(
      items.centreX + fresnelScale * initialPhase.uM,
      currentEquilibriumY + fresnelScale * initialPhase.wM,
      0.06,
    );
    const projectionPoint = new THREE.Vector3(items.centreX, currentEquilibriumY - fresnelScale * fresnel.xProj, 0.06);
    const massPoint = new THREE.Vector3(0, massY, 0.06);

    items.M.position.copy(movingPoint);
    items.M0.position.copy(initialPoint);
    items.P.position.copy(projectionPoint);
    const projectionOverlapsM = movingPoint.distanceTo(projectionPoint) < 0.005;
    items.P.visible = !projectionOverlapsM;
    items.radial.set(centre, movingPoint.clone().sub(centre), radius);
    items.ghostRadial.setEndpoints(centre, initialPoint);
    items.projection.setEndpoints(movingPoint, projectionPoint);
    items.projection.visible = !projectionOverlapsM;
    items.displacement.setEndpoints(centre, projectionPoint);
    items.massProjection.setEndpoints(projectionPoint, massPoint);
    items.positiveProjection.setEndpoints(
      new THREE.Vector3(items.centreX, currentEquilibriumY - radius, 0.08),
      new THREE.Vector3(rulerX + 0.12, currentEquilibriumY - radius, 0.08),
    );
    items.negativeProjection.setEndpoints(
      new THREE.Vector3(items.centreX, currentEquilibriumY + radius, 0.08),
      new THREE.Vector3(rulerX + 0.12, currentEquilibriumY + radius, 0.08),
    );

    const baseAngle = -Math.PI / 2;
    items.initialArc.set(centre, baseAngle, baseAngle + params.phi, 0.4 * radius, Math.abs(params.phi) > 0.01);
    items.phaseArc.set(centre, baseAngle, baseAngle + fresnel.PhiWrapped, 0.68 * radius, fresnel.PhiWrapped > 0.01);
    const rotationStart = baseAngle + fresnel.PhiWrapped;
    items.rotationArc.set(centre, rotationStart, rotationStart + 0.35, 0.9 * radius, true);

    items.centerLabel.position.copy(centre).add(new THREE.Vector3(-0.18, 0.08, 0.08));
    items.movingLabel.position.copy(movingPoint).add(new THREE.Vector3(0.13, 0.02, 0.05));
    const initialLabelOffset = movingPoint.distanceTo(initialPoint) < radius * 0.05
      ? new THREE.Vector3(-0.5, -0.35, 0.05)
      : new THREE.Vector3(-0.22, -0.13, 0.05);
    items.initialLabel.position.copy(initialPoint).add(initialLabelOffset);
    items.radiusLabel.position.copy(centre).add(new THREE.Vector3(-0.34, -0.17, 0.05));
    items.initialPhaseLabel.position.copy(centre).add(new THREE.Vector3(-0.61, 0.2, 0.08));
    items.phaseLabel.position.copy(centre).add(new THREE.Vector3(0.5, 0.2, 0.08));
    items.rotationLabel.position.copy(centre).add(new THREE.Vector3(0.45, -0.24, 0.08));
    items.xLabel.position.set(items.centreX + 0.15, (centre.y + projectionPoint.y) / 2, 0.14);
    items.axisXLabel.position.set(items.centreX + 0.34, currentEquilibriumY - 1.42 * radius, 0.14);
    items.xPrimeLabel.position.set(items.centreX + 0.34, currentEquilibriumY + 1.42 * radius, 0.14);
    items.xBar.setEndpoints(
      new THREE.Vector3(items.centreX + 0.08, centre.y, 0.13),
      new THREE.Vector3(items.centreX + 0.08, projectionPoint.y, 0.13),
    );
    items.phiBar.setEndpoints(
      items.initialPhaseLabel.position.clone().add(new THREE.Vector3(-0.035, 0.05, 0)),
      items.initialPhaseLabel.position.clone().add(new THREE.Vector3(0.035, 0.05, 0)),
    );
    items.xNotationBar.setEndpoints(
      items.xLabel.position.clone().add(new THREE.Vector3(-0.035, 0.05, 0)),
      items.xLabel.position.clone().add(new THREE.Vector3(0.035, 0.05, 0)),
    );
    items.phaseBar.setEndpoints(
      items.phaseLabel.position.clone().add(new THREE.Vector3(0.12, 0.05, 0)),
      items.phaseLabel.position.clone().add(new THREE.Vector3(0.19, 0.05, 0)),
    );
    fresnelGroup.visible = detail && showFresnel;
  }

  const weightArrow = createForceArrow(COLORS.weight);
  const springArrow = createForceArrow(COLORS.tension);
  const restoringArrow = createForceArrow(COLORS.restoring);
  const springOnBodyArrow = createForceArrow('#111827');
  const applicationPoint = new THREE.Mesh(
    new THREE.SphereGeometry(0.035, 12, 10),
    new THREE.MeshBasicMaterial({ color: '#111827', depthTest: false }),
  );
  applicationPoint.renderOrder = 22;
  const forceCarrier = createDashedLine([
    new THREE.Vector3(0, equilibriumY - 0.6, 0.37),
    new THREE.Vector3(0, equilibriumY + 0.6, 0.37),
  ], { color: '#475569', dash: 0.06, gap: 0.05 });
  const forceConnectors = [COLORS.weight, COLORS.tension, COLORS.restoring, '#111827']
    .map((color) => createSegment(color, { opacity: 0.6 }));
  group.add(weightArrow, springArrow, restoringArrow, springOnBodyArrow, applicationPoint, forceCarrier, ...forceConnectors);
  const forceLabels = [
    createLabel('w', { color: COLORS.weight, size: 0.36, vec: true }),
    createLabel('F', { color: COLORS.tension, size: 0.36, vec: true, sub: 'spring' }),
    createLabel('F', { color: COLORS.restoring, size: 0.36, vec: true, sub: 's' }),
    createLabel('F′', { color: '#111827', size: 0.36, vec: true, sub: 'spring' }),
  ];
  forceLabels.forEach((label) => group.add(label));
  group.userData = {
    arrows: { w: weightArrow, Fs: springArrow, F: restoringArrow, Fsp: springOnBodyArrow },
    forceCarrier,
    applicationPoint,
    forceConnectors,
    body: mass,
    ruler,
    amplitudeMarks,
    equilibrium,
    get spring() { return spring; },
  };

  function equilibriumPosition() {
    const amplitudeClearance = (motionScale - scale) * params.Xmax;
    return top - scale * (naturalLength + springX0(params.m, params.k)) - bodyRadius() - amplitudeClearance;
  }

  function stats() {
    const state = springState({ ...params, t: time });
    const initial = springState({ ...params, t: 0 });
    return {
      ...state,
      velocity: state.v,
      acceleration: state.a,
      springForce: state.Fs,
      restoringForce: state.F,
      weight: params.m * G,
      equilibriumY: equilibriumPosition(),
      centreY: equilibriumPosition() - motionScale * state.x,
      springLength: top - (equilibriumPosition() - motionScale * state.x + bodyRadius()),
      rows: [
        ['m', params.m, 'kg'],
        ['k', params.k, 'N/m'],
        ['x₀', state.x0, 'm'],
        ['ω₀', state.omega0, 'rad/s'],
        ['T₀', state.T0, 's'],
        ['f₀', state.f0, 'Hz'],
        ['φ', state.phi, 'rad'],
        ['ω₀t + φ', state.phase, 'rad'],
        ['x̄(0)', initial.x, 'm'],
        ['v̄(0)', initial.v, 'm/s'],
        ['x', state.x, 'm'],
        ['v', state.v, 'm/s'],
        ['a', state.a, 'm/s²'],
        ['F', state.F, 'N'],
        ['F_spring', state.Fs, 'N'],
        ['Eₖ', state.Ek, 'J'],
        ['Eₚ', state.Ep, 'J'],
        ['E', state.E, 'J'],
      ],
    };
  }

  function reset() {
    time = 0;
  }

  function setTime(nextTime) {
    if (!Number.isFinite(nextTime)) return;
    time = Math.max(0, nextTime);
  }

  // Used by direct dragging: start the motion from rest at a chosen displacement.
  function setInitialDisplacement(displacement) {
    if (!Number.isFinite(displacement)) return 0;
    const clamped = THREE.MathUtils.clamp(displacement, -0.15, 0.15);
    params.Xmax = Math.max(0.02, Math.abs(clamped));
    params.phi = clamped < 0 ? Math.PI : 0;
    time = 0;
    return clamped;
  }

  function update(dt, flags) {
    if (flags.play) time += dt;
    if (flags.render === false) return;
    const values = stats();
    const y = equilibriumPosition() - motionScale * values.x;
    const radius = bodyRadius();
    mass.scale.setScalar(radius);
    mass.position.set(0, y, 0);

    const nextHelixLength = top - (y + radius);
    if (Math.abs(nextHelixLength - helixLength) > 0.002) {
      spring.scale.y = nextHelixLength / helixReferenceLength;
      helixLength = nextHelixLength;
    }
    spring.position.set(0, top, 0);

    const currentEquilibriumY = equilibriumPosition();
    group.userData.equilibriumY = currentEquilibriumY;
    equilibrium.setPoints([
      new THREE.Vector3(-0.96, currentEquilibriumY, 0.08),
      new THREE.Vector3(0.96, currentEquilibriumY, 0.08),
    ]);
    originLabel.position.y = currentEquilibriumY + 0.13;
    restDimension.set(
      new THREE.Vector3(0, top - scale * naturalLength, 0.08),
      new THREE.Vector3(0, currentEquilibriumY + radius, 0.08),
    );
    displacementDimension.set(
      new THREE.Vector3(0, currentEquilibriumY, 0.1),
      new THREE.Vector3(0, y, 0.1),
    );
    const nextRulerPositionKey = `${currentEquilibriumY}:${params.Xmax}`;
    if (nextRulerPositionKey !== rulerPositionKey) rebuildRuler(currentEquilibriumY);
    updateFresnel(values, currentEquilibriumY, y, flags.detail, flags.showFresnel !== false);

    const centre = new THREE.Vector3(0, y, 0.35);
    const weightOrigin = centre.clone().add(new THREE.Vector3(0.78, 0, 0));
    const springOrigin = centre.clone().add(new THREE.Vector3(-0.3, 0, 0));
    const restoringOrigin = centre.clone().add(new THREE.Vector3(0.3, 0, 0));
    const springContact = centre.clone().add(new THREE.Vector3(0, radius, 0));
    const springSign = Math.sign(values.springForce) || 1;
    const weightLength = 0.12 * values.weight;
    const tensionLength = 0.12 * Math.abs(values.springForce);
    const restoringLength = 0.12 * Math.abs(values.restoringForce);
    const restoringSign = Math.sign(values.x);
    weightArrow.set(weightOrigin, new THREE.Vector3(0, -1, 0), weightLength);
    springArrow.set(springOrigin, new THREE.Vector3(0, springSign, 0), tensionLength);
    restoringArrow.set(restoringOrigin, new THREE.Vector3(0, restoringSign, 0), restoringLength);
    springOnBodyArrow.set(springContact, new THREE.Vector3(0, -springSign, 0), tensionLength);
    applicationPoint.position.copy(centre);
    forceCarrier.setPoints([
      centre.clone().add(new THREE.Vector3(0, -Math.max(weightLength, tensionLength, restoringLength) - 0.12, 0)),
      centre.clone().add(new THREE.Vector3(0, Math.max(weightLength, tensionLength, restoringLength) + 0.12, 0)),
    ]);
    forceConnectors[0].setEndpoints(centre, weightOrigin);
    forceConnectors[1].setEndpoints(centre, springOrigin);
    forceConnectors[2].setEndpoints(centre, restoringOrigin);
    forceConnectors[3].setEndpoints(centre, springContact);
    forceLabels[0].position.copy(weightOrigin).add(new THREE.Vector3(0.12, -weightLength - 0.12, 0));
    forceLabels[1].position.copy(springOrigin).add(new THREE.Vector3(-0.32, springSign * (tensionLength + 0.12), 0));
    forceLabels[2].position.copy(restoringOrigin).add(new THREE.Vector3(0.12, restoringSign * (restoringLength + 0.12), 0));
    forceLabels[3].position.copy(springContact).add(new THREE.Vector3(0.12, -tensionLength - 0.12, 0));

    const detail = flags.detail;
    [originLabel, restTick, restDimension, displacementDimension, ruler, amplitudeMarks]
      .forEach((item) => { item.visible = detail; });
    applicationPoint.visible = detail && flags.showForces;
    forceCarrier.visible = detail && flags.showForces;
    forceConnectors.forEach((connector) => { connector.visible = detail && flags.showForces; });
    forceLabels.forEach((label) => { label.visible = detail && flags.showForces; });
    forceLabels[1].visible &&= springArrow.visible;
    forceLabels[2].visible &&= restoringArrow.visible;
    forceLabels[3].visible &&= springOnBodyArrow.visible;
    [weightArrow, springArrow, restoringArrow, springOnBodyArrow]
      .forEach((arrow) => { arrow.visible &&= flags.showForces; });
    displacementDimension.visible &&= Math.abs(values.x) >= 0.003;
    restDimension.set(
      new THREE.Vector3(0, top - scale * naturalLength, 0.08),
      new THREE.Vector3(0, currentEquilibriumY + radius, 0.08),
    );
  }

  update(0, { play: false, detail: true, showForces: true });

  function debug() {
    group.updateMatrixWorld(true);
    const values = stats();
    const localToWorld = (point) => {
      const worldPoint = group.localToWorld(point);
      return { x: worldPoint.x, y: worldPoint.y, z: worldPoint.z };
    };
    const fresnel = springFresnel({ Xmax: params.Xmax, omega0: values.omega0, phi: params.phi, t: time });
    const initial = springFresnel({ Xmax: params.Xmax, omega0: values.omega0, phi: params.phi, t: 0 });
    const centreX = 2 + fresnelScale * params.Xmax;
    return {
      O: localToWorld(new THREE.Vector3(centreX, values.equilibriumY, 0.06)),
      M: localToWorld(new THREE.Vector3(centreX + fresnelScale * fresnel.uM, values.equilibriumY + fresnelScale * fresnel.wM, 0.06)),
      M0: localToWorld(new THREE.Vector3(centreX + fresnelScale * initial.uM, values.equilibriumY + fresnelScale * initial.wM, 0.06)),
      P: localToWorld(new THREE.Vector3(centreX, values.equilibriumY - fresnelScale * fresnel.xProj, 0.06)),
      massCenter: localToWorld(new THREE.Vector3(0, values.centreY, 0)),
      Rf: fresnelScale * params.Xmax,
      PhiWrapped: fresnel.PhiWrapped,
    };
  }

  return {
    group,
    params,
    defaults,
    reset,
    setTime,
    setInitialDisplacement,
    motionScale,
    update,
    stats,
    debug,
    get time() { return time; },
  };
}
