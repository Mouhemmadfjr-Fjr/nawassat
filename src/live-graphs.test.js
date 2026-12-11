import assert from 'node:assert/strict';
import test from 'node:test';
import { liveGraphMeasurements, liveGraphSample } from './live-graphs.js';

test('live graphs map each pendulum to displacement and velocity readings', () => {
  assert.deepEqual(liveGraphSample('spring', { x: 0.04, v: -0.2 }, 1.5), {
    mode: 'spring',
    time: 1.5,
    position: 0.04,
    velocity: -0.2,
  });
  assert.deepEqual(liveGraphSample('torsion', { theta: 0.3, angularVelocity: -0.5 }, 2), {
    mode: 'torsion',
    time: 2,
    position: 0.3,
    velocity: -0.5,
  });
});

test('live graphs ignore unknown modes and incomplete readings', () => {
  assert.equal(liveGraphSample('unknown', { x: 1, v: 1 }, 0), null);
  assert.equal(liveGraphSample('simple', { theta: 0.2 }, 0), null);
});

test('live measurement rows include period, frequency, model properties, and energies', () => {
  const rows = liveGraphMeasurements('simple', {
    theta: 0.2,
    omega: -0.3,
    omega0: 3,
    T0: 2,
  }, 0.5, { L: 1.2, m: 0.8, g: 9.81, thetaMax: 0.4 });
  const values = Object.fromEntries(rows.map(([label, value]) => [label, value]));

  assert.equal(values['الدور'], 2);
  assert.equal(values['الكتلة'], 0.8);
  assert.ok(values['الطاقة الحركية'] > 0);
  assert.ok(values['الطاقة الكامنة'] > 0);
  assert.ok(values['التردد'] > 0);
});
