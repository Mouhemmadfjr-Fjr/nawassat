const STORAGE_KEY = 'pendulum-session-preferences';
const CURRENT_PREFERENCES_VERSION = 2;
const MODES = new Set(['all', 'spring', 'torsion', 'simple', 'compound']);
const PLAYBACK_SPEEDS = new Set([0.25, 0.5, 1, 2]);
const APPEARANCES = new Set(['classic', 'ivory-forest', 'mist-blue', 'midnight-teal']);
const APPEARANCE_SCENE_COLORS = Object.freeze({
  classic: Object.freeze({ background: '#d8ddd3', fog: '#d8ddd3' }),
  'ivory-forest': Object.freeze({ background: '#f1eee5', fog: '#f1eee5' }),
  'mist-blue': Object.freeze({ background: '#e9f1f3', fog: '#e9f1f3' }),
  'midnight-teal': Object.freeze({ background: '#dfe9e8', fog: '#dfe9e8' }),
});
const PARAMETER_KEYS = {
  spring: ['m', 'k', 'Xmax', 'phi'],
  torsion: ['M', 'L', 'm', 'r', 'k', 'rWire', 'LWire', 'thetaMax'],
  simple: ['L', 'm', 'g', 'thetaMax'],
  compound: ['M', 'l', 'f', 'mp', 'r1', 'mp2', 'r2', 'thetaMax'],
};

function defaultPreferences() {
  return { version: CURRENT_PREFERENCES_VERSION, activeMode: 'spring', playbackSpeed: 1, appearance: 'classic', parameters: {} };
}

function normalizePreferences(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return defaultPreferences();

  const sourceVersion = Number.isInteger(value.version) ? value.version : 1;
  const parameters = {};
  Object.entries(PARAMETER_KEYS).forEach(([mode, keys]) => {
    const saved = value.parameters?.[mode];
    if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return;
    const entries = keys
      .filter((key) => Number.isFinite(saved[key]))
      .map((key) => [key, saved[key]]);
    if (entries.length) parameters[mode] = Object.fromEntries(entries);
  });

  if (sourceVersion < 2 && parameters.torsion?.thetaMax === 0.5) {
    parameters.torsion.thetaMax = Math.PI / 2;
  }

  return {
    version: CURRENT_PREFERENCES_VERSION,
    activeMode: MODES.has(value.activeMode) ? value.activeMode : 'spring',
    playbackSpeed: PLAYBACK_SPEEDS.has(value.playbackSpeed) ? value.playbackSpeed : 1,
    appearance: APPEARANCES.has(value.appearance) ? value.appearance : 'classic',
    parameters,
  };
}

export function getAppearanceSceneColors(appearance) {
  return APPEARANCE_SCENE_COLORS[APPEARANCES.has(appearance) ? appearance : 'classic'];
}

export function applyAppearance(appearance, root = globalThis.document?.documentElement) {
  const selectedAppearance = APPEARANCES.has(appearance) ? appearance : 'classic';
  if (root?.dataset) {
    root.dataset.appearance = selectedAppearance;
    const themeColors = {
      classic: '#080808',
      'ivory-forest': '#f5f2e9',
      'mist-blue': '#eef3f6',
      'midnight-teal': '#111e27',
    };
    root.ownerDocument?.querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', themeColors[selectedAppearance]);
    const view = root.ownerDocument?.defaultView;
    if (view?.CustomEvent) {
      view.dispatchEvent(new view.CustomEvent('appearancechange', {
        detail: { appearance: selectedAppearance },
      }));
    }
  }
  return selectedAppearance;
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
    target.setItem(STORAGE_KEY, JSON.stringify(normalizePreferences({
      ...value,
      version: CURRENT_PREFERENCES_VERSION,
    })));
    return true;
  } catch (error) {
    console.error('تعذر حفظ تفضيلات الجلسة.', error);
    return false;
  }
}
