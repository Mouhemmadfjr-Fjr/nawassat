export const G = 10;
export const SMALL_ANGLE = 0.24;

export function springOmega0(m, k) {
  return Math.sqrt(k / m);
}

export function springT0(m, k) {
  return 2 * Math.PI * Math.sqrt(m / k);
}

export function springX0(m, k) {
  return m * G / k;
}

export function springState({ m, k, Xmax, t, phi = 0 }) {
  const omega0 = springOmega0(m, k);
  const x0 = springX0(m, k);
  const phase = omega0 * t + phi;
  const x = Xmax * Math.cos(phase);
  const v = -omega0 * Xmax * Math.sin(phase);
  const a = -(omega0 ** 2) * x;
  const Fs = k * (x0 + x);
  const F = -k * x;
  const Ek = 0.5 * m * v ** 2;
  const Ep = 0.5 * k * x ** 2;
  const T0 = springT0(m, k);

  return {
    x0,
    omega0,
    T0,
    f0: 1 / T0,
    phi,
    phase,
    x,
    v,
    a,
    p: m * v,
    Fs,
    F,
    Ek,
    Ep,
    E: Ek + Ep,
  };
}

export function springInitial({ m, k, Xmax, phi }) {
  const omega0 = springOmega0(m, k);
  return {
    x: Xmax * Math.cos(phi),
    v: -omega0 * Xmax * Math.sin(phi),
  };
}

export function springPhaseFromInitial({ x0, v, Xmax }) {
  if (!(Xmax > 0) || !Number.isFinite(x0) || !Number.isFinite(v)) {
    throw new RangeError('Spring initial conditions require finite values and Xmax > 0.');
  }
  const ratio = Math.max(-1, Math.min(1, x0 / Xmax));
  const magnitude = Math.acos(ratio);
  const isZeroVelocity = Math.abs(v) <= Number.EPSILON * 8 * Math.max(1, Math.abs(v));
  if (isZeroVelocity) {
    if (ratio !== 1 && ratio !== -1) {
      throw new RangeError('Zero initial velocity is possible only at an extreme position.');
    }
    return ratio > 0 ? 0 : Math.PI;
  }
  if (Math.abs(ratio) === 1) {
    throw new RangeError('A nonzero initial velocity is impossible at an extreme position.');
  }
  return v > 0 ? -magnitude : magnitude;
}

export function springFresnel({ Xmax, omega0, phi, t }) {
  const Phi = omega0 * t + phi;
  const PhiWrapped = ((Phi % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
  return {
    Phi,
    PhiWrapped,
    uM: Xmax * Math.sin(Phi),
    wM: -Xmax * Math.cos(Phi),
    xProj: Xmax * Math.cos(Phi),
  };
}

export function springPassTimes({ omega0, phi, count }) {
  if (!(omega0 > 0) || !Number.isInteger(count) || count < 0) {
    throw new RangeError('Spring pass times require omega0 > 0 and a nonnegative integer count.');
  }
  const times = [];
  let k = 0;
  while (times.length < count) {
    const time = (Math.PI / 2 - phi + k * Math.PI) / omega0;
    if (time >= 0) times.push(time);
    k += 1;
  }
  return times;
}

export function springTable({ m, k, Xmax, phi = 0 }) {
  const T0 = springT0(m, k);
  return Array.from({ length: 9 }, (_, index) => {
    const t = index * T0 / 4;
    return {
      k: index,
      t,
      ...springState({ m, k, Xmax, phi, t }),
    };
  });
}

export function springEnergyAtX({ m, k, Xmax, x }) {
  return {
    Ek: 0.5 * k * (Xmax ** 2 - x ** 2),
    Ep: 0.5 * k * x ** 2,
    E: 0.5 * k * Xmax ** 2,
  };
}

export function springSpeedAtX({ omega0, Xmax, x }) {
  const radicand = Xmax ** 2 - x ** 2;
  if (radicand < 0) {
    throw new RangeError('Spring displacement cannot exceed its amplitude.');
  }
  return omega0 * Math.sqrt(radicand);
}

export function springMaxima({ m, k, Xmax }) {
  const omega0 = springOmega0(m, k);
  const energy = 0.5 * k * Xmax ** 2;
  return {
    xMax: Xmax,
    vMax: omega0 * Xmax,
    aMax: omega0 ** 2 * Xmax,
    FMax: k * Xmax,
    pMax: m * omega0 * Xmax,
    EkMax: energy,
    EpMax: energy,
  };
}

export function rodInertiaCenter(M, L) {
  return M * L ** 2 / 12;
}

export function torsionInertia({ M, L, m = 0, r = 0, masses }) {
  const pointMasses = Array.isArray(masses)
    ? masses.filter((mass) => mass && mass.m > 0)
    : [
        m > 0 ? { m, r } : null,
        m > 0 ? { m, r } : null,
      ].filter(Boolean);

  return rodInertiaCenter(M, L)
    + pointMasses.reduce((sum, mass) => sum + mass.m * mass.r ** 2, 0);
}

export function torsionOmega0(k, I) {
  return Math.sqrt(k / I);
}

export function torsionT0(k, I) {
  return 2 * Math.PI * Math.sqrt(I / k);
}

export function torsionWireK({ k, rWire, LWire, baseR = rWire, baseL = LWire }) {
  const baseConstant = Number(k);
  const radius = Number(rWire);
  const length = Number(LWire);
  const referenceRadius = Number(baseR);
  const referenceLength = Number(baseL);
  if (![baseConstant, radius, length, referenceRadius, referenceLength].every(Number.isFinite)
    || baseConstant <= 0 || radius <= 0 || length <= 0
    || referenceRadius <= 0 || referenceLength <= 0) {
    throw new RangeError('torsion wire stiffness requires positive finite dimensions');
  }
  return baseConstant * (radius / referenceRadius) ** 4 * (referenceLength / length);
}

export function torsionState({ M, L, m, r, k, thetaMax, t, phi = 0, masses, rWire, LWire, baseR, baseL }) {
  const I = torsionInertia({ M, L, m, r, masses });
  const effectiveK = rWire != null && LWire != null
    ? torsionWireK({ k, rWire, LWire, baseR, baseL })
    : k;
  const omega0 = torsionOmega0(effectiveK, I);
  const phase = omega0 * t + phi;
  const theta = thetaMax * Math.cos(phase);
  const omega = -omega0 * thetaMax * Math.sin(phase);
  const alpha = -(omega0 ** 2) * theta;
  const torque = -effectiveK * theta;
  const Ep = 0.5 * effectiveK * theta ** 2;
  const Ek = 0.5 * I * omega ** 2;

  return {
    I,
    k: effectiveK,
    omega0,
    T0: torsionT0(k, I),
    phase,
    theta,
    omega,
    alpha,
    torque,
    Ep,
    Ek,
    E: Ep + Ek,
  };
}

export function simpleOmega0(L, g = G) {
  return Math.sqrt(g / L);
}

export function simpleT0(L, g = G) {
  return 2 * Math.PI * Math.sqrt(L / g);
}

export function simpleObservables({ L, m, g, theta, omega }) {
  return {
    omega0: simpleOmega0(L, g),
    T0: simpleT0(L, g),
    tension: m * (g * Math.cos(theta) + L * omega ** 2),
    tangentWeight: -m * g * Math.sin(theta),
    normalWeight: m * g * Math.cos(theta),
  };
}

export function compoundProps({
  M,
  l,
  f,
  mp = 0,
  r1 = l * (1 - f),
  mp2 = 0,
  r2 = l * (0.55 - f),
}) {
  const yRod = l / 2 - f * l;
  const m = M + mp + mp2;
  const d = (M * yRod + mp * r1 + mp2 * r2) / m;
  const I = rodInertiaCenter(M, l) + M * yRod ** 2
    + mp * r1 ** 2 + mp2 * r2 ** 2;
  const omega0 = Math.sqrt(m * G * d / I);
  const T0 = 2 * Math.PI * Math.sqrt(I / (m * G * d));
  const Leq = I / (m * d);

  return { m, d, I, omega0, T0, Leq };
}

export function compoundCentreOffset(d, theta, scale = 1) {
  return {
    x: scale * d * Math.sin(theta),
    y: -scale * d * Math.cos(theta),
  };
}

export function largeAmplitudePeriod(T0, thetaMax) {
  return T0 * (1 + thetaMax ** 2 / 16);
}

export function stepPendulumRK4({ theta, omega }, omega0Sq, dt) {
  const acceleration = (angle) => -omega0Sq * Math.sin(angle);
  const k1Theta = omega;
  const k1Omega = acceleration(theta);
  const k2Theta = omega + k1Omega * dt / 2;
  const k2Omega = acceleration(theta + k1Theta * dt / 2);
  const k3Theta = omega + k2Omega * dt / 2;
  const k3Omega = acceleration(theta + k2Theta * dt / 2);
  const k4Theta = omega + k3Omega * dt;
  const k4Omega = acceleration(theta + k3Theta * dt);

  return {
    theta: theta + dt * (k1Theta + 2 * k2Theta + 2 * k3Theta + k4Theta) / 6,
    omega: omega + dt * (k1Omega + 2 * k2Omega + 2 * k3Omega + k4Omega) / 6,
  };
}

export function compoundReaction({ m, d, theta, omega, alpha }) {
  const accelerationX = d * (alpha * Math.cos(theta) - omega ** 2 * Math.sin(theta));
  const accelerationY = d * (alpha * Math.sin(theta) + omega ** 2 * Math.cos(theta));
  return {
    Rx: m * accelerationX,
    Ry: m * accelerationY + m * G,
  };
}
