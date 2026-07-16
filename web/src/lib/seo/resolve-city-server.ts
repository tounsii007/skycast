// SERVER-ONLY: dataset-first city resolution with a LIVE-GEOCODE fallback, so no real
// location 404s. The curated SEO dataset (~1.15M places) covers the vast majority, but a
// reverse-geocoded admin name ("délégation de Djerba - Midoun"), an alias, or a hamlet
// below the dataset floor can miss it. When the dataset misses we geocode the slug —
// Open-Meteo can't match a messy multi-word admin name, but the distinctive town is the
// tail, so we try progressively shorter queries (full → last two words → last word →
// "midoun" → Midoun, TN), filtered to the token's country. Shared by the compare page +
// both city-weather routes (EN and /<lang>/) so resolution behaves identically everywhere.
import { resolveCityDb } from "@/lib/db/seo";
import { geocodeDirect } from "@/lib/forecast-server";
import { countrySlugFromCode, cityWeatherPath } from "@/lib/slug";
import { AIR_WORLD_POOL } from "@/lib/air-city-pool";
import type { City } from "@/lib/world-cities";

// Curated travel destinations (beaches, islands, resort towns) are LINKED from the AQI/pollen
// "worldwide" lists (air-city-pool) via cityWeatherPath — but many aren't in the place DB and
// don't geocode by their slug ("Tayrona", "Nevis (Pinney's)"), so their weather/air-quality/pollen
// pages 404'd. They carry real coordinates, so a slug that matches a pool entry resolves to it.
// Keyed by the SAME cityWeatherPath the links use, so a linked destination always has a live page.
const POOL_BY_PATH: Map<string, (typeof AIR_WORLD_POOL)[number]> = (() => {
  const m = new Map<string, (typeof AIR_WORLD_POOL)[number]>();
  for (const d of AIR_WORLD_POOL) {
    const path = cityWeatherPath(d.name, d.countryCode);
    if (path && !m.has(path)) m.set(path, d);
  }
  return m;
})();

function poolFallback(segments: string[]): City | null {
  const d = POOL_BY_PATH.get(`/weather/${segments.join("/")}`);
  return d ? { name: d.name, countryCode: d.countryCode, lat: d.lat, lon: d.lon, pop: 0 } : null;
}

/** Resolve a city slug the SAME way the weather page does: the Java place store
 *  (lib/db/seo → /api/v1/places), then the live-geocode fallback — so every place that
 *  renders a weather page also renders its air-quality / pollen page (no 404 mismatch for
 *  reverse-geocoded admin names or sub-dataset hamlets). */
export async function resolveCityAny(segments: string[]): Promise<City | null> {
  return resolveCityServer(segments);
}

export async function resolveCityServer(segments: string[]): Promise<City | null> {
  // Resolution runs through lib/db/seo (the Java /api/v1/places tier) — most-populous wins,
  // exonym + region disambiguation, no giant file in RAM. On ANY backend unavailability we
  // return null here and unknown slugs fall through to the live geocode below, then notFound().
  let dataset: City | null = null;
  try {
    dataset = await resolveCityDb(segments);
  } catch (e) {
    console.warn(
      "[resolve-city] place store unavailable — falling through to live geocode:",
      e instanceof Error ? e.message : e,
    );
    dataset = null;
  }
  if (dataset) return dataset;

  // Curated travel destination linked from the AQI/pollen lists (exact coords) — before the fuzzy
  // geocode, so "Tayrona"/"Nevis (Pinney's)" resolve to their real spot, not a same-named mismatch.
  const pooled = poolFallback(segments);
  if (pooled) return pooled;

  const countrySeg = segments.length > 1 ? segments[0] : null;
  const words = (segments[segments.length - 1] ?? "").split("-").filter(Boolean);
  if (!words.length) return null;
  // Facility/transport words carry no place location — drop them so the distinctive
  // place token survives (e.g. "Djerba-Zarzis International Airport" → "Djerba").
  const STOP = new Set([
    "international", "intl", "airport", "aeroport", "flughafen", "aeropuerto", "aeroporto",
    "bahnhof", "hauptbahnhof", "station", "gare", "airbase", "aerodrome", "heliport", "terminal", "regional", "municipal",
  ]);
  const core = words.filter((w) => !STOP.has(w));
  // Try the FULL name, the facility-stripped core, the LEADING tokens (airports &
  // "X Airport"/"Aéroport de Y" are head-distinctive) AND the TRAILING tokens
  // (reverse-geocoded admin names like "délégation de Djerba - Midoun" are
  // tail-distinctive) — so either shape resolves instead of 404ing.
  const candidates = Array.from(
    new Set(
      [
        words.join(" "),
        core.join(" "),
        core.slice(0, 2).join(" "),
        core[0] ?? "",
        words.slice(-2).join(" "),
        words.slice(-1).join(" "),
      ]
        .map((s) => s.trim())
        .filter((s) => s.length >= 2),
    ),
  );
  // A token built from a LOCALIZED name ("Flughafen Singapur") only matches when
  // geocoded in that language — Open-Meteo's `language` affects matching, so
  // "singapur" in en wrongly returns Singāpur (IN), but in de returns Singapur (SG).
  // Try the canonical English first, then German (the primary non-English UI lang),
  // breaking on the first hit that matches the token's country.
  const LANGS = ["en", "de"];
  for (const q of candidates) {
    for (const lang of LANGS) {
      const results = await geocodeDirect(q, lang);
      if (!results.length) continue;
      const hit = countrySeg ? results.find((r) => countrySlugFromCode(r.countryCode) === countrySeg) : results[0];
      if (hit) return { name: hit.name, countryCode: hit.countryCode, lat: hit.latitude, lon: hit.longitude, pop: hit.population ?? 0 };
    }
  }
  return null;
}
