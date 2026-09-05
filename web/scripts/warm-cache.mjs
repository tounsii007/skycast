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
//   --skip-locale-roots  don't warm `/` and the 33 localized roots (default: warm them)
//   --skip-news       don't warm the /weather-news/<topic> pages (default: warm them)
//   --warm-bot-paths  ALSO warm the content paths Googlebot crawled recently (from the nginx
//                     access log at $NGINX_LOG_DIR, default /logs/nginx) — targets the cold heavy
//                     verticals that surface as 5xx in Search Console. Off by default.
//   --bot-window-min=N  how far back to read Googlebot paths (default 90 min)
//   --bot-limit=N       cap on warmed Googlebot paths per run (default 800)
//   --bot-tail-mb=N     how many MB from the end of the daily log to scan (default 64)
//   --rps=N           target request rate across all workers (default 24 — below the 60 r/s wv_html
//                     and 30 r/s edge nginx zones, so the warmer never bursts into its own throttle)
//   --dry-run         list the URLs that WOULD be warmed and exit (no fetches)
//
// Cron example (every 6 h):
//   0 */6 * * *  SITE_ORIGIN=https://weathervio.example node /app/scripts/warm-cache.mjs --top=500

import { createReadStream, readFileSync, statSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { createInterface } from "node:readline";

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
// Abstand zwischen zwei Warmlaeufen, wie ihn die Schleife in docker-compose.yml setzt (Sekunden).
// Hier NUR als Zeiger fuer die rotierende Sprachauswahl weiter unten gebraucht: die Uhr durch diesen
// Wert geteilt ergibt eine Rundennummer, die je Lauf um eins weiterspringt — ohne Zustand zwischen
// den Prozessen. Ist er falsch gesetzt, rotiert es schneller oder langsamer, aber nie falsch.
const WARM_CYCLE_MS = Math.max(60, Number(process.env.WARM_INTERVAL) || 240) * 1000;

const now = () => new Date().toISOString().slice(11, 19);
const log = (...m) => console.log(`[${now()}]`, ...m);

// The localized entry points, one per translation language. MUST mirror TRANSLATION_LANGS in
// src/lib/seo/i18n-seo.ts — warm-cache-locale-roots.test.ts fails if the two drift apart. (This is
// a plain .mjs run by node with no build step, so the list is restated rather than imported.)
const LOCALE_ROOTS = [
  "de", "es", "fr", "it", "pt", "nl", "pl", "ru", "uk", "ro", "el", "sk", "sv", "fi", "nb", "bg",
  "hr", "lv", "et", "ca", "is", "tr", "ar", "cs", "hu", "da", "sl", "lt", "fa", "ja", "zh", "ko", "vi",
];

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

// ---- P0: warm the paths Googlebot is actually crawling -------------------------------------
// The steady-state 5xx in Search Console are cold HEAVY VERTICALS (rain-nowcast / fire-weather /
// solar-weather / flood-risk / outdoor-weather / heat-stress / …) that the city + vertical legs
// above never touch: when Googlebot hits one mid cold-render — or during a brief upstream blip —
// nginx returns 502/504 and the URL drops out of the crawl. This leg tails the nginx access log,
// pulls the content paths Googlebot requested in the last `windowMin` minutes, and warms them, so
// the NEXT crawl lands on a cached 200 (and `proxy_cache_use_stale` can even serve them straight
// through an upstream blip). It reads only the TAIL of the daily file (bounded IO — the file grows
// to hundreds of MB) and NEVER throws: any problem yields an empty list so the main warm run is
// untouched. Enabled with --warm-bot-paths (the compose warmer passes it).

const LOG_DIR = (process.env.NGINX_LOG_DIR || "/logs/nginx").replace(/\/+$/, "");

/**
 * Every `/weather-news/<topic>` the hub links to.
 *
 * These pages are in a bind no other leg can undo. `indexableNewsSlugs` lists a topic in the
 * sitemap only once its ranking sits in the cache — deliberately, because on 2026-08-25 the
 * unfiltered list advertised 384 URLs of which 376 answered `noindex`. But the warmer's other legs
 * read FROM the sitemap, so a topic that is missing there is never warmed, its ranking never
 * caches, and it can never appear. Measured 2026-08-27: the hub linked 444 topics, 412 of them
 * answering 200 with no `noindex` — and `news-0.xml` was an empty 209-byte file.
 *
 * Reading the hub instead of the sitemap is what breaks the circle: the hub lists what EXISTS,
 * the sitemap lists what is READY, and warming the former is precisely what makes the latter fill.
 * Script-blocks are stripped first — the RSC payload embeds these same paths as data, and matching
 * those would warm URLs the page does not actually offer.
 */
async function newsTopicUrls() {
  const url = `${SITE}/weather-news`;
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
    if (!res.ok) { log(`news hub ${res.status} from ${url} — skipping news warm`); return []; }
    const html = (await res.text()).replace(/<script[\s\S]*?<\/script>/gi, " ");
    const slugs = [...html.matchAll(/href="\/weather-news\/([a-z0-9-]+)"/g)].map((m) => m[1]);
    return [...new Set(slugs)].map((s) => `${SITE}/weather-news/${s}`);
  } catch (e) {
    log(`news hub failed (${e?.name || e}) — skipping news warm`);
    return [];
  }
}

/** A path worth warming: a real page, not an asset / API / OG image / sitemap (warmed elsewhere). */
function isWarmablePath(u) {
  if (!u || u[0] !== "/") return false;
  if (u.startsWith("/api/") || u.startsWith("/_next/") || u.startsWith("/og/") ||
      u.startsWith("/apple-icon") || u.startsWith("/icon") || u.startsWith("/manifest")) return false;
  if (/\/sitemaps?\//.test(u) || u === "/sitemap.xml") return false; // sitemap chunks warmed separately
  const base = u.split("?")[0];
  if (base === "/favicon.ico" || base === "/robots.txt") return false;
  if (/\.(js|css|png|jpe?g|svg|ico|woff2?|ttf|map|webp|gif|json|xml|txt|webmanifest)$/i.test(base)) return false;
  return true;
}

/**
 * Googles VEROEFFENTLICHTE Crawler-Praefixe, gelesen aus derselben Datei, die auch der Proxy in
 * `geo $google_verified` einbindet (deploy/google-ranges.sh zieht sie woechentlich nach).
 *
 * WARUM DAS SEIN MUSS. Die Leg unten hat bis zum 05.09.2026 so entschieden:
 *
 *     if (line.indexOf("Googlebot") < 0) return;
 *
 * Ein Teilstring-Vergleich auf der ganzen Logzeile, ohne jede Pruefung, WOHER die Anfrage kam.
 * Damit setzte JEDER, der eine beliebige URL mit "Googlebot" im User-Agent anfragte, diese URL
 * auf unsere Warm-Liste. Gemessen an diesem Tag: der Warmer holte 1.017-mal Pfade wie
 * /docker-compose.yml, /config/.env, /htdocs/.env und /config.php.bak nach — die Sonden eines
 * Zugangsdaten-Scanners, der sich als `Google-Extended` ausgab. Jede davon ein voller
 * 197-KB-SSR-Render.
 *
 * Der Schaden ist nicht der Datenabfluss (es gibt keinen, die Pfade liefern eine noindex-Seite),
 * sondern zweierlei: verschenkte Renderleistung, und vor allem, dass die Sonden die ECHTEN
 * Googlebot-Pfade aus demselben 800er-Budget verdraengen — genau das Budget, das nach einem
 * Deploy die Seiten warmhalten soll, die Google gerade abarbeitet.
 *
 * Es ist derselbe Fehlertyp, den nginx am 02.09.2026 abgelegt hat: am 21.08. trugen 1.833 von
 * 9.972 "Googlebot"-Anfragen eine gefaelschte Kennung. Eine Ausnahme, die am User-Agent haengt,
 * ist an jeden vergeben, der ihn abschreibt.
 *
 * FEHLT DIE DATEI, FAELLT DIE LEG AUS — bewusst. Sie ist eine Optimierung; die Einschleusung ist
 * ein realer Preis. Lieber eine Leg weniger als eine, die jeder fuellen kann. Der Ausfall ist
 * sichtbar: die Zeile unten meldet dann 0 Pfade und schreibt eine Warnung.
 */
const GOOGLE_NETS_FILE = process.env.GOOGLE_NETS_FILE || "/runtime/google-nets.map";

function ipToBig(ip) {
  if (ip.includes(":")) {
    // IPv6, inkl. "::"-Kurzform und eingebettetem IPv4-Schwanz.
    let s = ip;
    const v4 = /(\d+)\.(\d+)\.(\d+)\.(\d+)$/.exec(s);
    if (v4) {
      const hi = (Number(v4[1]) << 8) | Number(v4[2]);
      const lo = (Number(v4[3]) << 8) | Number(v4[4]);
      s = s.slice(0, v4.index) + hi.toString(16) + ":" + lo.toString(16);
    }
    const [head, tail = ""] = s.split("::");
    const h = head ? head.split(":").filter(Boolean) : [];
    const t = tail ? tail.split(":").filter(Boolean) : [];
    if (h.length + t.length > 8) return null;
    const parts = [...h, ...Array(8 - h.length - t.length).fill("0"), ...t];
    let n = 0n;
    for (const p of parts) {
      const v = parseInt(p, 16);
      if (Number.isNaN(v)) return null;
      n = (n << 16n) | BigInt(v);
    }
    return { v: 6, n };
  }
  const o = ip.split(".");
  if (o.length !== 4) return null;
  let n = 0n;
  for (const p of o) {
    const v = Number(p);
    if (!Number.isInteger(v) || v < 0 || v > 255) return null;
    n = (n << 8n) | BigInt(v);
  }
  return { v: 4, n };
}

/** `file` ist ein Argument und keine verborgene Umgebungsabhaengigkeit, damit der Waechter in
 *  src/warm-cache-google-net.test.ts gebaute Listen durchrechnen kann. */
function loadGoogleNets(file = GOOGLE_NETS_FILE) {
  const nets = { 4: [], 6: [] };
  let text;
  try {
    text = readFileSync(file, "utf8");
  } catch {
    return null; // Aufrufer schaltet die Leg ab und sagt es laut.
  }
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const cidr = line.split(/\s+/)[0];
    const [addr, lenStr] = cidr.split("/");
    const a = ipToBig(addr);
    const len = Number(lenStr);
    if (!a || !Number.isInteger(len)) continue;
    const bits = a.v === 4 ? 32 : 128;
    if (len < 0 || len > bits) continue;
    const mask = len === 0 ? 0n : (~0n << BigInt(bits - len)) & ((1n << BigInt(bits)) - 1n);
    nets[a.v].push({ base: a.n & mask, mask });
  }
  return nets[4].length + nets[6].length > 0 ? nets : null;
}

function makeGoogleNetCheck(nets) {
  const seen = new Map(); // Adressen wiederholen sich stark; der Cache spart den Durchlauf.
  return (ip) => {
    let hit = seen.get(ip);
    if (hit !== undefined) return hit;
    const a = ipToBig(ip);
    hit = false;
    if (a) for (const { base, mask } of nets[a.v]) if ((a.n & mask) === base) { hit = true; break; }
    seen.set(ip, hit);
    return hit;
  };
}

/** Tail-read one daily log file, handing each recent Googlebot request to `onHit(uri, status, us)`.
 *  Starts the read `tailBytes` from the end (dropping the first, partial line) so IO stays bounded
 *  regardless of how large the day's file has grown. Resolves (never rejects) on any read error. */
async function scanLogTail(path, cutoffMs, tailBytes, onHit, isGoogleNet) {
  let size;
  try { size = statSync(path).size; } catch { return; } // file absent (rotated away) → skip
  const start = Math.max(0, size - tailBytes);
  await new Promise((resolve) => {
    const rl = createInterface({
      input: createReadStream(path, { start, encoding: "utf8" }),
      crlfDelay: Infinity,
    });
    let dropFragment = start > 0; // seeked mid-file → the first line is a fragment
    rl.on("line", (line) => {
      if (dropFragment) { dropFragment = false; return; }
      if (line.indexOf("Googlebot") < 0) return;
      // $time_iso8601 is the first whitespace-delimited field; bail on lines older than the cutoff.
      const sp = line.indexOf(" ");
      if (sp > 0) {
        const t = Date.parse(line.slice(0, sp));
        if (!Number.isNaN(t) && t < cutoffMs) return;
      }
      // …und danach die Kennung NACHPRUEFEN: das zweite Feld ist $remote_addr. Ohne diesen Schritt
      // schreibt jeder, der "Googlebot" in seinen User-Agent tippt, in unsere Warm-Liste (siehe die
      // Notiz an GOOGLE_NETS_FILE — gemessen 1.017 nachgezogene Scanner-Sonden an einem Tag).
      const sp2 = line.indexOf(" ", sp + 1);
      if (sp2 < 0 || !isGoogleNet(line.slice(sp + 1, sp2))) return;
      const m = /"[A-Z]+ (\S+) [^"]*"/.exec(line);
      if (!m) return;
      const st = /\bstatus=(\d+)/.exec(line);
      const us = /\bus=(\d+)/.exec(line);
      onHit(m[1], st ? +st[1] : 0, us ? +us[1] : 0);
    });
    rl.on("close", resolve);
    rl.on("error", resolve);
  });
}

/** Deduped content paths Googlebot requested in the last `windowMin` minutes. Paths that actually
 *  returned a 5xx to Googlebot (edge status OR upstream us=5xx) are warmed FIRST — they are the ones
 *  that dropped out of the crawl and most need a warm cache — then the budget is filled with the
 *  most recently-crawled paths, capped at `limit`. Scans today's + yesterday's file (UTC) so a
 *  window crossing midnight is covered. Returns { paths: [], failedCount: 0 } on any failure. */
async function botRecentPaths({ windowMin, limit, tailBytes }) {
  const cutoff = Date.now() - windowMin * 60_000;
  const day = (ms) => new Date(ms).toISOString().slice(0, 10); // logs + filenames are UTC
  const files = [...new Set([day(cutoff), day(Date.now())])].map((d) => `${LOG_DIR}/access-${d}.log`);
  // Ohne Googles Netzliste faellt diese Leg AUS statt auf den User-Agent zurueck — siehe die Notiz
  // an GOOGLE_NETS_FILE. Eine Leg, die jeder Fremde fuellen kann, ist schlechter als keine.
  const nets = loadGoogleNets();
  if (!nets) {
    log(`WARNUNG: ${GOOGLE_NETS_FILE} nicht lesbar — die Googlebot-Pfade-Leg bleibt aus. `
        + `Ohne sie waere sie an jeden vergeben, der "Googlebot" in seinen User-Agent schreibt.`);
    return { paths: [], failedCount: 0 };
  }
  const isGoogleNet = makeGoogleNetCheck(nets);
  const rec = new Map(); // uri -> { failed } ; Map preserves first-seen (chronological) order
  const onHit = (uri, status, us) => {
    if (!isWarmablePath(uri)) return;
    const failed = status >= 500 || us >= 500;
    const prev = rec.get(uri);
    if (prev) { if (failed) prev.failed = true; return; }
    rec.set(uri, { failed });
  };
  for (const f of files) await scanLogTail(f, cutoff, tailBytes, onHit, isGoogleNet);
  // reverse() turns chronological order into most-recent-first within each bucket.
  const all = [...rec.entries()];
  const failedPaths = all.filter(([, v]) => v.failed).map(([u]) => u).reverse();
  const okPaths = all.filter(([, v]) => !v.failed).map(([u]) => u).reverse();
  const paths = [...failedPaths, ...okPaths].slice(0, limit);
  return { paths, failedCount: Math.min(failedPaths.length, paths.length) };
}

/** GET one URL just to trigger (and store) its ISR render; body is discarded. */
/** Back-off steps (ms) for a 429. Short, because the edge zone refills at 30 r/s — the point is to
 *  fall in step with the limiter, not to wait out a long ban. */
const RETRY_429_DELAYS_MS = [250, 1000, 3000];

/** Target request rate, shared across all workers. Deliberately BELOW the tightest nginx limiter
 *  this script passes through: `wv_html` is 60 r/s and `edge` (sitemaps) 30 r/s per IP, so 24 r/s
 *  leaves headroom for both plus whatever real traffic shares the bucket.
 *
 *  WHY pacing and not just the 429 retry: concurrency alone does not bound the RATE. A warm page
 *  answers in ~5 ms, so six workers issue ~1,200 r/s against a 60 r/s zone — the retry then papers
 *  over a burst the script should never have sent. Measured on 2026-08-19 with retry alone: all 328
 *  sitemap chunks recovered, but 76 vertical pages (46 beach, 18 event, 12 ski) were STILL 429 after
 *  three back-offs, i.e. left cold. Pacing removes the burst; the retry stays as the safety net for
 *  when real traffic is also drawing on the same bucket.
 *
 *  Cost is nothing in practice: it bounds request STARTS, not in-flight work, so slow cold renders
 *  (the ones worth warming) still overlap freely. ~2,300 URLs at 24 r/s is a ~96 s floor per cycle
 *  against a 900 s interval. --rps overrides. */
const TARGET_RPS = Math.max(1, Math.min(500, Number(args.rps) || 24));
const RATE_GAP_MS = 1000 / TARGET_RPS;
let nextSlotAt = 0;

/** Claim the next slot in the shared rate budget, then wait for it. */
async function pace() {
  const now = Date.now();
  const slot = Math.max(now, nextSlotAt);
  nextSlotAt = slot + RATE_GAP_MS;
  const wait = slot - now;
  if (wait > 0) await new Promise((r) => setTimeout(r, wait));
}

async function warm(url) {
  const t0 = Date.now();
  // A 429 means WE outran the edge rate limiter, and the page stays cold — the one outcome this
  // script exists to prevent. Measured after the 2026-08-18 deploy: 68 of the 328 sitemap chunks
  // came back 429, i.e. a fifth of exactly the files whose cold render (~43 s) is why sitemap
  // warming was added. Retry with a short back-off instead of widening the limiter: exempting the
  // internal ranges in nginx would also exempt every IPv6 visitor, since they arrive masked as the
  // Docker gateway (see the IPv6 client-IP fix).
  for (let attempt = 0; ; attempt++) {
    try {
      await pace(); // stay under the nginx per-IP rate rather than burst into it and retry
      const res = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS), redirect: "follow" });
      await res.arrayBuffer(); // drain so the connection is reusable
      if (res.status === 429 && attempt < RETRY_429_DELAYS_MS.length) {
        await new Promise((r) => setTimeout(r, RETRY_429_DELAYS_MS[attempt]));
        continue;
      }
      return { url, status: res.status, ms: Date.now() - t0, throttled: attempt > 0 || undefined };
    } catch (e) {
      return { url, status: 0, ms: Date.now() - t0, err: e?.name || String(e) };
    }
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
  // Warm the WEATHER-NEWS topics. Ordered BEFORE the sitemap leg on purpose: each of these primes a
  // ranking that `indexableNewsSlugs` then finds, so the chunk warmed moments later can already
  // carry them. `--skip-news` disables this leg. See newsTopicUrls() for why the hub, not the
  // sitemap, is the source.
  if (!("skip-news" in args)) {
    const news = await newsTopicUrls();
    for (const u of news) urls.push(u);
    log(`+ ${news.length} weather-news topics`);
  }
  // Warm the LOCALE ROOTS — every legged above builds bare/English paths, so a localized entry
  // point was only ever warmed by accident, when --warm-bot-paths happened to catch it in the
  // 90-minute Googlebot window. Measured 2026-08-18: of 155,053 warmer requests just 3,668 (2.4 %)
  // carried a language prefix, and the roots specifically were warmed 8 times all day — while /de
  // took 567 real hits at a 2.84 s average with 93 of them over 5 s, against 0.21 s for `/`. Every
  // deploy empties the ISR cache and the next visitor from a non-English market pays that render.
  // 34 URLs per cycle is nothing next to the ~1,500 this script already issues.
  // `--skip-locale-roots` disables this leg.
  if (!("skip-locale-roots" in args)) {
    urls.push(`${SITE}/`);
    for (const l of LOCALE_ROOTS) urls.push(`${SITE}/${l}`);
    log(`+ ${LOCALE_ROOTS.length + 1} locale roots`);
  }
  // Lokalisierte UNTERSEITEN — die Luecke, die die Wurzeln oben offen lassen.
  //
  // Gemessen am 02.09.2026: der englische Baum hat 106 von 172 Routen vorgerendert (62 %), der
  // lokalisierte 9 von 105 (8,6 %). Der Unterschied ist kein Zufall, sondern fehlendes
  // generateStaticParams: 47 Dateien im (en)-Baum haben es, 11 im (intl)-Baum. Dazu warf die Etappe
  // darueber vom gesamten lokalisierten Baum nur die 33 NACKTEN Wurzeln an. Jede Unterseite —
  // /de/weather/germany/munich, /ja/best-time-to-visit/spain — war nach jedem Deploy kalt, bis ein
  // Besucher den vollen Render bezahlt hat.
  //
  // WARUM HIER UND NICHT ALS generateStaticParams: beides fuellt dieselben Seiten, aber zur
  // Bauzeit kostet es Buildminuten und deckt nur einen festen Satz ab. Der Build vom 02.09. brauchte
  // allein 73 Minuten fuer 14.758 Seiten; 33 Sprachen x 50 Staedte waeren 1.650 weitere gewesen, auf
  // einem Host, der waehrend des Builds mit EINER Replika bedient und dabei zweimal abgestuerzt ist.
  // Der Warmer erledigt dasselbe fortlaufend, ohne Buildzeit und zur Laufzeit regelbar. Der einzige
  // Vorteil des Vorrenderns — sofort warm im Moment des Deploys — kostet hier eine Runde.
  //
  // ROTIEREND, damit keine Runde aufblaeht: pro Lauf kommen nur `--locale-langs-per-cycle` Sprachen
  // dran, ausgewaehlt ueber die Uhr, sodass ueber mehrere Laeufe alle abgedeckt sind ohne Zustand
  // zwischen den Prozessen. Voreinstellung 6 x 12 Staedte x 2 Pfade = 144 URLs je Runde; bei
  // WARM_RPS=4 sind das 36 Sekunden, und alle 33 Sprachen sind nach sechs Runden durch. Die
  // bestehenden Etappen setzen bereits ~1.500 URLs ab — diese hier soll dazu nicht ins Gewicht fallen.
  // `--skip-locale-pages` schaltet sie ab, `--locale-top=0` ebenso.
  const localeTop = Math.max(0, Number(args["locale-top"] ?? 12) || 0);
  if (!("skip-locale-pages" in args) && localeTop > 0 && slugs.length) {
    const localePaths = String(args["locale-paths"] ?? "weather,best-time-to-visit")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const perCycle = Math.max(1, Math.min(LOCALE_ROOTS.length, Number(args["locale-langs-per-cycle"]) || 6));
    // Die Uhr als Zeiger: derselbe Lauf waehlt dieselben Sprachen, der naechste die folgenden.
    const cycles = Math.ceil(LOCALE_ROOTS.length / perCycle);
    const cycle = Math.floor(Date.now() / Math.max(1, WARM_CYCLE_MS)) % cycles;
    const langs = LOCALE_ROOTS.slice(cycle * perCycle, cycle * perCycle + perCycle);
    const cities = slugs.slice(0, localeTop);
    for (const l of langs) for (const p of localePaths) for (const s of cities) urls.push(`${SITE}/${l}/${p}/${s}`);
    log(`+ ${langs.length * localePaths.length * cities.length} localized pages (cycle ${cycle + 1}/${cycles}: ${langs.join(",")})`);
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
  // P0 — warm exactly what Googlebot is currently crawling (from the nginx access-log tail). This
  // is the leg that targets the steady-state 5xx: the cold heavy verticals no other leg covers.
  // Off unless --warm-bot-paths is passed (the compose warmer enables it). --bot-window-min (default
  // 90), --bot-limit (default 800), --bot-tail-mb (default 64) tune it. Never throws.
  if ("warm-bot-paths" in args) {
    const windowMin = Math.max(5, Number(args["bot-window-min"]) || 90);
    const botLimit = Math.max(1, Number(args["bot-limit"]) || 800);
    const tailBytes = Math.max(1, Number(args["bot-tail-mb"]) || 64) * 1024 * 1024;
    const { paths: botPaths, failedCount } = await botRecentPaths({ windowMin, limit: botLimit, tailBytes });
    for (const p of botPaths) urls.push(`${SITE}${p}`);
    log(`+ ${botPaths.length} Googlebot paths (last ${windowMin} min, cap ${botLimit}${failedCount ? `, ${failedCount} recent 5xx first` : ""})`);
  }

  // --dry-run: list what WOULD be warmed and exit (verify log parsing on the VPS before enabling).
  if ("dry-run" in args) {
    log(`dry-run: ${urls.length} URLs (not fetching)`);
    for (const u of urls) console.log(u.startsWith(SITE) ? u.slice(SITE.length) || "/" : u);
    process.exit(0);
  }

  let ok = 0;
  let slow = 0;
  let fail = 0;
  let sum = 0;
  let throttled = 0;
  let stillThrottled = 0;
  const t0 = Date.now();
  const results = await pool(urls, CONCURRENCY, warm);
  for (const r of results) {
    sum += r.ms;
    if (r.status >= 200 && r.status < 400) ok++;
    else fail++;
    if (r.ms > 3000) slow++;
    if (r.throttled) throttled++;
    if (r.status === 429) stillThrottled++;
  }
  const wall = ((Date.now() - t0) / 1000).toFixed(1);
  // Report the throttling explicitly: a page left at 429 is a page still cold, and a silent count
  // would read as "warmed everything" when a fifth of the sitemap chunks were refused.
  const thr = throttled ? `, ${throttled} retried after 429${stillThrottled ? ` (${stillThrottled} STILL 429 — left cold)` : ""}` : "";
  log(`done: ${ok}/${urls.length} ok, ${fail} failed, ${slow} slow(>3s), avg ${Math.round(sum / (urls.length || 1))} ms, wall ${wall}s${thr}`);
  // Surface the slowest cold renders — these are the ones warming most benefits.
  const worst = results.filter((r) => r.status).sort((a, b) => b.ms - a.ms).slice(0, 5);
  for (const r of worst) log(`  slow ${r.ms} ms  ${r.url.replace(SITE, "")}`);
  process.exit(fail > urls.length / 2 ? 1 : 0); // non-zero only if it broadly failed
}

// Nur laufen, wenn dieses Skript AUFGERUFEN wurde — nicht, wenn es importiert wird. Ohne diese
// Weiche startet ein `import` den kompletten Warmlauf, und die Netzpruefung darunter waere die
// einzige sicherheitsrelevante Stelle der Datei, die sich nicht pruefen laesst.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((e) => {
    console.error("warm-cache failed:", e?.message || e);
    process.exit(1);
  });
}

// Fuer den Waechter in src/warm-cache-google-net.test.ts. Reine Funktionen, keine Seiteneffekte.
export { ipToBig, loadGoogleNets, makeGoogleNetCheck, isWarmablePath, GOOGLE_NETS_FILE };
