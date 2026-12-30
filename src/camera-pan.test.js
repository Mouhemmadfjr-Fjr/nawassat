import assert from 'node:assert/strict';
import test from 'node:test';
import { togglePanMode, getTwoFingerPanDelta } from './camera-pan.js';

test('double-click toggles pan mode on and off', () => {
  assert.equal(togglePanMode(false), true);
  assert.equal(togglePanMode(true), false);
});

test('two-finger movement returns the midpoint delta', () => {
  const previous = [{ x: 100, y: 200 }, { x: 180, y: 220 }];
  const current = [{ x: 116, y: 188 }, { x: 192, y: 208 }];

  assert.deepEqual(getTwoFingerPanDelta(previous, current), { x: 14, y: -12 });
});

test('two-finger movement ignores incomplete touch sets', () => {
  assert.equal(getTwoFingerPanDelta([{ x: 10, y: 10 }], [{ x: 12, y: 14 }]), null);
});
