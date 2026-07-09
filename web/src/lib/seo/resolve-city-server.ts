// SERVER-ONLY: dataset-first city resolution with a LIVE-GEOCODE fallback, so no real
// location 404s. The curated SEO dataset (~1.15M places) covers the vast majority, but a
// reverse-geocoded admin name ("délégation de Djerba - Midoun"), an alias, or a hamlet
// below the dataset floor can miss it. When the dataset misses we geocode the slug —
// Open-Meteo can't match a messy multi-word admin name, but the distinctive town is the
// tail, so we try progressively shorter queries (full → last two words → last word →
// "midoun" → Midoun, TN), filtered to the token's country. Shared by the compare page +
// both city-weather routes (EN and /<lang>/) so resolution behaves identically everywhere.
import { resolveCityDb } from "@/lib/db/seo";
import { resolveCityLoose } from "@/lib/seo/locations";
import { geocodeDirect } from "@/lib/forecast-server";
import { countrySlugFromCode } from "@/lib/slug";
import type { City } from "@/lib/world-cities";

/** Resolve a city slug the SAME way the weather page does: the fast in-memory dataset
 *  first, then the Postgres + live-geocode fallback — so every place that renders a
 *  weather page also renders its air-quality / pollen page (no 404 mismatch for
 *  reverse-geocoded admin names or sub-dataset hamlets). Async because of the fallback. */
export async function resolveCityAny(segments: string[]): Promise<City | null> {
  return resolveCityLoose(segments)?.city ?? (await resolveCityServer(segments));
}

export async function resolveCityServer(segments: string[]): Promise<City | null> {
  // Dataset-first resolution now hits Postgres (lib/db/seo) instead of the 62MB
  // in-memory WORLD_PLACES array — same semantics (most-populous wins, exonym +
  // region disambiguation), but no giant file in RAM. Live-geocode fallback below
  // is unchanged so no real location 404s.
  //
  // ADR-0003: the app must boot — and BUILD — without Postgres. When the place
  // store is unreachable we degrade to the in-memory curated index (still bundled
  // during the migration) instead of surfacing a 500 / failing the prerender of
  // the showcase compare pages; unknown slugs then still fall through to the live
  // geocode below and finally to the caller's notFound().
  let dataset: City | null = null;
  try {
    dataset = await resolveCityDb(segments);
  } catch (e) {
    console.warn(
      "[resolve-city] place store unavailable — using in-memory dataset:",
      e instanceof Error ? e.message : e,
    );
    dataset = resolveCityLoose(segments)?.city ?? null;
  }
  if (dataset) return dataset;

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
