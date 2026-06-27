// Official severe-weather warnings, resolved SERVER-SIDE (the feeds have no CORS
// headers, so direct browser calls fail). Two keyless sources:
//   • US  → NWS api.weather.gov (exact point query, GeoJSON).
//   • EU  → Meteoalarm per-country Atom feed. The legacy feed locates warnings
//           by region NAME (EMMA areas like "Kreis Marburg-Biedenkopf"), not
//           polygons, so we match the caller's city / region name against the
//           area description — precise, with no false positives (an unmatched
//           area is simply not shown).
// Output is normalized to the app's WeatherAlert shape. Fully keyless.

import { anySignal, UPSTREAM_TIMEOUT_MS, BACKEND } from "../_upstream";

export const dynamic = "force-dynamic";

/** Bound a single upstream call: abort it when the client disconnects (the
 * forwarded request signal) OR when our wall-clock budget elapses, whichever
 * comes first. Mirrors the shared proxyJson convention so this route no longer
 * issues unbounded, non-abortable fetches. */
function upstreamSignal(signal?: AbortSignal): AbortSignal {
  const timeout = AbortSignal.timeout(UPSTREAM_TIMEOUT_MS);
  return signal ? anySignal([signal, timeout]) : timeout;
}

import { classifyWarnKind, type WarnKind } from "@/lib/warn-i18n";

type Severity = "advisory" | "watch" | "warning";
interface Warn {
  id: string;
  severity: Severity;
  icon: string;
  title: string;
  detail: string;
  source: string;
  // Classified awareness type + proper-noun area, so the CLIENT can render a
  // localized "<kind> · <level>" title (the upstream feeds are English-only).
  kind: WarnKind;
  area: string;
}

// countryCode → Meteoalarm feed slug (English country name); EUMETNET members.
const MA: Record<string, string> = {
  AT: "austria", BE: "belgium", BG: "bulgaria", HR: "croatia", CY: "cyprus",
  CZ: "czechia", DK: "denmark", EE: "estonia", FI: "finland", FR: "france",
  DE: "germany", GR: "greece", HU: "hungary", IS: "iceland", IE: "ireland",
  IT: "italy", LV: "latvia", LT: "lithuania", LU: "luxembourg", MT: "malta",
  NL: "netherlands", NO: "norway", PL: "poland", PT: "portugal", RO: "romania",
  SK: "slovakia", SI: "slovenia", ES: "spain", SE: "sweden", CH: "switzerland",
  GB: "united-kingdom", RS: "serbia", ME: "montenegro", BA: "bosnia-herzegovina",
  MK: "north-macedonia", MD: "moldova", IL: "israel",
};

function iconFor(s: string): string {
  const t = s.toLowerCase();
  if (/thunder|storm|lightning/.test(t)) return "⛈️";
  if (/wind|gale|gust/.test(t)) return "🌬️";
  if (/snow|ice|icy|freez|frost/.test(t)) return "❄️";
  if (/fog|mist/.test(t)) return "🌫️";
  if (/heat|high.?temp|hot|extreme.?high/.test(t)) return "🥵";
  if (/cold|low.?temp|extreme.?low/.test(t)) return "🥶";
  if (/flood/.test(t)) return "🌊";
  if (/coast|wave|surf|sea|tsunami/.test(t)) return "🌊";
  if (/fire/.test(t)) return "🔥";
  if (/avalanche/.test(t)) return "🏔️";
  if (/rain|precip|shower/.test(t)) return "🌧️";
  return "⚠️";
}

const sevFromColor = (title: string): Severity | null =>
  /\bred\b/i.test(title) ? "warning"
    : /\borange\b/i.test(title) ? "watch"
      : /\byellow\b/i.test(title) ? "advisory"
        : null;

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

const SEV_RANK: Record<Severity, number> = { warning: 3, watch: 2, advisory: 1 };

// Per-country Meteoalarm feed cache (the Atom feed is ~2 MB; refresh every 5 min).
const cache = new Map<string, { at: number; text: string }>();
async function maFeed(slug: string, signal?: AbortSignal): Promise<string> {
  const hit = cache.get(slug);
  if (hit && Date.now() - hit.at < 300_000) return hit.text;
  const maUrl = BACKEND
    ? `${BACKEND}/api/v1/ext/meteoalarm/${slug}`
    : `https://feeds.meteoalarm.org/feeds/meteoalarm-legacy-atom-${slug}`;
  const res = await fetch(maUrl, {
    signal: upstreamSignal(signal),
  });
  if (!res.ok) throw new Error(`meteoalarm ${res.status}`);
  const text = await res.text();
  cache.set(slug, { at: Date.now(), text });
  return text;
}

async function meteoalarm(
  slug: string,
  city: string,
  admin1: string,
  signal?: AbortSignal,
): Promise<Warn[]> {
  const xml = await maFeed(slug, signal);
  const now = Date.now();
  // Tokenize a normalized name into whole words, dropping German place-name
  // connectors ("am", "an", "der", "im", ...) and any <2-char crumbs so the
  // match keys off the DISTINCTIVE words only.
  const STOP = new Set(["am", "an", "auf", "bei", "der", "den", "im", "in", "ob", "vor", "zur", "zum", "ad"]);
  const words = (s: string): string[] =>
    norm(s).split(/[^a-z0-9]+/).filter((w) => w.length >= 2 && !STOP.has(w));

  const cityWords = words(city);          // ["frankfurt","main"] / ["frankfurt","oder"]
  const adminWords = words(admin1);       // ["hesse"] etc.
  if (cityWords.length === 0 && adminWords.length === 0) return [];

  const out: Warn[] = [];
  const seen = new Set<string>();
  for (const e of xml.split("<entry>").slice(1)) {
    const area = grab(e, /<cap:areaDesc>([^<]*)</);
    const areaWords = new Set(words(area));
    // City match: EVERY significant city word must appear as a whole word in the
    // area — "frankfurt am main" needs both "frankfurt" AND "main", so it can no
    // longer collide with "Stadt Frankfurt (Oder)" (and vice-versa). Region match:
    // every admin1 word present. Either fully-satisfied set is a hit.
    const cityHit = cityWords.length > 0 && cityWords.every((w) => areaWords.has(w));
    const adminHit = adminWords.length > 0 && adminWords.every((w) => areaWords.has(w));
    if (!cityHit && !adminHit) continue;

    const expires = Date.parse(grab(e, /<cap:expires>([^<]*)</));
    const onset = Date.parse(grab(e, /<cap:onset>([^<]*)</));
    if (Number.isFinite(expires) && expires < now) continue; // already over
    if (Number.isFinite(onset) && onset > now + 36 * 3600_000) continue; // far future

    const event = grab(e, /<cap:event>([^<]*)</);
    const key = `${area}|${event}`;
    if (seen.has(key)) continue;
    seen.add(key);

    const title = grab(e, /<title>([^<]*)</);
    out.push({
      id: grab(e, /<cap:identifier>([^<]*)</) || key,
      severity: sevFromColor(title) ?? sevFromWord(grab(e, /<cap:severity>([^<]*)</)),
      icon: iconFor(`${event} ${title}`),
      title: title.replace(/\s+issued for[\s\S]*$/i, "").trim() || event,
      detail: `${area} — ${event}`,
      source: "Meteoalarm",
      kind: classifyWarnKind(`${event} ${title}`),
      area,
    });
  }
  return out.sort((a, b) => SEV_RANK[b.severity] - SEV_RANK[a.severity]).slice(0, 6);
}

async function nws(lat: number, lon: number, signal?: AbortSignal): Promise<Warn[]> {
  const res = await fetch(`https://api.weather.gov/alerts/active?point=${lat.toFixed(4)},${lon.toFixed(4)}`, {
    headers: { "User-Agent": "weathervio-suite (open-source weather app)", Accept: "application/geo+json" },
    signal: upstreamSignal(signal),
  });
  if (!res.ok) return [];
  const j = (await res.json()) as { features?: { properties?: Record<string, string> }[] };
  const out: Warn[] = [];
  for (const f of j.features ?? []) {
    const p = f.properties ?? {};
    out.push({
      id: String(p.id ?? p.identifier ?? `${p.event}-${p.areaDesc}`),
      severity: sevFromWord(p.severity ?? ""),
      icon: iconFor(p.event ?? ""),
      title: p.event ?? "Weather alert",
      detail: (p.headline ?? p.areaDesc ?? "").slice(0, 180),
      source: "NWS",
      kind: classifyWarnKind(`${p.event ?? ""} ${p.headline ?? ""}`),
      area: p.areaDesc ?? "",
    });
    if (out.length >= 6) break;
  }
  return out;
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const lat = Number(url.searchParams.get("lat"));
  const lon = Number(url.searchParams.get("lon"));
  const country = (url.searchParams.get("country") || "").toUpperCase();
  const name = url.searchParams.get("name") || "";
  const admin1 = url.searchParams.get("admin1") || "";
  try {
    let warnings: Warn[] = [];
    // Forward the request's AbortSignal so a client disconnect (or our upstream
    // timeout, applied inside the fetch helpers) cancels the in-flight feed call.
    if (country === "US" && Number.isFinite(lat) && Number.isFinite(lon)) {
      warnings = await nws(lat, lon, req.signal);
    } else if (MA[country]) {
      warnings = await meteoalarm(MA[country], name, admin1, req.signal);
    }
    return Response.json({ warnings });
  } catch {
    return Response.json({ warnings: [] });
  }
}
