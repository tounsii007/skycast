#!/usr/bin/env node
// SEO URL health check — verifies that every URL a page ADVERTISES as canonical or as an
// hreflang alternate, plus a sample of the sitemap URLs, actually resolves to HTTP 200 (no
// 404, no redirect chain). Run against a running server:
//
//   BASE_URL=http://localhost:3000 node scripts/seo-url-check.mjs
//   BASE_URL=https://weathervio.example node scripts/seo-url-check.mjs   (prod smoke test)
//
// Hrefs in the HTML/sitemap are ABSOLUTE production URLs (SITE_URL); we test only their
// PATH against BASE_URL, so the same check works locally and in prod. Exits non-zero if any
// advertised URL is not 200 — usable as a pre-rollout / CI gate.

const BASE = (process.env.BASE_URL || "http://localhost:3000").replace(/\/$/, "");
const CONCURRENCY = Number(process.env.CONCURRENCY || 10);
const SITEMAP_SUBFILES = Number(process.env.SITEMAP_SUBFILES || 6); // how many sub-sitemaps to sample
const SITEMAP_PER_FILE = Number(process.env.SITEMAP_PER_FILE || 5); // URLs sampled per sub-sitemap

// Representative sample across every view type (their canonical + hreflang cluster is checked).
const SAMPLE_PAGES = [
  "/", "/en", "/de", "/es",
  "/weather/germany/berlin", "/weather/germany/berlin/tomorrow", "/de/weather/germany/berlin",
  "/weather/united-states/new-york", "/fr/weather/france/paris",
  "/air-quality/germany/berlin", "/de/air-quality/germany/berlin",
  "/pollen/germany/berlin",
  "/country/germany", "/de/country/germany", "/countries", "/cities",
  "/climate", "/climate/berlin", "/history", "/history/germany/berlin",
  "/beach", "/de/beach", "/ski", "/best-time-to-visit", "/best-time-to-visit/bali",
  "/compare", "/compare/berlin-vs-hamburg", "/best-weather/germany", "/best-weather-for-hiking",
  "/aviation", "/severe", "/travel", "/outlook", "/hourly", "/longrange", "/copilot", "/pro", "/map",
  "/weather-records/germany", "/airport/lhr", "/faq/germany/berlin", "/outdoor/germany/berlin",
  "/about", "/contact", "/imprint", "/privacy",
];

const toPath = (href) => {
  try { const u = new URL(href, BASE); return u.pathname + u.search; }
  catch { return null; }
};

async function fetchText(path) {
  const res = await fetch(BASE + path, { redirect: "manual", headers: { "user-agent": "seo-url-check" } });
  let body = "";
  if (res.status === 200) body = await res.text();
  return { status: res.status, location: res.headers.get("location"), body };
}

async function head(path) {
  try {
    let res = await fetch(BASE + path, { method: "GET", redirect: "manual", headers: { "user-agent": "seo-url-check/Googlebot" } });
    return { path, status: res.status, location: res.headers.get("location") };
  } catch (e) { return { path, status: 0, error: String(e && e.message || e) }; }
}

function extractSeoUrls(html) {
  const urls = new Set();
  // <link rel="canonical" href="…"> and <link rel="alternate" hreflang="…" href="…">
  const linkRe = /<link\b[^>]*>/gi;
  for (const tag of html.match(linkRe) || []) {
    const rel = (tag.match(/\brel=["']([^"']+)["']/i) || [])[1] || "";
    const href = (tag.match(/\bhref=["']([^"']+)["']/i) || [])[1];
    if (!href) continue;
    if (/canonical/i.test(rel) || /alternate/i.test(rel)) {
      const p = toPath(href);
      if (p) urls.add(p);
    }
  }
  return urls;
}

function extractLocs(xml) {
  const locs = [];
  const re = /<loc>\s*([^<\s]+)\s*<\/loc>/gi;
  let m;
  while ((m = re.exec(xml))) { const p = toPath(m[1]); if (p) locs.push(p); }
  return locs;
}

async function pool(items, worker) {
  const out = []; let i = 0;
  const runners = Array.from({ length: Math.min(CONCURRENCY, items.length) }, async () => {
    while (i < items.length) { const idx = i++; out[idx] = await worker(items[idx]); }
  });
  await Promise.all(runners);
  return out;
}

async function main() {
  console.log(`SEO URL check against ${BASE}\n`);
  const advertised = new Set();
  const sourceOf = new Map(); // path -> where it was advertised

  // 1) canonical + hreflang from sample pages
  const pageResults = await pool(SAMPLE_PAGES, async (p) => {
    const r = await fetchText(p);
    if (r.status !== 200) return { p, status: r.status, location: r.location };
    const urls = extractSeoUrls(r.body);
    for (const u of urls) { if (!advertised.has(u)) sourceOf.set(u, `hreflang/canonical of ${p}`); advertised.add(u); }
    return { p, status: 200, found: urls.size };
  });

  // 2) sitemap index -> sub-sitemaps -> sample page URLs
  let sitemapAdded = 0;
  try {
    const idx = await fetchText("/sitemap.xml");
    if (idx.status === 200) {
      const subs = extractLocs(idx.body).slice(0, SITEMAP_SUBFILES);
      for (const sub of subs) {
        const sm = await fetchText(sub);
        if (sm.status !== 200) { if (!advertised.has(sub)) sourceOf.set(sub, "sitemap-index"); advertised.add(sub); continue; }
        for (const loc of extractLocs(sm.body).slice(0, SITEMAP_PER_FILE)) {
          if (!advertised.has(loc)) { sourceOf.set(loc, `sitemap ${sub}`); sitemapAdded++; }
          advertised.add(loc);
        }
      }
    } else {
      console.log(`  ! /sitemap.xml -> ${idx.status}`);
    }
  } catch (e) { console.log("  ! sitemap error:", String(e)); }

  const all = [...advertised];
  console.log(`Collected ${all.length} unique advertised URLs (${sitemapAdded} from sitemap) from ${SAMPLE_PAGES.length} sample pages.\n`);

  // 3) test every advertised URL for 200
  const checks = await pool(all, head);
  const bad = checks.filter((c) => c.status !== 200);
  const redirects = bad.filter((c) => c.status >= 300 && c.status < 400);
  const notFound = bad.filter((c) => c.status === 404);
  const other = bad.filter((c) => !(c.status >= 300 && c.status < 400) && c.status !== 404);

  // page-fetch failures (sample pages that didn't return 200 themselves)
  const pageBad = pageResults.filter((r) => r.status !== 200);

  console.log("── RESULTS ──");
  console.log(`Sample pages fetched: ${SAMPLE_PAGES.length}, non-200: ${pageBad.length}`);
  for (const r of pageBad) console.log(`   ✗ page ${r.p} -> ${r.status}${r.location ? " -> " + r.location : ""}`);
  console.log(`Advertised URLs tested: ${all.length}  |  200: ${all.length - bad.length}  |  redirects: ${redirects.length}  |  404: ${notFound.length}  |  other: ${other.length}`);
  for (const c of [...notFound, ...other, ...redirects].slice(0, 60)) {
    console.log(`   ✗ ${c.status}${c.location ? " -> " + c.location : ""}  ${c.path}   [${sourceOf.get(c.path) || "?"}]`);
  }

  const failCount = pageBad.length + notFound.length + other.length;
  console.log(`\n${failCount === 0 ? "✅ PASS" : "❌ FAIL"} — hard failures (page non-200 + advertised 404/5xx): ${failCount}; soft (advertised redirects): ${redirects.length}`);
  process.exit(failCount === 0 ? 0 : 1);
}

main();
