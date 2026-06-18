/**
 * Smooth a polyline into an SVG path via a Catmull-Rom → cubic-bézier conversion.
 * Shared by the Sparkline (Pro charts) and StatsChart (dashboard) so every curve
 * in the app rounds the same way. `tension` (0–0.5) controls roundness; small
 * keeps the curve hugging the data without overshoot. Endpoints reuse their
 * neighbour as the phantom control point.
 */
export function smoothPath(pts: readonly (readonly [number, number])[], tension = 0.16): string {
  if (pts.length < 2) return pts.length ? `M${pts[0][0].toFixed(2)},${pts[0][1].toFixed(2)}` : "";
  if (pts.length === 2) {
    return `M${pts[0][0].toFixed(2)},${pts[0][1].toFixed(2)} L${pts[1][0].toFixed(2)},${pts[1][1].toFixed(2)}`;
  }
  const k = tension;
  const d: string[] = [`M${pts[0][0].toFixed(2)},${pts[0][1].toFixed(2)}`];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    const c1x = p1[0] + (p2[0] - p0[0]) * k;
    const c1y = p1[1] + (p2[1] - p0[1]) * k;
    const c2x = p2[0] - (p3[0] - p1[0]) * k;
    const c2y = p2[1] - (p3[1] - p1[1]) * k;
    d.push(
      `C${c1x.toFixed(2)},${c1y.toFixed(2)} ${c2x.toFixed(2)},${c2y.toFixed(2)} ${p2[0].toFixed(2)},${p2[1].toFixed(2)}`,
    );
  }
  return d.join(" ");
}
