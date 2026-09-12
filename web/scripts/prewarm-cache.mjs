// Warm the ISR / shared-cache entries of the most visited pages after a deploy.
//
// Why: a page nobody has requested since the last deploy renders cold, and a cold city page took
// 2-10 s to first byte in the live check of 12.09.2026 (Paris 7.0 s, Marburg 4.3 s, Berlin 3.4 s,
// /travel-weather 10.5 s) against 5-40 ms once cached. With ~1.17 M city URLs a first visitor — and
// Googlebot — almost always meets the cold path. This walks the sitemap index and requests the
// chunks that matter most (the app views, then the city chunks in the index's own order), a few at
// a time, so the first real visitor finds them warm.
//
//   node scripts/prewarm-cache.mjs                         # BASE=https://weathervio.com, defaults
//   BASE=http://127.0.0.1:3010 node scripts/prewarm-cache.mjs --city-chunks 1 --limit 200
//   node scripts/prewarm-cache.mjs --langs de,fr --concurrency 4
//
// Options (all optional):
//   --city-chunks N   how many cities-* chunks to walk (default 2)
//   --categories a,b  extra non-city categories to include (default: core, travel, news, events)
//   --langs a,b       also warm these localized twins (read from each URL's hreflang alternates)
//   --limit N         stop after N URLs in total (default 5000)
//   --concurrency N   parallel requests (default 4 — gentle on the origin)
//
// Reads only public URLs with plain GETs; safe to re-run. Prints a TTFB summary at the end.
const args = process.argv.slice(2);
const opt = (name, dflt) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] ? args[i + 1] : dflt;
};
const BASE = (process.env.BASE || "https://weathervio.com").replace(/\/+$/, "");
const CITY_CHUNKS = Number(opt("city-chunks", "2"));
const CATEGORIES = opt("categories", "core,travel,news,events").split(",").filter(Boolean);
const LANGS = opt("langs", "").split(",").filter(Boolean);
const LIMIT = Number(opt("limit", "5000"));
const CONCURRENCY = Math.max(1, Number(opt("concurrency", "4")));
const UA = "weathervio-prewarm/1.0 (+cache warm-up after deploy)";

async function text(url) {
  const r = await fetch(url, { headers: { "user-agent": UA } });
  if (!r.ok) throw new Error(`${r.status} ${url}`);
  return r.text();
}

const index = await text(`${BASE}/sitemap.xml`);
const chunkUrls = [...index.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const wanted = chunkUrls.filter((u) => {
  const m = /\/sitemaps\/(.+)-(\d+)\.xml$/.exec(u);
  if (!m) return false;
  const [, cat, n] = m;
  if (cat === "cities") return Number(n) < CITY_CHUNKS;
  return CATEGORIES.includes(cat);
});

const urls = [];
for (const chunk of wanted) {
  const xml = await text(chunk.replace(/^https?:\/\/[^/]+/, BASE));
  for (const block of xml.matchAll(/<url>([\s\S]*?)<\/url>/g)) {
    const loc = /<loc>([^<]+)<\/loc>/.exec(block[1])?.[1];
    if (loc) urls.push(loc);
    for (const lang of LANGS) {
      const alt = new RegExp(`hreflang="${lang}" href="([^"]+)"`).exec(block[1])?.[1];
      if (alt) urls.push(alt);
    }
    if (urls.length >= LIMIT) break;
  }
  if (urls.length >= LIMIT) break;
}

const targets = urls.slice(0, LIMIT).map((u) => u.replace(/^https?:\/\/[^/]+/, BASE));
console.log(`warming ${targets.length} URLs from ${wanted.length} chunks, concurrency ${CONCURRENCY}`);

const times = [];
let failed = 0;
let next = 0;
async function worker() {
  while (next < targets.length) {
    const url = targets[next++];
    const t0 = performance.now();
    try {
      const r = await fetch(url, { headers: { "user-agent": UA } });
      const ttfb = performance.now() - t0;
      await r.arrayBuffer();
      if (!r.ok) failed++;
      times.push(ttfb);
      if (times.length % 100 === 0) console.log(`  ${times.length}/${targets.length}`);
    } catch {
      failed++;
    }
  }
}
await Promise.all(Array.from({ length: CONCURRENCY }, worker));

times.sort((a, b) => a - b);
const q = (p) => Math.round(times[Math.min(times.length - 1, Math.floor(p * times.length))] || 0);
console.log(`done: ${times.length} ok, ${failed} failed · TTFB p50 ${q(0.5)} ms · p90 ${q(0.9)} ms · max ${q(1)} ms`);
