// Maps a drag point on the horizontal plane into the rotor-local frame so the
// selected mass can travel along the rod (and across the pivot to the other
// side) at any torsion angle, not only when the rod faces the camera.
export function torsionMassSliderTarget(sliderValue = 0, maxRadius = 0.5) {
  const limit = Math.max(0, Number(maxRadius) || 0);
  const value = THREE_SAFE_CLAMP(Number(sliderValue) || 0, -limit, limit);
  if (Math.abs(value) < 1e-9) {
    return { r: 0, angle: 0, x: 0 };
  }
  const side = value >= 0 ? 1 : -1;
  const r = Math.abs(value);
  return { r, angle: side > 0 ? 0 : Math.PI, x: side * r };
}

function THREE_SAFE_CLAMP(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

export function torsionMassDragTarget({
  dx = 0,
  dz = 0,
  theta = 0,
  scale = 4.4,
  maxRadius = 0.5,
  minRadius = 0.02,
} = {}) {
  const cos = Math.cos(theta);
  const sin = Math.sin(theta);
  // rotor.rotation.y = theta sends local +X to world (cos, 0, -sin).
  const localX = dx * cos - dz * sin;
  const limit = Math.max(0, Number(maxRadius) || 0);
  const minimum = Math.min(minRadius, limit);
  const safeScale = Math.max(1e-6, Number(scale) || 4.4);
  const radius = Math.min(limit, Math.max(minimum, Math.abs(localX) / safeScale));
  const side = localX >= 0 ? 1 : -1;
  return {
    localX,
    r: radius,
    angle: side > 0 ? 0 : Math.PI,
    x: side * radius,
  };
}
