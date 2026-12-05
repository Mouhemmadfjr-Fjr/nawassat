import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { BlockRegistry, blocks } from './blocks.js';
import {
  checkAnswer,
  createProgressStore,
  expectedPeriod,
  starsForAttempts,
  validateLevels,
} from './level-manager.js';

const levelFiles = ['level-01.json', 'level-02.json', 'level-03.json', 'level-04.json'];
const levels = validateLevels(levelFiles.map((file) => (
  JSON.parse(readFileSync(new URL(`./levels/${file}`, import.meta.url), 'utf8'))
)));

class MemoryStorage {
  values = new Map();

  getItem(key) {
    return this.values.get(key) ?? null;
  }

  setItem(key, value) {
    this.values.set(key, value);
  }
}

test('all configured game levels are ordered and contain explanatory mixed-format quizzes', () => {
  assert.deepEqual(levels.map(({ order }) => order), [1, 2, 3, 4]);
  levels.forEach((level) => {
    assert.ok(level.questions.length >= 5);
    assert.ok(level.questions.some(({ type }) => type === 'mcq'));
    assert.ok(level.questions.some(({ type }) => type === 'numeric'));
    assert.ok(level.questions.some(({ type }) => type === 'measure'));
    level.questions.forEach(({ explanation }) => assert.ok(explanation.length > 10));
  });
});

test('a level can be added by data alone and invalid or duplicate blocks are rejected', () => {
  const registry = new BlockRegistry();
  const testBlock = registry.register({
    id: 'test-brick',
    name: 'طوب تجريبي',
    atlas: [0, 3],
  });
  assert.equal(registry.get('test-brick'), testBlock);
  assert.throws(() => registry.register({ ...testBlock }), /already registered/);
  assert.throws(() => registry.register({ id: 'invalid', name: 'غير صالح', atlas: [5, 0] }), /invalid atlas/);
  assert.ok(blocks.has('wall'));
});

test('period questions use the current pendulum parameters and apply percentage tolerance', () => {
  const parameters = { L: 1, g: 10, m: 0.8, thetaMax: 0.4 };
  const period = expectedPeriod('simple', parameters);
  const question = { type: 'numeric', calculation: 'period', tolerancePct: 5, explanation: 'شرح' };
  assert.equal(checkAnswer(question, String(period * 1.04), 'simple', parameters).correct, true);
  assert.equal(checkAnswer(question, String(period * 1.06), 'simple', parameters).correct, false);
  assert.equal(checkAnswer({ type: 'mcq', correctIndex: 1, explanation: 'شرح' }, 1, 'simple', parameters).correct, true);
  assert.ok(expectedPeriod('spring', { m: 0.5, k: 200 }) > 0);
  assert.ok(expectedPeriod('torsion', { M: 0.8, L: 1, m: 0.1, r: 0.3, k: 0.2 }) > 0);
  assert.ok(expectedPeriod('compound', { M: 0.8, l: 1, f: 0.408, mp: 0, r1: 0.592, mp2: 0, r2: 0.142 }) > 0);
});

test('progress unlocks only the next level, persists stars, and reset clears saved state', () => {
  const storage = new MemoryStorage();
  const progress = createProgressStore(levels, storage);
  assert.equal(progress.isUnlocked(levels[0]), true);
  assert.equal(progress.isUnlocked(levels[1]), false);
  assert.throws(() => progress.complete(levels[1], 3), /still locked/);

  progress.complete(levels[0], 2);
  assert.equal(progress.isUnlocked(levels[1]), true);
  assert.equal(progress.getState().stars['level-01'], 2);

  const restored = createProgressStore(levels, storage);
  assert.equal(restored.isUnlocked(levels[1]), true);
  assert.equal(restored.getState().stars['level-01'], 2);
  restored.reset();
  assert.equal(restored.isUnlocked(levels[1]), false);
  assert.deepEqual(restored.getState().stars, {});
});

test('star awards require every question to have at least one attempt', () => {
  assert.equal(starsForAttempts(6, 6), 3);
  assert.equal(starsForAttempts(10, 6), 2);
  assert.equal(starsForAttempts(13, 6), 1);
  assert.throws(() => starsForAttempts(4, 6), /at least one answer/);
});

test('corrupt saved progress is ignored and numeric inputs reject non-finite values', () => {
  const storage = new MemoryStorage();
  storage.setItem('pendulum-lab-game-progress-v1', '{broken');
  const progress = createProgressStore(levels, storage);
  assert.equal(progress.isUnlocked(levels[0]), true);
  const question = { type: 'numeric', calculation: 'period', tolerancePct: 5, explanation: 'شرح' };
  assert.equal(checkAnswer(question, 'NaN', 'simple', { L: 1, g: 10 }).correct, false);
});
