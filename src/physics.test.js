import assert from 'node:assert/strict';
import test from 'node:test';
import {
  G,
  SMALL_ANGLE,
  compoundCentreOffset,
  compoundProps,
  compoundReaction,
  largeAmplitudePeriod,
  rodInertiaCenter,
  simpleObservables,
  simpleT0,
  springEnergyAtX,
  springFresnel,
  springInitial,
  springMaxima,
  springState,
  springPassTimes,
  springPhaseFromInitial,
  springSpeedAtX,
  springTable,
  springOmega0,
  springT0,
  springX0,
  stepPendulumRK4,
  torsionInertia,
  torsionOmega0,
  torsionState,
  torsionWireK,
  torsionT0,
} from './physics.js';

function assertClose(actual, expected, tolerance = 1e-3) {
  if (expected === 0) {
    assert.ok(Math.abs(actual) <= tolerance, `${actual} is not within ${tolerance} of 0`);
    return;
  }
  assert.ok(Math.abs(actual - expected) / Math.abs(expected) <= tolerance, `${actual} is not within ${tolerance * 100}% of ${expected}`);
}

test('spring oscillator properties match the reference values', () => {
  assert.equal(G, 10);
  assert.equal(SMALL_ANGLE, 0.24);
  assertClose(springX0(0.5, 20), 0.25);
  assertClose(springOmega0(0.5, 20), 6.3246);
  assertClose(springT0(0.5, 20), 0.99346);
});

test('spring state keeps the visible displacement and signed forces consistent', () => {
  const initial = springState({ m: 0.5, k: 20, Xmax: 0.08, t: 0 });
  assertClose(initial.x, 0.08, 1e-12);
  assertClose(initial.x0, 0.25, 1e-12);
  assertClose(initial.Fs - 5, Math.abs(initial.F), 1e-12);

  const halfPeriod = springState({ m: 0.5, k: 20, Xmax: 0.08, t: springT0(0.5, 20) / 2 });
  assertClose(halfPeriod.x, -0.08, 1e-12);
  assert.ok(halfPeriod.F > 0);
  assertClose(Math.abs(halfPeriod.Fs - 5), Math.abs(halfPeriod.F), 1e-12);
  assertClose(halfPeriod.E, 0.5 * 20 * 0.08 ** 2, 1e-12);
});

test('spring state applies initial phase and exposes frequency and momentum', () => {
  const state = springState({ m: 2, k: 50, Xmax: 0.1, t: 0.2, phi: Math.PI / 3 });
  const phase = 1 + Math.PI / 3;
  assertClose(state.phase, phase, 1e-12);
  assertClose(state.x, 0.1 * Math.cos(phase), 1e-12);
  assertClose(state.v, -0.5 * Math.sin(phase), 1e-12);
  assertClose(state.p, 2 * state.v, 1e-12);
  assertClose(state.f0, 1 / state.T0, 1e-12);
  assert.equal(springState({ m: 2, k: 50, Xmax: 0.1, t: 0 }).phi, 0);
});

test('spring initial conditions and phase inversion cover all start conditions', () => {
  const Xmax = 0.12;
  const omega0 = springOmega0(0.5, 20);
  for (const phi of [-Math.PI / 2, -Math.PI / 3, 0, Math.PI / 3, Math.PI / 2, Math.PI]) {
    const initial = springInitial({ m: 0.5, k: 20, Xmax, phi });
    const recovered = springPhaseFromInitial({ x0: initial.x, v: initial.v, Xmax });
    const difference = Math.atan2(Math.sin(recovered - phi), Math.cos(recovered - phi));
    assert.ok(Math.abs(difference) < 1e-12, `${recovered} did not recover ${phi}`);
    assertClose(initial.v, -omega0 * Xmax * Math.sin(phi), 1e-12);
  }
  assert.throws(() => springPhaseFromInitial({ x0: 0, v: 0, Xmax }), RangeError);
  assert.throws(() => springPhaseFromInitial({ x0: Xmax, v: 1, Xmax }), RangeError);
});

test('Fresnel coordinates, pass times, and two-period spring table are consistent', () => {
  const fresnel = springFresnel({ Xmax: 0.1, omega0: 2, phi: Math.PI / 3, t: Math.PI / 6 });
  assertClose(fresnel.Phi, 2 * Math.PI / 3, 1e-12);
  assertClose(fresnel.PhiWrapped, fresnel.Phi, 1e-12);
  assertClose(fresnel.uM, 0.1 * Math.sin(fresnel.Phi), 1e-12);
  assertClose(fresnel.wM, -fresnel.xProj, 1e-12);
  const times = springPassTimes({ omega0: 2, phi: Math.PI, count: 3 });
  assert.deepEqual(times, [Math.PI / 4, 3 * Math.PI / 4, 5 * Math.PI / 4]);

  const table = springTable({ m: 2, k: 50, Xmax: 0.1 });
  assert.equal(table.length, 9);
  const normalized = {
    x: [1, 0, -1, 0, 1, 0, -1, 0, 1],
    v: [0, -1, 0, 1, 0, -1, 0, 1, 0],
    a: [-1, 0, 1, 0, -1, 0, 1, 0, -1],
  };
  const omega0 = springOmega0(2, 50);
  table.forEach((column, index) => {
    assertClose(column.t, index * springT0(2, 50) / 4, 1e-12);
    assertClose(column.x / 0.1, normalized.x[index], 1e-12);
    assertClose(column.v / (omega0 * 0.1), normalized.v[index], 1e-12);
    assertClose(column.a / (omega0 ** 2 * 0.1), normalized.a[index], 1e-12);
  });
});

test('spring energy, speed relation, maxima, and application values match the reference', () => {
  const m = 1;
  const Xmax = 0.1;
  const omega0 = Math.PI / 2;
  const k = m * omega0 ** 2;
  const total = 0.5 * k * Xmax ** 2;
  const energyAtThird = springEnergyAtX({ m, k, Xmax, x: Xmax / 3 });
  assertClose(energyAtThird.E, total, 1e-12);
  assertClose(energyAtThird.Ek, 8 / 9 * total, 1e-12);
  assertClose(energyAtThird.Ep, total / 9, 1e-12);
  assertClose(springSpeedAtX({ omega0, Xmax, x: Xmax / 3 }), omega0 * Xmax * Math.sqrt(8 / 9), 1e-12);
  assert.throws(() => springSpeedAtX({ omega0, Xmax, x: 2 * Xmax }), RangeError);
  const maxima = springMaxima({ m, k, Xmax });
  assert.deepEqual(maxima, {
    xMax: Xmax,
    vMax: omega0 * Xmax,
    aMax: omega0 ** 2 * Xmax,
    FMax: k * Xmax,
    pMax: m * omega0 * Xmax,
    EkMax: total,
    EpMax: total,
  });

  assertClose(springT0(2, 50), 2 * Math.PI / 5, 1e-12);
  assertClose(1 / springT0(2, 50), 0.7957747154594768, 1e-12);
  assertClose(springT0(18, 50), 3 * springT0(2, 50), 1e-12);
  assertClose(9.869604401089358 * 1.0132118364233778, 10, 1e-8);
  assertClose(springT0(1, 2 * Math.PI ** 2), Math.SQRT2, 1e-12);
});

test('spring oscillator identities hold across a deterministic sample of phases', () => {
  const m = 0.7;
  const k = 31;
  const Xmax = 0.13;
  const omega0 = springOmega0(m, k);
  for (let index = 0; index < 100; index += 1) {
    const phi = -Math.PI + 2 * Math.PI * index / 99;
    const t = (index * 0.137) % (4 * springT0(m, k));
    const state = springState({ m, k, Xmax, phi, t });
    assertClose(state.v ** 2, omega0 ** 2 * (Xmax ** 2 - state.x ** 2), 1e-10);
    assertClose(state.Ek + state.Ep, 0.5 * k * Xmax ** 2, 1e-10);
    assertClose(m * G - state.Fs, state.F, 1e-10);
    const initial = springInitial({ m, k, Xmax, phi });
    const recovered = springPhaseFromInitial({ x0: initial.x, v: initial.v, Xmax });
    assert.ok(Math.abs(Math.atan2(Math.sin(recovered - phi), Math.cos(recovered - phi))) < 1e-10);
  }
});

test('torsion inertia includes an arbitrary point-mass array', () => {
  const props = torsionState({
    M: 0.3,
    L: 1,
    k: 0.08,
    thetaMax: 0.5,
    t: 0,
    masses: [
      { id: 'm1', m: 0.1, r: 0.2, angle: 0 },
      { id: 'm2', m: 0.2, r: 0.45, angle: Math.PI },
      { id: 'm3', m: 0.05, r: 0.3, angle: Math.PI / 2 },
      { id: 'm4', m: 0.15, r: 0.35, angle: -Math.PI / 2 },
    ],
  });

  assertClose(props.I, 0.3 * 1 ** 2 / 12
    + 0.1 * 0.2 ** 2
    + 0.2 * 0.45 ** 2
    + 0.05 * 0.3 ** 2
    + 0.15 * 0.35 ** 2);
});

test('torsion inertia includes the rod and symmetric point masses', () => {
  assertClose(rodInertiaCenter(0.2, 0.4), 2.6667e-3);
  const inertia = torsionInertia({ M: 0.2, L: 0.4, m: 0.05, r: 0.15 });
  assertClose(inertia, 4.9167e-3);
  assertClose(torsionOmega0(0.06, inertia), 3.4933);
  assertClose(torsionT0(0.06, inertia), 1.7986);
});

test('torsion wire stiffness scales with diameter fourth power and inverse length', () => {
  assert.equal(typeof torsionWireK, 'function');
  const base = torsionWireK({ k: 0.1, rWire: 0.001, LWire: 1, baseR: 0.001, baseL: 1 });
  const doubledDiameter = torsionWireK({ k: 0.1, rWire: 0.002, LWire: 1, baseR: 0.001, baseL: 1 });
  const doubledLength = torsionWireK({ k: 0.1, rWire: 0.001, LWire: 2, baseR: 0.001, baseL: 1 });
  assertClose(base, 0.1, 1e-12);
  assertClose(doubledDiameter, 1.6, 1e-12);
  assertClose(doubledLength, 0.05, 1e-12);
});

test('torsion state conserves energy and restores opposite the angle', () => {
  const inertia = torsionInertia({ M: 0.2, L: 0.4, m: 0.05, r: 0.15 });
  const period = torsionT0(0.06, inertia);
  const thetaMax = 0.6;
  const phases = [0, 0.25, 0.5, 0.75].map((fraction) => (
    torsionState({ M: 0.2, L: 0.4, m: 0.05, r: 0.15, k: 0.06, thetaMax, t: fraction * period })
  ));
  assertClose(phases[0].theta, thetaMax);
  assertClose(phases[0].omega, 0);
  assertClose(phases[1].theta, 0);
  assertClose(phases[1].omega, -phases[1].omega0 * thetaMax);
  assertClose(phases[2].theta, -thetaMax);
  assertClose(phases[2].omega, 0);
  assertClose(phases[3].theta, 0);
  assertClose(phases[3].omega, phases[3].omega0 * thetaMax);
  for (const phase of phases) {
    assert.ok(phase.theta === 0 || Math.sign(phase.torque) === -Math.sign(phase.theta));
    assertClose(phase.E, 0.5 * 0.06 * thetaMax ** 2, 1e-12);
  }
  assertClose(phases[0].T0, torsionState({
    M: 0.2, L: 0.4, m: 0.05, r: 0.15, k: 0.06, thetaMax: 1.2, t: 0,
  }).T0, 1e-12);
});

test('torsion initial phase supports release from either angular extreme', () => {
  const params = {
    M: 0.2, L: 0.4, m: 0.05, r: 0.15, k: 0.06, thetaMax: 0.6, t: 0,
  };
  const positiveExtreme = torsionState({ ...params, phi: 0 });
  const negativeExtreme = torsionState({ ...params, phi: Math.PI });
  assertClose(positiveExtreme.theta, params.thetaMax, 1e-12);
  assertClose(negativeExtreme.theta, -params.thetaMax, 1e-12);
  assertClose(positiveExtreme.omega, 0, 1e-12);
  assertClose(negativeExtreme.omega, 0, 1e-12);

  const quarterPeriod = torsionState({
    ...params,
    phi: Math.PI,
    t: positiveExtreme.T0 / 4,
  });
  assertClose(quarterPeriod.theta, 0, 1e-12);
  assertClose(quarterPeriod.omega, positiveExtreme.omega0 * params.thetaMax, 1e-12);
  assertClose(quarterPeriod.E, positiveExtreme.E, 1e-12);
});

test('small-angle simple-pendulum periods use the configured gravity', () => {
  assert.equal(G, 10);
  assertClose(simpleT0(1.6), 2.5133);
  assertClose(simpleT0(1), 1.9869);
});

test('simple-pendulum tension and weight components match the reference force balance', () => {
  const atBottom = simpleObservables({ L: 0.4, m: 0.1, g: 10, theta: 0, omega: 5 });
  assertClose(atBottom.tension, 2, 1e-12);
  assert.equal(Math.abs(atBottom.tangentWeight), 0);
  assertClose(atBottom.normalWeight, 1, 1e-12);

  const displaced = simpleObservables({ L: 1.6, m: 0.1, g: 10, theta: Math.PI / 3, omega: 0 });
  assertClose(displaced.tension, 0.5, 1e-12);
  assert.ok(displaced.tangentWeight < 0);
  assertClose(displaced.normalWeight, 0.5, 1e-12);
});

test('large-angle period approximation and numerical RK4 period are distinct', () => {
  const length = 1.6;
  const amplitude = Math.PI / 3;
  const omega0 = Math.sqrt(G / length);
  assertClose(largeAmplitudePeriod(simpleT0(length), amplitude), 2.6855);

  const dt = 0.0005;
  let state = { theta: amplitude, omega: 0 };
  let elapsed = 0;
  let quarterPeriod;
  while (quarterPeriod === undefined) {
    const previousTheta = state.theta;
    state = stepPendulumRK4(state, omega0 ** 2, dt);
    elapsed += dt;
    if (previousTheta >= 0 && state.theta < 0) {
      quarterPeriod = elapsed - dt * state.theta / (state.theta - previousTheta);
    }
  }
  assertClose(4 * quarterPeriod, 2.6972, 0.005);
});

test('compound pendulum properties match both required configurations', () => {
  const withoutPointMass = compoundProps({ M: 0.5, l: 0.8, f: 0.1, mp: 0 });
  assertClose(withoutPointMass.d, 0.32);
  assertClose(withoutPointMass.I, 0.077867);
  assertClose(withoutPointMass.T0, 1.3861);
  assertClose(withoutPointMass.Leq, 0.48667);
  assertClose(simpleT0(withoutPointMass.Leq), withoutPointMass.T0);

  const withPointMass = compoundProps({ M: 0.5, l: 0.8, f: 0.1, mp: 0.2 });
  assertClose(withPointMass.m, 0.7);
  assertClose(withPointMass.d, 0.434286);
  assertClose(withPointMass.I, 0.181547);
  assertClose(withPointMass.T0, 1.53546);
  assertClose(withPointMass.Leq, 0.59719);
  assertClose(simpleT0(withPointMass.Leq), withPointMass.T0);
});

test('compound pendulum includes both point-mass positions in its centre and inertia', () => {
  const props = compoundProps({
    M: 0.5,
    l: 0.8,
    f: 0.1,
    mp: 0.2,
    r1: 0.7,
    mp2: 0.1,
    r2: 0.2,
  });

  assertClose(props.m, 0.8);
  assertClose(props.d, 0.4);
  assertClose(props.I, 0.179867);
});

test('compound centre offset follows the rod angle and calculated distance', () => {
  const offset = compoundCentreOffset(0.32, Math.PI / 6, 2.2);
  assertClose(offset.x, 0.352, 1e-12);
  assertClose(offset.y, -0.32 * 2.2 * Math.cos(Math.PI / 6), 1e-12);
});

test('RK4 preserves the undamped pendulum energy over ten periods', () => {
  const amplitude = 0.9;
  const omega0Sq = 2.5;
  const period = 2 * Math.PI / Math.sqrt(omega0Sq);
  const dt = period / 1000;
  const totalSteps = 10_000;
  let state = { theta: amplitude, omega: 0 };
  const energy = ({ theta, omega }) => 0.5 * omega ** 2 + omega0Sq * (1 - Math.cos(theta));
  const initialEnergy = energy(state);

  for (let step = 0; step < totalSteps; step += 1) {
    state = stepPendulumRK4(state, omega0Sq, dt);
  }

  assert.ok(Math.abs(energy(state) - initialEnergy) / initialEnergy < 1e-4);
});

test('compound reaction is returned in world horizontal and vertical components', () => {
  const reaction = compoundReaction({ m: 0.7, d: 0.32, theta: 0, omega: 0, alpha: 0 });
  assert.equal(reaction.Rx, 0);
  assertClose(reaction.Ry, 7);
});
