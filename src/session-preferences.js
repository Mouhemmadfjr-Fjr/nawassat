const STORAGE_KEY = 'pendulum-session-preferences';
const MODES = new Set(['all', 'spring', 'torsion', 'simple', 'compound']);
const PLAYBACK_SPEEDS = new Set([0.25, 0.5, 1, 2]);
const PARAMETER_KEYS = {
  spring: ['m', 'k', 'Xmax', 'phi'],
  torsion: ['M', 'L', 'm', 'r', 'k', 'thetaMax'],
  simple: ['L', 'm', 'g', 'thetaMax'],
  compound: ['M', 'l', 'f', 'mp', 'r1', 'mp2', 'r2', 'thetaMax'],
};

function defaultPreferences() {
  return { activeMode: 'spring', playbackSpeed: 1, parameters: {} };
}

function normalizePreferences(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return defaultPreferences();

  const parameters = {};
  Object.entries(PARAMETER_KEYS).forEach(([mode, keys]) => {
    const saved = value.parameters?.[mode];
    if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return;
    const entries = keys
      .filter((key) => Number.isFinite(saved[key]))
      .map((key) => [key, saved[key]]);
    if (entries.length) parameters[mode] = Object.fromEntries(entries);
  });

  return {
    activeMode: MODES.has(value.activeMode) ? value.activeMode : 'spring',
    playbackSpeed: PLAYBACK_SPEEDS.has(value.playbackSpeed) ? value.playbackSpeed : 1,
    parameters,
  };
}

export function readSessionPreferences(storage = null) {
  try {
    const target = storage ?? globalThis.localStorage;
    if (!target) throw new Error('Local storage is unavailable.');
    const serialized = target.getItem(STORAGE_KEY);
    if (!serialized) return defaultPreferences();
    return normalizePreferences(JSON.parse(serialized));
  } catch (error) {
    console.error('تعذر قراءة تفضيلات الجلسة المحفوظة.', error);
    return defaultPreferences();
  }
}

export function saveSessionPreferences(value, storage = null) {
  try {
    const target = storage ?? globalThis.localStorage;
    if (!target) throw new Error('Local storage is unavailable.');
    target.setItem(STORAGE_KEY, JSON.stringify(normalizePreferences(value)));
    return true;
  } catch (error) {
    console.error('تعذر حفظ تفضيلات الجلسة.', error);
    return false;
  }
}
