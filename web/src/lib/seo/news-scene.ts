// The per-page visual identity of a /weather-news ranking.
//
// Until now every one of the 12,000 news pages rendered the same hero: one heading, one lead, one
// table. A reader arriving at "snow in Iceland" and a reader arriving at "heat in Egypt" saw the
// same page with different words in it, and a reader who visited two topics of the SAME country
// could not tell from a screenshot which one they were on.
//
// This module derives a scene from the two things that actually distinguish those pages, and
// nothing else:
//
//   the METRIC decides the palette and the motif — what is being ranked. Snow falls, rain streaks
//   down, wind streaks across, heat radiates, fog lies in bands, dust hazes. Nineteen metrics,
//   nineteen looks, each built from the SAME theme tokens the rest of the app uses, so the scene
//   tracks light and dark mode without a second palette to maintain.
//
//   the COUNTRY decides the geometry — where it is being ranked. Latitude sets how high the light
//   band sits and how steeply it falls (a sun that barely clears the horizon in Iceland, one
//   overhead in Kenya); the hemisphere mirrors the light direction, because the sun is in the
//   south from Oslo and in the north from Santiago; and the country's own coordinates seed the
//   arrangement so no two countries lay their motif out the same way.
//
// It is a pure function of (metric, country code). No randomness, no clock, no fetch: the same
// page renders the same scene on the server, on the client, and on every rebuild — which is what
// keeps it out of the hydration diff and out of the ISR cache's way.
import type { NewsMetric } from "@/lib/seo/news-metrics";
import { COUNTRIES_STATIC } from "@/lib/seo/countries-static";

/** The shape the motif draws. One per visual family, not one per metric — heat and UV both radiate. */
export type SceneMotif =
  | "rays" // radiating light — heat, feels-like, UV, sunshine, tropical nights
  | "flakes" // settling snow
  | "drops" // falling rain
  | "streaks" // wind driven across the frame
  | "crystals" // frost / wind-chill spikes
  | "bands" // horizontal fog layers
  | "haze" // suspended dust
  | "motes" // pollen and airborne particles
  | "waves" // sea surface
  | "embers" // fire danger
  | "cracks" // drought
  | "bloom"; // humid air, soft and swollen

export interface NewsScene {
  /** Gradient stops for the hero wash. Token refs, so both themes are covered by one definition. */
  from: string;
  to: string;
  /** The metric's signature colour. The chrome reuses it, so the page reads as one piece. */
  accent: string;
  motif: SceneMotif;
  /** 0.20–0.62 — height of the light band. Low at the poles, high at the equator. */
  horizon: number;
  /** −34…34 degrees — light direction, mirrored across the equator. */
  tilt: number;
  /** 0–359 — arrangement seed from the country's own coordinates. */
  seed: number;
  /** 7–22 — how many motif elements the frame carries. */
  density: number;
  /** 42–96 seconds — drift period of the ambient wash. */
  period: number;
}

/** metric → (gradient, accent, motif). The gradient runs from the metric's cool end to its hot end,
 *  which is the same direction its ranking bar already runs, so the hero and the table agree. */
const LOOK: Record<NewsMetric, { from: string; to: string; accent: string; motif: SceneMotif }> = {
  heat:      { from: "var(--color-mod)",     to: "var(--color-bad)",     accent: "var(--color-hot)",      motif: "rays" },
  feels:     { from: "var(--color-warn)",    to: "var(--color-bad)",     accent: "var(--color-warn)",     motif: "rays" },
  warmNight: { from: "var(--color-extreme)", to: "var(--color-hot)",     accent: "var(--color-extreme)",  motif: "rays" },
  sun:       { from: "var(--color-mod)",     to: "var(--color-warn)",    accent: "var(--color-mod)",      motif: "rays" },
  uv:        { from: "var(--color-mod)",     to: "var(--color-extreme)", accent: "var(--color-extreme)",  motif: "rays" },
  cold:      { from: "var(--color-brand-2)", to: "var(--color-cold)",    accent: "var(--color-cold)",     motif: "crystals" },
  frost:     { from: "var(--color-cold)",    to: "var(--color-m-wind)",  accent: "var(--color-cold)",     motif: "crystals" },
  windChill: { from: "var(--color-brand-2)", to: "var(--color-m-wind)",  accent: "var(--color-m-wind)",   motif: "crystals" },
  snow:      { from: "var(--color-m-neutral)", to: "var(--color-cold)",  accent: "var(--color-m-neutral)", motif: "flakes" },
  rain:      { from: "var(--color-info)",    to: "var(--color-brand-2)", accent: "var(--color-info)",     motif: "drops" },
  wind:      { from: "var(--color-teal)",    to: "var(--color-m-wind)",  accent: "var(--color-m-wind)",   motif: "streaks" },
  fog:       { from: "var(--color-m-neutral)", to: "var(--color-ink-dim)", accent: "var(--color-ink-soft)", motif: "bands" },
  dust:      { from: "var(--color-mod)",     to: "var(--color-warn)",    accent: "var(--color-warn)",     motif: "haze" },
  aqi:       { from: "var(--color-good)",    to: "var(--color-bad)",     accent: "var(--color-warn)",     motif: "motes" },
  pollen:    { from: "var(--color-good)",    to: "var(--color-mod)",     accent: "var(--color-good)",     motif: "motes" },
  sea:       { from: "var(--color-teal)",    to: "var(--color-info)",    accent: "var(--color-teal)",     motif: "waves" },
  fire:      { from: "var(--color-warn)",    to: "var(--color-extreme)", accent: "var(--color-bad)",      motif: "embers" },
  drought:   { from: "var(--color-mod)",     to: "var(--color-bad)",     accent: "var(--color-mod)",      motif: "cracks" },
  mugginess: { from: "var(--color-teal)",    to: "var(--color-hot)",     accent: "var(--color-teal)",     motif: "bloom" },
};

/** Just the accent, for the chrome that wants the metric's colour without a whole scene — the rule
 *  under the heading, the leader pill's edge. Kept beside LOOK so the two can never disagree. */
export const METRIC_ACCENT: Record<NewsMetric, string> = Object.fromEntries(
  (Object.keys(LOOK) as NewsMetric[]).map((m) => [m, LOOK[m].accent]),
) as Record<NewsMetric, string>;

/** cc → the country's most-populous place. That is a better anchor than a centroid for this:
 *  it is where the readers of the page are, and it is what the ranking's city pool clusters around. */
const COORD: Record<string, { lat: number; lon: number }> = {};
for (const c of COUNTRIES_STATIC) COORD[c.cc] = { lat: c.lat, lon: c.lon };

/** FNV-1a over the country code and its rounded coordinates. Small, stable, and spread well enough
 *  that neighbouring countries do not land on the same arrangement.
 *
 *  The callers shift this with `>>>`, not `>>`. The hash is unsigned and routinely exceeds 2^31,
 *  where a SIGNED shift turns it negative and `% n` then returns a negative index — which showed up
 *  as a density of −6 elements before the range assertion caught it. */
function hash(cc: string, lat: number, lon: number): number {
  let h = 0x811c9dc5;
  const s = `${cc}|${Math.round(lat * 4)}|${Math.round(lon * 4)}`;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const round2 = (v: number) => Math.round(v * 100) / 100;

/**
 * The scene for one ranking page.
 *
 * `metric` may be omitted for the topic hub, which ranks nothing — it gets the neutral rain look
 * rather than a special case, because the hub is a list of links and the wash is only a backdrop.
 */
export function newsScene(metric: NewsMetric | undefined, cc: string): NewsScene {
  const look = LOOK[metric ?? "rain"];
  const at = COORD[(cc || "").toUpperCase()] ?? { lat: 45, lon: 0 };
  const absLat = Math.min(90, Math.abs(at.lat));
  const h = hash((cc || "XX").toUpperCase(), at.lat, at.lon);

  // The sun's noon elevation falls off with latitude, so the band it lights sits lower the further
  // from the equator you stand. Kept inside 0.20–0.62 so the heading never loses its contrast.
  const horizon = round2(clamp(0.2 + (1 - absLat / 90) * 0.42, 0.2, 0.62));

  // Light comes from the south in the northern hemisphere and from the north in the southern one.
  // The longitude term is a few degrees of jitter, enough that two countries at the same latitude
  // do not cast identical light.
  const tilt = Math.round(clamp((at.lat >= 0 ? 1 : -1) * (14 + absLat * 0.2) + ((h >>> 3) % 11) - 5, -34, 34));

  return {
    ...look,
    horizon,
    tilt,
    seed: h % 360,
    density: 7 + ((h >>> 7) % 16),
    period: 42 + ((h >>> 11) % 55),
  };
}

/** Every motif the renderer must be able to draw. Exported so the component and its test agree. */
export const SCENE_MOTIFS: readonly SceneMotif[] = [
  "rays", "flakes", "drops", "streaks", "crystals", "bands", "haze", "motes", "waves", "embers", "cracks", "bloom",
] as const;
