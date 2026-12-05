import { compoundProps, simpleT0, springT0, torsionInertia, torsionT0 } from '../physics.js';

const REQUIRED_LEVEL_FIELDS = ['id', 'order', 'title', 'pendulumId', 'room', 'questions'];

export function validateLevels(levels) {
  if (!Array.isArray(levels) || levels.length === 0) {
    throw new TypeError('At least one game level is required.');
  }
  const ids = new Set();
  const orders = new Set();
  levels.forEach((level) => {
    REQUIRED_LEVEL_FIELDS.forEach((field) => {
      if (!(field in level)) throw new TypeError(`Level is missing required field "${field}".`);
    });
    if (ids.has(level.id) || !Number.isInteger(level.order) || orders.has(level.order)) {
      throw new Error(`Level ids and order values must be unique: "${level.id}".`);
    }
    if (!Array.isArray(level.questions) || level.questions.length < 5) {
      throw new RangeError(`Level "${level.id}" must contain at least five questions.`);
    }
    level.questions.forEach((question) => {
      if (!question.id || !question.type || !question.text || !question.explanation) {
        throw new TypeError(`Level "${level.id}" contains an incomplete question.`);
      }
      if (question.type === 'mcq' && (!Array.isArray(question.options) || question.options.length < 2)) {
        throw new TypeError(`Question "${question.id}" needs at least two answer options.`);
      }
      if (question.type !== 'mcq' && question.calculation !== 'period') {
        throw new TypeError(`Numeric question "${question.id}" needs a supported calculation.`);
      }
      if (!['mcq', 'numeric', 'measure'].includes(question.type)) {
        throw new RangeError(`Question "${question.id}" has unsupported type "${question.type}".`);
      }
    });
    ids.add(level.id);
    orders.add(level.order);
  });
  return [...levels].sort((a, b) => a.order - b.order);
}

export function expectedPeriod(mode, params) {
  if (!params || !Object.values(params).every(Number.isFinite)) {
    throw new TypeError('Pendulum parameters must be finite numbers.');
  }
  if (mode === 'spring') return springT0(params.m, params.k);
  if (mode === 'torsion') return torsionT0(params.k, torsionInertia(params));
  if (mode === 'simple') return simpleT0(params.L, params.g);
  if (mode === 'compound') return compoundProps(params).T0;
  throw new RangeError(`No period calculator is registered for "${mode}".`);
}

export function checkAnswer(question, answer, mode, params) {
  if (question.type === 'mcq') {
    const selected = Number(answer);
    const correct = Number.isInteger(question.correctIndex) && selected === question.correctIndex;
    return { correct, expected: question.correctIndex, explanation: question.explanation };
  }

  const submitted = typeof answer === 'number' ? answer : Number(String(answer).trim().replace(',', '.'));
  const expected = expectedPeriod(mode, params);
  const tolerancePct = question.tolerancePct ?? 5;
  if (!Number.isFinite(submitted) || !(expected > 0) || !(tolerancePct >= 0)) {
    return { correct: false, expected, explanation: question.hint ?? 'أدخل قيمة عددية صحيحة بوحدة الثانية.' };
  }
  const differencePct = Math.abs(submitted - expected) / expected * 100;
  return {
    correct: differencePct <= tolerancePct,
    expected,
    differencePct,
    explanation: question.explanation,
    hint: question.hint,
  };
}

export function createProgressStore(levels, storage) {
  const orderedLevels = validateLevels(levels);
  const storageKey = 'pendulum-lab-game-progress-v1';
  const createInitialState = () => ({ version: 1, unlockedOrder: orderedLevels[0].order, stars: {} });
  let state = createInitialState();

  function persist() {
    storage?.setItem(storageKey, JSON.stringify(state));
  }

  if (storage) {
    const saved = storage.getItem(storageKey);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        const highestOrder = orderedLevels.at(-1).order;
        if (parsed.version === 1 && Number.isInteger(parsed.unlockedOrder)
          && parsed.unlockedOrder >= orderedLevels[0].order
          && parsed.unlockedOrder <= highestOrder
          && parsed.stars && typeof parsed.stars === 'object' && !Array.isArray(parsed.stars)) {
          state = { ...createInitialState(), ...parsed, stars: { ...parsed.stars } };
        }
      } catch {
        state = createInitialState();
      }
    }
  }

  return {
    getState() {
      return { unlockedOrder: state.unlockedOrder, stars: { ...state.stars } };
    },
    isUnlocked(level) {
      return level.order <= state.unlockedOrder;
    },
    complete(level, stars) {
      if (!this.isUnlocked(level)) throw new Error(`Level "${level.id}" is still locked.`);
      if (!Number.isInteger(stars) || stars < 1 || stars > 3) {
        throw new RangeError('Level rewards must be between one and three stars.');
      }
      state.stars[level.id] = Math.max(state.stars[level.id] ?? 0, stars);
      const next = orderedLevels.find((candidate) => candidate.order === level.order + 1);
      if (next) state.unlockedOrder = Math.max(state.unlockedOrder, next.order);
      persist();
      return this.getState();
    },
    reset() {
      state = createInitialState();
      persist();
      return this.getState();
    },
  };
}

export function starsForAttempts(attempts, questionCount) {
  if (!Number.isInteger(attempts) || attempts < questionCount || questionCount < 1) {
    throw new RangeError('Attempts must include at least one answer per question.');
  }
  if (attempts <= questionCount) return 3;
  if (attempts <= questionCount * 2) return 2;
  return 1;
}
