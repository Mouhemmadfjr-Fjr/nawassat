export function togglePanMode(current) {
  return !Boolean(current);
}

export function getTwoFingerPanDelta(previousTouches, currentTouches) {
  if (!Array.isArray(previousTouches) || !Array.isArray(currentTouches)) return null;
  if (previousTouches.length !== 2 || currentTouches.length !== 2) return null;

  const previousMidpointX = (previousTouches[0].x + previousTouches[1].x) * 0.5;
  const previousMidpointY = (previousTouches[0].y + previousTouches[1].y) * 0.5;
  const currentMidpointX = (currentTouches[0].x + currentTouches[1].x) * 0.5;
  const currentMidpointY = (currentTouches[0].y + currentTouches[1].y) * 0.5;

  return {
    x: currentMidpointX - previousMidpointX,
    y: currentMidpointY - previousMidpointY,
  };
}
