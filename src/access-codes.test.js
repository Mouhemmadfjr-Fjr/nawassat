import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import test from 'node:test';
import { ACCESS_CODE_COUNT, createLocalAccessManager } from './access-codes.js';

const CODE = `N4${'A'.repeat(32)}`;
const CODE_HASH = createHash('sha256').update(CODE).digest('hex');

function createStorage() {
  const values = new Map();
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
  };
}

test('fifty unique access codes are configured', () => {
  assert.equal(ACCESS_CODE_COUNT, 50);
});

test('access codes reject malformed and unknown codes', async () => {
  const manager = createLocalAccessManager({ hashes: [CODE_HASH], storage: createStorage() });
  assert.deepEqual(await manager.redeem('not-a-code'), { status: 'invalid' });
  assert.deepEqual(await manager.redeem(`N4${'B'.repeat(32)}`), { status: 'invalid' });
  assert.equal(manager.isUnlocked(), false);
});

test('a valid code unlocks once and records its local use', async () => {
  const storage = createStorage();
  const manager = createLocalAccessManager({
    hashes: [CODE_HASH],
    storage,
    now: () => '2026-12-09T00:00:00.000Z',
  });

  assert.deepEqual(await manager.redeem(CODE.match(/.{1,4}/g).join('-')), { status: 'unlocked' });
  assert.equal(manager.isUnlocked(), true);
  assert.deepEqual(manager.getUsage(), [
    { id: 1, usageCount: 1, usedAt: '2026-12-09T00:00:00.000Z' },
  ]);
  assert.deepEqual(await manager.redeem(CODE), { status: 'already-unlocked' });
});

test('local unlock and use count survive manager recreation', async () => {
  const storage = createStorage();
  const options = { hashes: [CODE_HASH], storage };
  await createLocalAccessManager(options).redeem(CODE);

  const reloaded = createLocalAccessManager(options);
  assert.equal(reloaded.isUnlocked(), true);
  assert.equal(reloaded.getUsage()[0].usageCount, 1);
  assert.deepEqual(await reloaded.redeem(CODE), { status: 'already-unlocked' });
});

test('corrupt local access history does not break status reads', () => {
  const storage = createStorage();
  storage.setItem('pendulum-lab.access-codes.v1', JSON.stringify({
    unlocked: true,
    usedCodes: [null],
  }));
  const manager = createLocalAccessManager({ hashes: [CODE_HASH], storage });

  assert.equal(manager.isUnlocked(), false);
  assert.deepEqual(manager.getUsage(), [
    { id: 1, usageCount: 0, usedAt: null },
  ]);
});
