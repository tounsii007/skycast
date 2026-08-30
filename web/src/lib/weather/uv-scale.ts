/**
 * The UV index scale — ONE table, for every surface that bands a UV value.
 *
 * There were three of them. `uv-server`, `UvIndex` and `professional` cut at the WHO breakpoints
 * (3 / 6 / 8 / 11); `units.uvBand` and `copilot-engine.uvKey` cut at `<= 2 / <= 5 / <= 7 / <= 10`.
 * On whole numbers those agree, which is why the drift survived — but Open-Meteo reports UV as a
 * DECIMAL, and there the two disagree across a third of the scale. Measured live 30.08.2026:
 *
 *   Sydney   uv = 2.20  → shown "2"  · fact tile "Low"  · gauge "Moderate"
 *   Dubai    uv = 5.55  → shown "6"  · fact tile "Moderate" · gauge "High"
 *   SãoPaulo uv = 7.20  → shown "7"  · fact tile "High" · gauge "Very high"
 *
 * The second defect was subtler and lived INSIDE the agreeing surfaces: they print
 * `Math.round(uv)` but band the raw value, so Bogotá's uv = 2.65 rendered "UV index 3 — Low"
 * while the WHO scale calls 3 moderate. A reader can only check the band against the number in
 * front of them, so `uvBandIndexOf` bands THAT number — see `decimals` below.
 *
 * The breakpoints are the WHO/WMO Global Solar UV Index (Low 0–2, Moderate 3–5, High 6–7,
 * Very high 8–10, Extreme 11+). They are not ours to reinterpret; nothing here may drift from
 * them without a WHO revision.
 */

/** WHO band keys, ascending. Index into this array is the band index. */
export const UV_BANDS = ["low", "moderate", "high", "veryHigh", "extreme"] as const;
export type UvBand = (typeof UV_BANDS)[number];

/**
 * Lower bound of each band above "low", i.e. the value at which the band CHANGES.
 * `uv < 3` low · `< 6` moderate · `< 8` high · `< 11` very high · else extreme.
 */
export const UV_BAND_BREAKS = [3, 6, 8, 11] as const;

/** Number of bands — the label tables (UV_LABELS, band.* keys) must match this length. */
export const UV_BAND_COUNT = UV_BANDS.length;

/**
 * Band index (0–4) of a UV value AS THE READER SEES IT.
 *
 * `decimals` is the precision the caller PRINTS, and the value is rounded to it before banding,
 * so the badge can never contradict the number beside it. The `/uv-index` view prints one
 * decimal (`decimals: 1`); the gauge and the city fact tile print an integer (the default).
 * Pass `null` to band the raw value — only correct where no number is shown at all.
 */
export function uvBandIndexOf(uv: number | null | undefined, decimals: number | null = 0): 0 | 1 | 2 | 3 | 4 {
  if (uv == null || !Number.isFinite(uv)) return 0;
  const v = decimals == null ? uv : roundTo(uv, decimals);
  let i = 0;
  while (i < UV_BAND_BREAKS.length && v >= UV_BAND_BREAKS[i]) i++;
  return i as 0 | 1 | 2 | 3 | 4;
}

/** Band key of a UV value, or null when there is no value to band. */
export function uvBandOf(uv: number | null | undefined, decimals: number | null = 0): UvBand | null {
  if (uv == null || !Number.isFinite(uv)) return null;
  return UV_BANDS[uvBandIndexOf(uv, decimals)];
}

/** Half-up rounding to `d` decimals, without the float noise of `toFixed` round-tripping. */
function roundTo(v: number, d: number): number {
  const f = 10 ** d;
  return Math.round(v * f) / f;
}
