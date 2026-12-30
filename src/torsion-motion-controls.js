export const TORSION_ROTATION_SPEEDS = Object.freeze([0.25, 0.5, 1]);

export function nextTorsionRotationSpeed(currentSpeed) {
  const currentIndex = TORSION_ROTATION_SPEEDS.indexOf(currentSpeed);
  return TORSION_ROTATION_SPEEDS[(currentIndex + 1) % TORSION_ROTATION_SPEEDS.length];
}

export function toggleTorsionRotation({ play, torsionRotationPaused }) {
  const isPlaying = Boolean(play && !torsionRotationPaused);
  return {
    play: isPlaying ? Boolean(play) : true,
    torsionRotationPaused: isPlaying,
  };
}

export function isAnimationPlaying({ play, activeMode, torsionRotationPaused }) {
  return Boolean(play && (activeMode !== 'torsion' || !torsionRotationPaused));
}

export function getPlaybackSpeedForMode({ activeMode, playbackSpeed, torsionRotationSpeed }) {
  return activeMode === 'torsion'
    ? torsionRotationSpeed ?? 1
    : playbackSpeed ?? 1;
}
