#!/usr/bin/env node
// Cache-warming (latency-audit rec., LOW): prime the ISR full-route cache for the busiest
// cities so first visitors — even to the long tail — land on a WARM page (~11 ms) instead of
// paying the cold render (which fans out to Java + Open-Meteo). Meant to run on a cron a few
// times a day; it just issues GETs against the running frontend so Next re-renders + stores each
// route. Idempotent, gentle (bounded concurrency), and safe to run against production.
//
// Usage:
//   SITE_ORIGIN=https://weathervio.example \
//   BACKEND_ORIGIN=http://localhost:8081 \
//   node scripts/warm-cache.mjs [--top=500] [--concurrency=6] [--paths=weather,best-time-to-visit]
//
//   SITE_ORIGIN     frontend to warm (default http://127.0.0.1:8081 — the local prod proxy)
//   BACKEND_ORIGIN  where /api/v1/places/top-world lives (default = SITE_ORIGIN)
//   SKYCAST_INTERNAL_API_TOKEN  shared token for the private Java endpoint (required)
//   --top           how many top-population cities to warm (default 300)
//   --concurrency   parallel in-flight requests (default 6 — deliberately gentle on upstream)
//   --paths         comma list of page templates to warm per city (default: the heavy ones)
//   --skip-verticals  don't warm the event/beach/ski pages (default: warm them)
//   --vertical-limit=N  top-N slugs per vertical (event/beach/ski) to warm (default 300)
//   --skip-sitemaps   don't warm the /sitemaps/<cat>-<n>.xml chunks (default: warm them)
//
// Cron example (every 6 h):
//   0 */6 * * *  SITE_ORIGIN=https://weathervio.example node /app/scripts/warm-cache.mjs --top=500

const args = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const m = a.match(/^--([^=]+)=?(.*)$/);
    return m ? [m[1], m[2]] : [a, ""];
  }),
);

const SITE = (process.env.SITE_ORIGIN || "http://127.0.0.1:8081").replace(/\/+$/, "");
const BACKEND = (process.env.BACKEND_ORIGIN || SITE).replace(/\/+$/, "");
const TOP = Math.max(1, Math.min(50_000, Number(args.top) || 300));
const INTERNAL_TOKEN = (process.env.SKYCAST_INTERNAL_API_TOKEN || "").trim();
const INTERNAL_HEADERS = Object.freeze({
  accept: "application/json",
  "x-skycast-internal-token": INTERNAL_TOKEN,
});
const CONCURRENCY = Math.max(1, Math.min(32, Number(args.concurrency) || 6));
// Default to the templates the audit found heaviest to cold-render (best-time worst by far).
// `weather` uses the bare path; the /en/-prefixed ones canonicalize under a locale.
const PATHS = (args.paths || "weather,best-time-to-visit,air-quality,pollen,en/climate")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);
const TIMEOUT_MS = Math.max(2000, Number(args.timeout) || 45_000);

const now = () => new Date().toISOString().slice(11, 19);
const log = (...m) => console.log(`[${now()}]`, ...m);

// Popular /best-time-to-visit destinations — the ones people actually search ("beste Reisezeit
// für Bali/Mexiko/Spanien"). These are NOT in the top-population city list, yet their pages are the
// SLOWEST cold render (the latency audit measured 5–7.6 s: a first-ever ERA5 multi-decade climatology
// pull). Warming them pre-fills the Java ERA5 archive cache (7-day TTL) so the first real visitor to
// a trending destination lands warm. Countries + curated islands/vacation aliases (curated.ts).
const BEST_TIME_DESTINATIONS = [
  // top tourist COUNTRIES (best-time-to-visit resolves a country slug → its largest city)
  "spain", "italy", "france", "greece", "portugal", "germany", "turkey", "egypt", "morocco",
  "tunisia", "thailand", "vietnam", "indonesia", "japan", "india", "sri-lanka", "maldives",
  "united-arab-emirates", "mexico", "brazil", "argentina", "peru", "cuba", "dominican-republic",
  "jamaica", "united-states", "canada", "australia", "new-zealand", "south-africa", "kenya",
  "tanzania", "iceland", "norway", "croatia", "austria", "switzerland", "netherlands", "china",
  // famous ISLANDS / regions (vacation aliases + curated beach/ski destinations)
  "bali", "lombok", "mallorca", "menorca", "lanzarote", "fuerteventura", "tenerife", "gran-canaria",
  "sardinia", "sicily", "corsica", "madeira", "azores", "goa", "cyprus", "malta", "santorini",
  "crete", "rhodes", "phuket", "seychelles", "mauritius", "zanzibar", "dubai",
];

/** Pull the top-N most populous city slugs from the Java places tier. */
async function topCitySlugs(n) {
  const url = `${BACKEND}/api/v1/places/top-world?n=${n}`;
  const res = await fetch(url, { headers: INTERNAL_HEADERS, signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!res.ok) throw new Error(`top-world ${res.status} from ${url}`);
  const rows = await res.json();
  // Each row carries the DB canonical slug; fall back to a name-slug if absent.
  return rows
    .map((r) => r.slug || (r.name ? String(r.name).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") : ""))
    .filter(Boolean);
}

/** Pull the event / beach / ski slug lists from the Next app (/api/warm-targets). These
 *  verticals live in the app (events.ts + curated.ts), not in the Java city tier, so this
 *  is the warmer's only way to enumerate them. Returns empty arrays on any failure. */
async function verticalTargets() {
  const url = `${SITE}/api/warm-targets`;
  try {
    const res = await fetch(url, { headers: INTERNAL_HEADERS, signal: AbortSignal.timeout(TIMEOUT_MS) });
    if (!res.ok) { log(`warm-targets ${res.status} from ${url} — skipping verticals`); return { events: [], beaches: [], ski: [] }; }
    const j = await res.json();
    return { events: j.events || [], beaches: j.beaches || [], ski: j.ski || [] };
  } catch (e) {
    log(`warm-targets failed (${e?.name || e}) — skipping verticals`);
    return { events: [], beaches: [], ski: [] };
  }
}

/** Enumerate every sitemap CHUNK url from the live index (/sitemap.xml). The chunks are the
 *  files Google actually fetches, and they are the SLOWEST cold render on the whole site: the
 *  first request after a deploy/worker-restart pays the full computeCategories() fan-out (top-city
 *  + cityPathsAbovePop + editorial + compare DB queries) — measured at ~43 s for a cold
 *  air-quality chunk, which overruns Google's sitemap-fetch timeout and surfaces in Search Console
 *  as "Sitemap konnte nicht gelesen werden / Allgemeiner HTTP-Fehler". Warming them keeps the ISR
 *  render (+ the in-memory category cache) hot so the crawler always gets a fast stale-while-
 *  revalidate response. Returns [] on any failure (the index itself is cheap and rarely cold). */
async function sitemapChunkUrls() {
  const url = `${SITE}/sitemap.xml`;
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
    if (!res.ok) { log(`sitemap index ${res.status} from ${url} — skipping sitemap warm`); return []; }
    const xml = await res.text();
    // The index lists each chunk as <loc>https://…/sitemaps/<cat>-<n>.xml</loc>. Pull them out and
    // re-root onto SITE so warming hits the same origin we're priming (the index emits SITE_URL).
    const locs = [...xml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)]
      .map((m) => m[1].trim())
      .filter((u) => /\/sitemaps\/[^/]+\.xml$/.test(u))
      .map((u) => u.replace(/^https?:\/\/[^/]+/, SITE));
    return [...new Set(locs)];
  } catch (e) {
    log(`sitemap index failed (${e?.name || e}) — skipping sitemap warm`);
    return [];
  }
}

/** GET one URL just to trigger (and store) its ISR render; body is discarded. */
async function warm(url) {
  const t0 = Date.now();
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS), redirect: "follow" });
    await res.arrayBuffer(); // drain so the connection is reusable
    return { url, status: res.status, ms: Date.now() - t0 };
  } catch (e) {
    return { url, status: 0, ms: Date.now() - t0, err: e?.name || String(e) };
  }
}

/** Run `worker` over `items` with a fixed concurrency pool. */
async function pool(items, concurrency, worker) {
  let i = 0;
  const results = [];
  const runners = Array.from({ length: concurrency }, async () => {
    while (i < items.length) {
      const idx = i++;
      results[idx] = await worker(items[idx]);
    }
  });
  await Promise.all(runners);
  return results;
}

async function main() {
  if (!INTERNAL_TOKEN) {
    throw new Error("SKYCAST_INTERNAL_API_TOKEN must be set");
  }
  log(`warming ${TOP} cities × ${PATHS.length} paths on ${SITE} (concurrency ${CONCURRENCY})`);
  const slugs = await topCitySlugs(TOP);
  log(`resolved ${slugs.length} city slugs from ${BACKEND}`);
  const urls = [];
  for (const slug of slugs) for (const p of PATHS) urls.push(`${SITE}/${p}/${slug}`);
  // Additionally warm the popular best-time DESTINATIONS (countries + islands) — the audit's
  // slowest cold pages. `--skip-destinations` disables this leg.
  if (!("skip-destinations" in args)) {
    for (const d of BEST_TIME_DESTINATIONS) urls.push(`${SITE}/best-time-to-visit/${d}`);
    log(`+ ${BEST_TIME_DESTINATIONS.length} best-time destinations`);
  }
  // Warm the event / beach / ski verticals — their slugs come from the Next app
  // (/api/warm-targets), not the Java city tier. These pages were previously never warmed, so
  // their first visitor always paid the cold render. Each vertical is capped to the top
  // `--vertical-limit` slugs (default 300), mirroring the top-N city approach so one cycle
  // stays bounded even though there are thousands of beach slugs. `--skip-verticals` disables
  // this leg; raise the cap (e.g. --vertical-limit=99999) to warm every slug.
  if (!("skip-verticals" in args)) {
    const { events, beaches, ski } = await verticalTargets();
    const cap = Math.max(1, Number(args["vertical-limit"]) || 300);
    const ev = events.slice(0, cap), be = beaches.slice(0, cap), sk = ski.slice(0, cap);
    for (const s of ev) urls.push(`${SITE}/event-weather/${s}`);
    for (const s of be) urls.push(`${SITE}/beach-weather/${s}`);
    for (const s of sk) urls.push(`${SITE}/ski-weather/${s}`);
    log(`+ verticals: ${ev.length}/${events.length} events, ${be.length}/${beaches.length} beaches, ${sk.length}/${ski.length} ski`);
  }
  // Warm the sitemap CHUNKS themselves — the files Google fetches and the slowest cold render on
  // the site (a cold air-quality chunk measured ~43 s, tipping past Google's fetch timeout →
  // "Allgemeiner HTTP-Fehler" in Search Console). Enumerated from the live index. `--skip-sitemaps`
  // disables this leg. Kept last so the heavy DB fan-out warms after the city pages.
  if (!("skip-sitemaps" in args)) {
    const chunks = await sitemapChunkUrls();
    for (const u of chunks) urls.push(u);
    log(`+ ${chunks.length} sitemap chunks`);
  }

  let ok = 0;
  let slow = 0;
  let fail = 0;
  let sum = 0;
  const t0 = Date.now();
  const results = await pool(urls, CONCURRENCY, warm);
  for (const r of results) {
    sum += r.ms;
    if (r.status >= 200 && r.status < 400) ok++;
    else fail++;
    if (r.ms > 3000) slow++;
  }
  const wall = ((Date.now() - t0) / 1000).toFixed(1);
  log(`done: ${ok}/${urls.length} ok, ${fail} failed, ${slow} slow(>3s), avg ${Math.round(sum / (urls.length || 1))} ms, wall ${wall}s`);
  // Surface the slowest cold renders — these are the ones warming most benefits.
  const worst = results.filter((r) => r.status).sort((a, b) => b.ms - a.ms).slice(0, 5);
  for (const r of worst) log(`  slow ${r.ms} ms  ${r.url.replace(SITE, "")}`);
  process.exit(fail > urls.length / 2 ? 1 : 0); // non-zero only if it broadly failed
}

main().catch((e) => {
  console.error("warm-cache failed:", e?.message || e);
  process.exit(1);
});
