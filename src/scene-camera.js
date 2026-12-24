export function normalizeCameraAction(value) {
  if (typeof value !== 'string') return null;
  const action = value.trim().toLowerCase();
  if (action === '+' || action === 'zoom-in' || action === 'in') return 'zoom-in';
  if (action === '-' || action === 'zoom-out' || action === 'out') return 'zoom-out';
  if (action === 'r' || action === 'fit' || action === 'fit-view') return 'fit';
  if (action === 'front') return 'front';
  if (action === 'side') return 'side';
  if (action === 'top') return 'top';
  return null;
}

export function clampCameraDistance(distance, minimum, maximum) {
  if (!Number.isFinite(distance)) return minimum;
  const safeMinimum = Number.isFinite(minimum) ? minimum : 0;
  const safeMaximum = Number.isFinite(maximum) ? Math.max(safeMinimum, maximum) : Math.max(safeMinimum, distance);
  return Math.min(safeMaximum, Math.max(safeMinimum, distance));
}

export function cameraActionFromKeyboard(event) {
  if (!event || event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return null;
  const target = event.target;
  if (target instanceof HTMLElement
    && (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))) return null;
  return normalizeCameraAction(event.key);
}
