// Meteoalarm (EUMETNET) — official European warnings. The legacy per-country Atom feed
// locates warnings by region NAME (EMMA areas, e.g. "Kreis Marburg-Biedenkopf"), not
// polygons, so we match the caller's city / region name against the area description —
// an unmatched area is simply not shown (no false positives). Germany routes to the
// richer DWD adapter instead; the other members come through here.
// (Logic unchanged from the original route; now backed by the shared cache.)
import { cachedText } from "../http";
import {
  classifyWarnKind,
  finalize,
  iconFor,
  sevFromColor,
  type Severity,
  type Warn,
  type WarnCtx,
} from "../types";

// When a Java backend is configured it owns external feed access; otherwise we fetch the
// Meteoalarm feed directly. Read here (not from the app proxy layer) to keep lib self-contained.
const BACKEND = (process.env.WEATHERVIO_BACKEND_ORIGIN ?? "").trim().replace(/\/+$/, "");

// countryCode → Meteoalarm feed slug (English country name); EUMETNET members.
export const MA: Record<string, string> = {
  AT: "austria", BE: "belgium", BG: "bulgaria", HR: "croatia", CY: "cyprus",
  CZ: "czechia", DK: "denmark", EE: "estonia", FI: "finland", FR: "france",
  DE: "germany", GR: "greece", HU: "hungary", IS: "iceland", IE: "ireland",
  IT: "italy", LV: "latvia", LT: "lithuania", LU: "luxembourg", MT: "malta",
  NL: "netherlands", NO: "norway", PL: "poland", PT: "portugal", RO: "romania",
  SK: "slovakia", SI: "slovenia", ES: "spain", SE: "sweden", CH: "switzerland",
  GB: "united-kingdom", RS: "serbia", ME: "montenegro", BA: "bosnia-herzegovina",
  MK: "north-macedonia", MD: "moldova", IL: "israel",
};

const sevFromWord = (s: string): Severity => {
  const t = (s || "").toLowerCase();
  if (t === "extreme" || t === "severe") return "warning";
  if (t === "moderate") return "watch";
  return "advisory";
};

const grab = (s: string, re: RegExp): string => {
  const m = s.match(re);
  return m ? m[1].trim() : "";
};

const norm = (s: string): string =>
  (s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

function maFeedUrl(slug: string): string {
  return BACKEND
    ? `${BACKEND}/api/v1/ext/meteoalarm/${slug}`
    : `https://feeds.meteoalarm.org/feeds/meteoalarm-legacy-atom-${slug}`;
}

/**
 * Parse ALL currently-active warnings from a national Meteoalarm Atom feed (no point filtering) —
 * the data behind the per-country /severe-weather/<country> page. Pure (xml + now in) so it
 * unit-tests without a network. Deduped by area+event; onset/expiry window matches meteoalarm().
 */
/** One CAP alert (one `cap:identifier`) can cover several areas, and the feed lists it once per
 *  area — correctly kept as separate entries (deduped by area|event), but all carrying the same
 *  identifier. Used as the React key on /severe-weather/<country>, that gave "two children with
 *  the same key" (DWD alert, check of 12.09.2026). A repeat identifier gets its area appended;
 *  a unique one stays exactly as the feed wrote it. */
function uniqueId(identifier: string, area: string, fallback: string, used: Set<string>): string {
  const base = identifier || fallback;
  const id = used.has(base) ? `${base}|${area}` : base;
  used.add(id);
  return id;
}

export function parseMeteoalarmCountry(xml: string, now: number): Warn[] {
  const out: Warn[] = [];
  const seen = new Set<string>();
  const usedIds = new Set<string>();
  for (const e of xml.split("<entry>").slice(1)) {
    const expires = Date.parse(grab(e, /<cap:expires>([^<]*)</));
    const onset = Date.parse(grab(e, /<cap:onset>([^<]*)</));
    if (Number.isFinite(expires) && expires < now) continue;
    if (Number.isFinite(onset) && onset > now + 36 * 3600_000) continue;
    const area = grab(e, /<cap:areaDesc>([^<]*)</);
    const event = grab(e, /<cap:event>([^<]*)</);
    const key = `${area}|${event}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const title = grab(e, /<title>([^<]*)</);
    out.push({
      id: uniqueId(grab(e, /<cap:identifier>([^<]*)</), area, key, usedIds),
      severity: sevFromColor(title) ?? sevFromWord(grab(e, /<cap:severity>([^<]*)</)),
      icon: iconFor(`${event} ${title}`),
      title: title.replace(/\s+issued for[\s\S]*$/i, "").trim() || event,
      detail: area ? `${area} — ${event}` : event,
      source: "Meteoalarm",
      kind: classifyWarnKind(`${event} ${title}`),
      area,
    });
  }
  return finalize(out);
}

/** Fetch every active warning for a EUMETNET member country (one national feed). [] if not a
 *  member or on any failure. */
export async function meteoalarmCountry(country: string, signal?: AbortSignal): Promise<Warn[]> {
  const slug = MA[country];
  if (!slug) return [];
  const xml = await cachedText(maFeedUrl(slug), { signal });
  return parseMeteoalarmCountry(xml, Date.now());
}

export async function meteoalarm(ctx: WarnCtx): Promise<Warn[]> {
  const slug = MA[ctx.country];
  if (!slug) return [];
  const xml = await cachedText(maFeedUrl(slug), { signal: ctx.signal });
  const now = Date.now();

  // Tokenize a normalized name into whole words, dropping German place-name connectors
  // ("am", "an", "der", …) and any <2-char crumbs so the match keys off DISTINCTIVE words.
  const STOP = new Set(["am", "an", "auf", "bei", "der", "den", "im", "in", "ob", "vor", "zur", "zum", "ad"]);
  const words = (s: string): string[] =>
    norm(s).split(/[^a-z0-9]+/).filter((w) => w.length >= 2 && !STOP.has(w));

  const cityWords = words(ctx.name);
  const adminWords = words(ctx.admin1);
  if (cityWords.length === 0 && adminWords.length === 0) return [];

  const out: Warn[] = [];
  const seen = new Set<string>();
  const usedIds = new Set<string>();
  for (const e of xml.split("<entry>").slice(1)) {
    const area = grab(e, /<cap:areaDesc>([^<]*)</);
    const areaWords = new Set(words(area));
    // City match needs EVERY significant city word present (so "frankfurt am main" can't
    // collide with "Frankfurt (Oder)"); region match needs every admin1 word present.
    const cityHit = cityWords.length > 0 && cityWords.every((w) => areaWords.has(w));
    const adminHit = adminWords.length > 0 && adminWords.every((w) => areaWords.has(w));
    if (!cityHit && !adminHit) continue;

    const expires = Date.parse(grab(e, /<cap:expires>([^<]*)</));
    const onset = Date.parse(grab(e, /<cap:onset>([^<]*)</));
    if (Number.isFinite(expires) && expires < now) continue;
    if (Number.isFinite(onset) && onset > now + 36 * 3600_000) continue;

    const event = grab(e, /<cap:event>([^<]*)</);
    const key = `${area}|${event}`;
    if (seen.has(key)) continue;
    seen.add(key);

    const title = grab(e, /<title>([^<]*)</);
    out.push({
      id: uniqueId(grab(e, /<cap:identifier>([^<]*)</), area, key, usedIds),
      severity: sevFromColor(title) ?? sevFromWord(grab(e, /<cap:severity>([^<]*)</)),
      icon: iconFor(`${event} ${title}`),
      title: title.replace(/\s+issued for[\s\S]*$/i, "").trim() || event,
      detail: `${area} — ${event}`,
      source: "Meteoalarm",
      kind: classifyWarnKind(`${event} ${title}`),
      area,
    });
  }
  return finalize(out);
}
