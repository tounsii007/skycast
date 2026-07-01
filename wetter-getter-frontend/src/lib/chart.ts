// Pure chart helpers (no React) — shared by chart components and unit-tested directly.

// Nearest data-point index for a pointer at horizontal ratio r∈[0,1] over `count` points.
export function pointIndex(ratio: number, count: number): number {
  if (count <= 1) return 0;
  const i = Math.round(ratio * (count - 1));
  return Math.max(0, Math.min(count - 1, i));
}
