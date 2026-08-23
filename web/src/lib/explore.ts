// Travel-destination ranking by today's live weather — the frontend twin of the
import { SKIP_DETAIL_PRERENDER } from "@/lib/build-flags";
import { tempPenalty } from "@/lib/travel";
import { OM, applyOpenMeteoKey } from "@/app/api/_upstream";
// backend `/explore` endpoint (ExploreService). Same curated lists + same scoring
// formulas, so the local Open-Meteo fallback matches the Spring backend. The pure
// scorers are unit-tested in explore.test.ts.

export type ExploreCategory = "cities" | "beaches" | "ski";
export const EXPLORE_CATEGORIES: ExploreCategory[] = ["cities", "beaches", "ski"];

export interface RankedDestination {
  name: string;
  country: string;
  countryCode: string;
  lat: number;
  lon: number;
  temperature: number;
  tempMax: number;
  tempMin: number;
  weatherCode: number;
  isDay: boolean;
  precipProbMax: number;
  windSpeed: number;
  score: number;
  scoreLabel: string;
  blurb: string | null;
}

interface Dest { name: string; country: string; cc: string; lat: number; lon: number; blurb: string | null }
const D = (name: string, country: string, cc: string, lat: number, lon: number, blurb: string | null = null): Dest =>
  ({ name, country, cc, lat, lon, blurb });

// Curated destination lists mirror the backend's ExploreService exactly.
const CITIES: Dest[] = [
  D("Lisbon", "Portugal", "PT", 38.7223, -9.1393),
  D("Barcelona", "Spain", "ES", 41.3874, 2.1686),
  D("Rome", "Italy", "IT", 41.9028, 12.4964),
  D("Athens", "Greece", "GR", 37.9838, 23.7275),
  D("Dubai", "UAE", "AE", 25.2048, 55.2708),
  D("Cape Town", "South Africa", "ZA", -33.9249, 18.4241),
  D("Sydney", "Australia", "AU", -33.8688, 151.2093),
  D("Tokyo", "Japan", "JP", 35.6762, 139.6503),
  D("Singapore", "Singapore", "SG", 1.3521, 103.8198),
  D("Marrakesh", "Morocco", "MA", 31.6295, -7.9811),
  D("Los Angeles", "USA", "US", 34.0522, -118.2437),
  D("Paris", "France", "FR", 48.8566, 2.3522),
];

const BEACHES: Dest[] = [
  D("Maldives", "Maldives", "MV", 3.2028, 73.2207, "Turquoise atolls"),
  D("Algarve", "Portugal", "PT", 37.0179, -7.9304, "Golden cliffs"),
  D("Mykonos", "Greece", "GR", 37.4467, 25.3289, "Aegean blue"),
  D("Maui", "USA", "US", 20.7984, -156.3319, "Pacific surf"),
  D("Phuket", "Thailand", "TH", 7.8804, 98.3923, "Andaman coast"),
  D("Tulum", "Mexico", "MX", 20.2114, -87.4654, "Caribbean sand"),
  D("Gold Coast", "Australia", "AU", -28.0167, 153.4, "Surfers paradise"),
  D("Zanzibar", "Tanzania", "TZ", -6.1659, 39.2026, "Spice island"),
];

const SKI: Dest[] = [
  D("Zermatt", "Switzerland", "CH", 46.0207, 7.7491, "Matterhorn"),
  D("Chamonix", "France", "FR", 45.9237, 6.8694, "Mont Blanc"),
  D("St. Anton", "Austria", "AT", 47.13, 10.2641, "Arlberg powder"),
  D("Aspen", "USA", "US", 39.1911, -106.8175, "Rocky Mountain"),
  D("Whistler", "Canada", "CA", 50.1163, -122.9574, "Coast Mountains"),
  D("Niseko", "Japan", "JP", 42.8048, 140.6874, "Hokkaido powder"),
  D("Val Thorens", "France", "FR", 45.2976, 6.5807, "High altitude"),
  D("Cortina", "Italy", "IT", 46.5405, 12.1357, "Dolomites"),
];

const LISTS: Record<ExploreCategory, Dest[]> = { cities: CITIES, beaches: BEACHES, ski: SKI };

// WMO code → the coarse kind the scorers switch on (mirrors WeatherCodes.kind on the backend).
type ScoreKind = "thunder" | "rain" | "snow" | "drizzle" | "fog" | "clear" | "partly" | "cloudy";
export function kindForScore(code: number): ScoreKind {
  if (code >= 95) return "thunder";
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return "snow";
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) return "rain";
  if (code >= 51 && code <= 57) return "drizzle";
  if (code === 45 || code === 48) return "fog";
  if (code === 0 || code === 1) return "clear";
  if (code === 2) return "partly";
  return "cloudy"; // 3 (overcast) + anything unmapped
}

const clamp = (s: number) => Math.round(Math.max(0, Math.min(100, s)));

export function comfortScore(r: RankedDestination): number {
  let s = 100;
  s -= tempPenalty(r.temperature);
  s -= r.precipProbMax * 0.4;
  s += ({ thunder: -30, rain: -18, snow: -16, drizzle: -10, fog: -10, clear: 6 } as Record<ScoreKind, number>)[kindForScore(r.weatherCode)] ?? 0;
  if (r.windSpeed > 35) s -= 12;
  return clamp(s);
}

export function beachScore(r: RankedDestination): number {
  let s = 100;
  if (r.tempMax < 22) s -= (22 - r.tempMax) * 5;
  else if (r.tempMax > 34) s -= (r.tempMax - 34) * 3;
  s -= r.precipProbMax * 0.5;
  s += ({ clear: 8, rain: -35, thunder: -35, cloudy: -8 } as Record<ScoreKind, number>)[kindForScore(r.weatherCode)] ?? 0;
  if (r.windSpeed > 30) s -= 12;
  return clamp(s);
}

export function skiScore(r: RankedDestination): number {
  let s = 60;
  if (r.tempMax <= 0) s += 25;
  else if (r.tempMax <= 3) s += 12;
  else if (r.tempMax > 8) s -= (r.tempMax - 8) * 6;
  s += ({ snow: 25, clear: 10, partly: 10, rain: -30, thunder: -30 } as Record<ScoreKind, number>)[kindForScore(r.weatherCode)] ?? 0;
  if (r.windSpeed > 45) s -= 15;
  return clamp(s);
}

const SCORERS: Record<ExploreCategory, (r: RankedDestination) => number> = {
  cities: comfortScore,
  beaches: beachScore,
  ski: skiScore,
};

// English score buckets — matches the backend's scoreLabel(). The UI localizes these.
export function scoreLabel(s: number): string {
  if (s >= 80) return "Excellent";
  if (s >= 65) return "Great";
  if (s >= 50) return "Good";
  if (s >= 35) return "Fair";
  return "Poor";
}

// PRIMARY via Java: OM.forecast is the backend's keyless passthrough (/api/v1/om/forecast) when
// WEATHERVIO_BACKEND_ORIGIN is set, so even this local ranking fallback never hits Open-Meteo
// directly. Unset ⇒ direct host (applyOpenMeteoKey adds the commercial key).
const OM_FORECAST = OM.forecast;
const TIMEOUT_MS = 7000;

// One multi-location Open-Meteo call for the whole category (array response), then score
// + sort locally — the fallback when the Spring backend is unavailable.
async function rankLocal(category: ExploreCategory): Promise<RankedDestination[]> {
  const list = LISTS[category];
  const params = new URLSearchParams({
    latitude: list.map((d) => d.lat).join(","),
    longitude: list.map((d) => d.lon).join(","),
    timezone: "auto",
    forecast_days: "1",
    current: "temperature_2m,weather_code,is_day,wind_speed_10m",
    daily: "temperature_2m_max,temperature_2m_min,precipitation_probability_max",
  });
  const ctrl = new AbortController();
  const to = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  let arr: unknown;
  try {
    const res = await fetch(applyOpenMeteoKey(`${OM_FORECAST}?${params}`), { signal: ctrl.signal, next: { revalidate: 1800 } });
    if (!res.ok) throw new Error(`open-meteo ${res.status}`);
    arr = await res.json();
  } finally {
    clearTimeout(to);
  }
  const rows = (Array.isArray(arr) ? arr : [arr]) as Array<{ current?: Record<string, number>; daily?: Record<string, number[]> }>;
  const scorer = SCORERS[category];
  const ranked = list.map((d, i) => {
    const w = rows[i] ?? rows[0] ?? {};
    const c = w.current ?? {};
    const dy = w.daily ?? {};
    const base: RankedDestination = {
      name: d.name, country: d.country, countryCode: d.cc, lat: d.lat, lon: d.lon,
      temperature: Number(c.temperature_2m ?? 0),
      tempMax: Number(dy.temperature_2m_max?.[0] ?? 0),
      tempMin: Number(dy.temperature_2m_min?.[0] ?? 0),
      weatherCode: Number(c.weather_code ?? 0),
      isDay: Number(c.is_day ?? 1) === 1,
      precipProbMax: Number(dy.precipitation_probability_max?.[0] ?? 0),
      windSpeed: Number(c.wind_speed_10m ?? 0),
      score: 0, scoreLabel: "", blurb: d.blurb,
    };
    const score = scorer(base);
    return { ...base, score, scoreLabel: scoreLabel(score) };
  });
  return ranked.sort((a, b) => b.score - a.score);
}

// Deterministic offline mock (Open-Meteo unavailable) so the view always renders.
function mockRank(category: ExploreCategory): RankedDestination[] {
  const list = LISTS[category];
  const scorer = SCORERS[category];
  const ranked = list.map((d) => {
    const seed = Math.abs(Math.sin(d.lat * 12.9898 + d.lon * 78.233));
    const base: RankedDestination = {
      name: d.name, country: d.country, countryCode: d.cc, lat: d.lat, lon: d.lon,
      temperature: Math.round(6 + seed * 26),
      tempMax: Math.round(9 + seed * 26),
      tempMin: Math.round(3 + seed * 20),
      weatherCode: [0, 1, 2, 3, 61, 71][Math.floor(seed * 6) % 6],
      isDay: true,
      precipProbMax: Math.round(seed * 70),
      windSpeed: Math.round(5 + seed * 25),
      score: 0, scoreLabel: "", blurb: d.blurb,
    };
    const score = scorer(base);
    return { ...base, score, scoreLabel: scoreLabel(score) };
  });
  return ranked.sort((a, b) => b.score - a.score);
}

/** Rank a category via Open-Meteo, falling back to a deterministic mock offline. */
export async function rankDestinations(category: ExploreCategory): Promise<RankedDestination[]> {
  // Constrained builder: the /api/explore route handler is prerendered at build, and this
  // multi-coordinate Open-Meteo call stalls the SSG step on a rate-limited/offline builder
  // (Next's Data-Cache wrapper swallows the abort signal). Serve the deterministic mock at
  // build time; the runtime image (flag unset in the runner stage) still fetches live data.
  if (SKIP_DETAIL_PRERENDER) return mockRank(category);
  try {
    return await rankLocal(category);
  } catch {
    return mockRank(category);
  }
}
