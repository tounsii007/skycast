import "server-only";
// Server helpers for the regional mountains sub-hubs (top mountains by continent / by country).
// Resolves the quality-gated peak seeds + the localized region name for a route slug, shared by the
// EN and /<lang>/ route twins so they can't drift.
import {
  mountainsByContinent,
  mountainsByCountry,
  continentFromSlug,
  continentSlug,
  mountainContinents,
  mountainCountryCodes,
} from "./mountains";
import type { Mountain } from "@/lib/mountains-data";
import { countryName } from "./place-format";
import { localizedCountry } from "@/lib/place-i18n";
import { countrySlugFromCode } from "@/lib/slug";
import { countryCcFromSlug } from "./country-slug";
import { ps } from "./i18n-seo-pages";
import { buildRelatedHubs, type RelatedHubs } from "./region-related";
import type { PageLang } from "./i18n-seo";
import type { PeakSeed } from "@/components/seo/MountainRegionHub";

/** Minimum curated peaks for a COUNTRY sub-hub to exist (quality gate — no thin pages).
 *  Lowered 5→3 so far more countries get a hub; the closest tiers are being enriched toward 5+. */
export const COUNTRY_MIN_PEAKS = 3;

const CONTINENT_KEY: Record<Mountain["continent"], string> = {
  Europe: "europe",
  Asia: "asia",
  Africa: "africa",
  "North America": "northAmerica",
  "South America": "southAmerica",
  Oceania: "oceania",
  Antarctica: "antarctica",
};

const toSeed = (m: Mountain): PeakSeed => ({ slug: m.slug, cc: m.countryCode, name: m.name, country: m.country, summitM: m.summitM, lat: m.lat, lon: m.lon });

export interface RegionHubData {
  regionName: string;
  peaks: PeakSeed[];
  showCountry: boolean;
  related: RelatedHubs;
}

/**
 * Land → Kontinentschluessel, ausgezaehlt aus DEMSELBEN Datensatz, aus dem die Kontinentseite ihre
 * Gipfel nimmt.
 *
 * Nicht `continentOf` aus lib/travel und nicht lib/continents: diese Vertikale gruppiert nach dem
 * Feld `continent` JEDES GIPFELS (mountainsByContinent), hat darum sieben Kontinente statt fuenf
 * (Nord/Suedamerika getrennt, Antarktis eigen) und ordnet einzelne Gipfel anders ein als eine
 * Landtabelle es koennte. Ein Land unter einem Kontinent zu listen, dessen Liste es nicht fuehrt,
 * waere derselbe Fehler eine Ebene tiefer.
 *
 * Fuenf Laender haben Gipfel auf ZWEI Kontinenten (gemessen 04.10.2026: RU 21 Europa / 20 Asien,
 * ID 28 Asien / 2 Ozeanien, ES 34 Europa / 4 Afrika, GE 9 Europa / 6 Asien, NL 6 Europa / 1
 * Nordamerika). Es gewinnt der Kontinent mit den MEISTEN Gipfeln des Landes — damit enthaelt die
 * Liste jener Kontinentseite immer auch Gipfel dieses Landes, und bei Gleichstand entscheidet der
 * Name, damit die Zuordnung nicht von der Reihenfolge des Datensatzes abhaengt.
 */
const ccContinentKey = new Map<string, string | null>();
function continentKeyOfCountry(cc: string): string | null {
  const code = cc.toUpperCase();
  const hit = ccContinentKey.get(code);
  if (hit !== undefined) return hit;
  const tally = new Map<Mountain["continent"], number>();
  for (const m of mountainsByCountry(code)) tally.set(m.continent, (tally.get(m.continent) ?? 0) + 1);
  const best = [...tally.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0];
  const key = best ? CONTINENT_KEY[best[0]] : null;
  ccContinentKey.set(code, key);
  return key;
}

/** Related-hub inventory for the mountains vertical (country hubs ≥ gate, continent hubs ≥ gate). */
function mountainRelated(ctx: { countryCc?: string; continentKey?: string }): RelatedHubs {
  const countryHubs = mountainCountryCodes(COUNTRY_MIN_PEAKS).map((cc) => ({ cc, count: mountainsByCountry(cc).length }));
  const continentHubs = mountainContinents()
    .filter((c) => c.count >= CONTINENT_MIN_PEAKS)
    .map((c) => ({ key: CONTINENT_KEY[c.continent], slug: c.slug, count: c.count }));
  return buildRelatedHubs({ countryHubs, continentHubs, ctx, continentKeyOfCc: continentKeyOfCountry });
}

/** Resolve a continent sub-hub, or null when the slug is unknown / too sparse. */
export function continentHub(slug: string, lang: PageLang): RegionHubData | null {
  const cont = continentFromSlug(slug);
  if (!cont) return null;
  const peaks = mountainsByContinent(cont);
  if (peaks.length < 3) return null;
  return { regionName: ps(lang, `summit.continent.${CONTINENT_KEY[cont]}`), peaks: peaks.map(toSeed), showCountry: true, related: mountainRelated({ continentKey: CONTINENT_KEY[cont] }) };
}

/** Resolve a country sub-hub, or null when the slug is unknown / below the peak gate. */
export function countryHub(slug: string, lang: PageLang): RegionHubData | null {
  const cc = countryCcFromSlug(slug);
  if (!cc) return null;
  const peaks = mountainsByCountry(cc);
  if (peaks.length < COUNTRY_MIN_PEAKS) return null;
  return { regionName: localizedCountry(cc, lang, countryName(cc)), peaks: peaks.map(toSeed), showCountry: false, related: mountainRelated({ countryCc: cc }) };
}

/** Minimum peaks for a CONTINENT sub-hub (keeps sparse Antarctica out of the index). */
export const CONTINENT_MIN_PEAKS = 3;

/** Static params: every continent above the peak gate. */
export function continentParams(): Array<{ continent: string }> {
  return mountainContinents().filter((c) => c.count >= CONTINENT_MIN_PEAKS).map((c) => ({ continent: c.slug }));
}

/** Static params: every country above the peak gate. */
export function countryParams(): Array<{ country: string }> {
  return mountainCountryCodes(COUNTRY_MIN_PEAKS).map((cc) => ({ country: countrySlugFromCode(cc) }));
}

/** Region-hub cross-links for the main /mountains hub: continents + gated countries (EN slugs). */
export function regionHubLinks(lang: PageLang): { continents: Array<{ slug: string; label: string; count: number }>; countries: Array<{ slug: string; cc: string; label: string; count: number }> } {
  const continents = mountainContinents()
    .filter((c) => c.count >= CONTINENT_MIN_PEAKS)
    .map((c) => ({ slug: c.slug, label: ps(lang, `summit.continent.${CONTINENT_KEY[c.continent]}`), count: c.count }));
  const countries = mountainCountryCodes(COUNTRY_MIN_PEAKS)
    .map((cc) => ({ slug: countrySlugFromCode(cc), cc, label: localizedCountry(cc, lang, countryName(cc)), count: mountainsByCountry(cc).length }))
    .sort((a, b) => b.count - a.count);
  return { continents, countries };
}

export { continentSlug };
