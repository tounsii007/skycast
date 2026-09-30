// WMO Severe Weather Information Centre (SWIC v2) — keyless global CAP aggregator that
// rehosts 130+ official NMHS feeds uniformly. Used as the GLOBAL FALLBACK for countries
// without a dedicated adapter (and as the fallback for AU when BOM's unofficial API is
// down). Flow: sources.json → ISO country → sourceId → per-source RSS → (shared resolver)
// dereference each item's CAP XML and point-in-polygon match.
// Attribution: the issuing national authority (we tag the badge with its abbreviation).
import { resolveCapFeed } from "../capFeed";
import { cachedJson } from "../http";
import { NoWarningCoverage, type Warn, type WarnCtx } from "../types";

const SOURCES_URL = "https://severeweather.wmo.int/json/sources.json";
const feedUrl = (sourceId: string) => `https://severeweather.wmo.int/v2/cap-alerts/${sourceId}/rss.xml`;

interface SourceEntry {
  source?: {
    sourceId?: string;
    authorityCountry?: string;
    authorityAbbrev?: string;
    capAlertFeedStatus?: string;
  };
}

interface CountrySource {
  sourceId: string;
  abbrev: string;
}

// Module cache of the ISO2 → best source map (sources.json changes rarely → 6 h TTL).
let cache: { at: number; map: Map<string, CountrySource> } | null = null;
const SOURCES_TTL = 6 * 3600_000;

/** Prefer an English source, then a language-neutral (-xx) one, then anything. */
function rank(sourceId: string): number {
  if (/-en(\b|-|$)/.test(sourceId)) return 0;
  if (/-xx(\b|-|$)/.test(sourceId)) return 1;
  return 2;
}

async function countryMap(signal?: AbortSignal): Promise<Map<string, CountrySource>> {
  if (cache && Date.now() - cache.at < SOURCES_TTL) return cache.map;
  // The document is { sources: [ { source: {...} }, … ] } (tolerate a bare array too).
  const doc = await cachedJson<{ sources?: SourceEntry[] } | SourceEntry[]>(SOURCES_URL, {
    signal,
    ttlMs: SOURCES_TTL,
  });
  const list = Array.isArray(doc) ? doc : (doc.sources ?? []);
  const best = new Map<string, CountrySource>();
  for (const e of list) {
    const s = e.source;
    if (!s?.sourceId || !s.authorityCountry) continue;
    if (s.capAlertFeedStatus && s.capAlertFeedStatus !== "operating") continue;
    const iso = s.authorityCountry.toUpperCase();
    const cand: CountrySource = { sourceId: s.sourceId, abbrev: (s.authorityAbbrev || "").toUpperCase() };
    const cur = best.get(iso);
    // Skip marine-only feeds in favour of a land feed when both exist.
    if (/-marine\b/.test(cand.sourceId) && cur) continue;
    if (!cur || rank(cand.sourceId) < rank(cur.sourceId)) best.set(iso, cand);
  }
  cache = { at: Date.now(), map: best };
  return best;
}

export async function wmo(ctx: WarnCtx): Promise<Warn[]> {
  // Beide Wuerfe sagen DECKUNG, nicht Fehlschlag: die WMO-Sammelliste ist der weltweite
  // Auffang hinter allen nationalen Quellen. Steht ein Land nicht darin, gibt es fuer den Ort
  // keinen erreichbaren amtlichen Warndienst — und dann ist eine leere Liste keine Aussage
  // ueber das Wetter. Ein `[]` an dieser Stelle waere genau die Entwarnung, die niemand
  // gegeben hat. Siehe NoWarningCoverage in ../types.
  if (!ctx.country) throw new NoWarningCoverage();
  const map = await countryMap(ctx.signal);
  const src = map.get(ctx.country);
  if (!src) throw new NoWarningCoverage(ctx.country);
  return resolveCapFeed(feedUrl(src.sourceId), ctx, { source: src.abbrev || "WMO" });
}

/** Test-only: reset the sources.json cache between cases. */
export function __resetWmoCache(): void {
  cache = null;
}
