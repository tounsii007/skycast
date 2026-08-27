// Duplicate-text audit ACROSS view families — which of the site's per-place verticals repeat
// themselves the way the comparison pages did?
//
// The comparison pages were fixed in v1.23.23 after a live measurement showed 23 of 123 sampled
// pages sharing one 439-word template word for word. That pool is 30,000 URLs. The specialist
// verticals are far bigger — /uv-index, /heat-stress, /fire-weather, /farming-weather,
// /wind-energy, /solar-weather, /rain-nowcast, /air-quality and /mountain-weather list 60,000
// URLs EACH — so the same defect there costs proportionally more.
//
// ONE RULER FOR EVERY FAMILY. Markup differs per view, so this reads what every view has: the
// paragraphs, the FAQ answers out of the page's own FAQPage node, and the meta description. Then
// it masks the place name (from the H1) and every digit, because unmasked the pages differ by
// their city and today's numbers while the prose is identical — which is exactly the illusion
// this is meant to dispel.
//
// Compare with scripts/compare-duplication-audit.mjs, which measures the comparison view's exact
// prose blocks. Same method, narrower reach; the numbers are close but not interchangeable.
//
// Usage (from web/):
//   node scripts/view-duplication-audit.mjs [pagesPerFamily] [familiesCsv]
//   e.g.  node scripts/view-duplication-audit.mjs 25
//         node scripts/view-duplication-audit.mjs 40 uv-index,heat-stress
const BASE = process.env.AUDIT_BASE || "https://weathervio.com";
const PER = Number(process.argv[2] || 25);
const ONLY = (process.argv[3] || "").split(",").filter(Boolean);
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0 Safari/537.36";

/** Sitemaps publish ABSOLUTE production URLs. Reading the index from a local server and then
 *  following those links crawls production while the operator believes they are measuring their
 *  own build — and the two runs come back identical to three decimals, which reads as a stable
 *  measurement rather than as the same measurement twice. Every URL taken out of a sitemap goes
 *  through here. */
const onBase = (loc) => {
  try {
    const u = new URL(loc);
    const b = new URL(BASE);
    u.protocol = b.protocol;
    u.host = b.host;
    return u.toString();
  } catch {
    return loc;
  }
};

const text = async (url) => {
  const res = await fetch(url, { headers: { "user-agent": UA, "accept-language": "en" } });
  if (!res.ok) throw new Error(String(res.status));
  return res.text();
};

/** family → every sitemap chunk it lists. A family is the chunk name minus its -N suffix. */
async function families() {
  const index = await text(`${BASE}/sitemap.xml`);
  const out = new Map();
  for (const m of index.matchAll(/<loc>([^<]+)<\/loc>/g)) {
    const name = m[1].replace(/.*\/sitemaps\//, "").replace(/-\d+\.xml$/, "").replace(/\.xml$/, "");
    if (!out.has(name)) out.set(name, []);
    out.get(name).push(onBase(m[1]));
  }
  return out;
}

const TAG = /<[^>]+>/g;
const unesc = (s) =>
  s.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"')
   .replace(/&#(\d+);/g, (_, d) => String.fromCharCode(+d)).replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCharCode(parseInt(h, 16)));

/** The prose every view has: paragraphs, the FAQ answers it publishes, the meta description. */
function prose(html) {
  const faq = [];
  for (const m of html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
    let ld;
    try { ld = JSON.parse(m[1]); } catch { continue; }
    for (const node of Array.isArray(ld) ? ld : [ld]) {
      if (node?.["@type"] !== "FAQPage") continue;
      for (const it of node.mainEntity ?? []) faq.push(`${it.name} ${it.acceptedAnswer?.text ?? ""}`);
    }
  }
  const ps = [...html.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/g)].map((m) => unesc(m[1].replace(TAG, "")));
  const desc = /<meta name="description" content="([^"]*)"/.exec(html)?.[1] ?? "";
  return [desc, ...ps, ...faq].join(" ");
}

/** The place this page is about, so it can be masked out — H1 first, then the title. */
function place(html) {
  const h1 = unesc((/<h1[^>]*>([\s\S]*?)<\/h1>/.exec(html)?.[1] ?? "").replace(TAG, "")).trim();
  const title = unesc((/<title>([\s\S]*?)<\/title>/.exec(html)?.[1] ?? "")).trim();
  const words = `${h1} ${title.split(/[|·—–]/)[0]}`.split(/[\s,()]+/).filter((w) => /^[A-ZÀ-Ý]/.test(w) && w.length > 2);
  return [...new Set(words)];
}

const mask = (s, nm) => {
  let t = s.replace(/\s+/g, " ").trim();
  for (const n of [...nm].sort((a, b) => b.length - a.length)) t = t.split(n).join("<X>");
  return t.replace(/[\d][\d.,:  %°]*/g, "#");
};
const shingles = (s, k = 5) => {
  const w = s.toLowerCase().match(/[\p{L}\p{N}<>#]+/gu) ?? [];
  return new Set(Array.from({ length: Math.max(0, w.length - k + 1) }, (_, i) => w.slice(i, i + k).join(" ")));
};

/** AUDIT_PATHS: a file of one path per line, family = the first segment. Bypasses the sitemap.
 *
 *  A local dev server cannot supply the sitemap: the place lists come from the database, so the
 *  chunks render EMPTY and every family reports "only 0 URLs". Measuring a build before it ships
 *  needs a list from somewhere else, and this is that somewhere. Same ruler either way — pass the
 *  identical file to a local run and a production run and the two numbers are comparable. */
const PATHS_FILE = process.env.AUDIT_PATHS || "";
const fam = PATHS_FILE
  ? await (async () => {
      const { readFileSync } = await import("node:fs");
      const out = new Map();
      for (const line of readFileSync(PATHS_FILE, "utf8").split("\n")) {
        const path = line.trim();
        if (!path || path.startsWith("#")) continue;
        const family = path.replace(/^\//, "").split("/")[0];
        if (!out.has(family)) out.set(family, []);
        out.get(family).push(onBase(new URL(path, BASE).toString()));
      }
      return out;
    })()
  : await families();
const names = ONLY.length ? ONLY : [...fam.keys()].filter((n) => !["variants", "core", "maps"].includes(n));
console.log(`families: ${names.length}, ${PER} pages each\n`);

const rows = [];
for (const name of names) {
  const chunks = fam.get(name);
  if (!chunks) { console.log(`${name}: unknown`); continue; }
  let urls = [];
  if (PATHS_FILE) {
    urls = chunks; // already page URLs, not chunk links
  } else {
    try {
      const xml = await text(chunks[0]);
      urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => onBase(m[1]));
    } catch { console.log(`${name}: sitemap unreadable`); continue; }
  }
  if (urls.length < 4) { console.log(`${name}: only ${urls.length} URLs — skipped`); continue; }
  const step = Math.max(1, Math.floor(urls.length / PER));
  const sample = urls.filter((_, i) => i % step === 0).slice(0, PER);

  const masked = [];
  for (const u of sample) {
    try {
      const html = await text(u); // sequential ON PURPOSE: parallel requests get a degraded render
      masked.push(mask(prose(html), place(html)));
    } catch { /* a 404/500 in the sample is not the thing being measured */ }
  }
  if (masked.length < 4) { console.log(`${name}: only ${masked.length} pages fetched — skipped`); continue; }

  const groups = new Map();
  for (const m of masked) groups.set(m, (groups.get(m) ?? 0) + 1);
  // NOT `masked.map(shingles)` — map passes the index as the second argument, which would land
  // in `k` and give every page a different shingle length (and a Jaccard of 0.000 that looks
  // like a triumph).
  const sh = masked.map((m) => shingles(m));
  const js = [];
  for (let i = 0; i < sh.length; i++) {
    for (let j = i + 1; j < sh.length; j++) {
      let inter = 0;
      for (const g of sh[i]) if (sh[j].has(g)) inter++;
      const uni = sh[i].size + sh[j].size - inter;
      if (uni) js.push(inter / uni);
    }
  }
  js.sort((a, b) => a - b);

  // The shingles this family puts on (nearly) every one of its pages. Careful: that set is NOT
  // the floor. It contains the site chrome AND the family's own boilerplate prose — and the
  // boilerplate is precisely what should go, so treating it as immovable would let the guiltiest
  // views declare themselves optimal. The floor is computed after the loop, from what these sets
  // have in COMMON ACROSS FAMILIES: that intersection is the navigation, the footer and the shell,
  // which no amount of writing removes.
  const seen = new Map();
  for (const s of sh) for (const g of s) seen.set(g, (seen.get(g) ?? 0) + 1);
  const ubiquitous = new Set([...seen].filter(([, n]) => n >= masked.length * 0.95).map(([g]) => g));
  const avg = sh.reduce((s, x) => s + x.size, 0) / sh.length;

  rows.push({
    name,
    pool: urls.length * chunks.length,
    pages: masked.length,
    median: js.length ? js[js.length >> 1] : 0,
    max: js.length ? js[js.length - 1] : 0,
    ubiquitous,
    avg,
    words: Math.round(masked.reduce((s, m) => s + m.split(" ").length, 0) / masked.length),
  });
  const r = rows[rows.length - 1];
  console.log(
    `${name.padEnd(20)} pool ~${String(r.pool).padStart(7)}  jaccard ${r.median.toFixed(3)}` +
    `  own-boilerplate ${r.ubiquitous.size}/${Math.round(avg)} shingles  ${r.words}w`,
  );
}

// RANK BY THE MEDIAN, NOT BY THE TEMPLATE COUNT. This extraction takes every <p> on the page, so
// a single nearby-city chip or a country name in a link list is enough to make two pages differ
// as exact strings — `largest` comes back as 1 almost everywhere and says nothing. The median
// shingle overlap degrades gracefully instead, and it is the number that separates a view whose
// prose is written from data (travel 0.009, best-weather 0.109) from one whose prose is a
// template with a name in it.
//
// The absolute values are inflated by nav and footer, which every page shares. That is fine for
// RANKING families against each other, which is what this is for; it is not comparable with
// compare-duplication-audit.mjs, which reads only the comparison view's own prose blocks.
// THE SITE CHROME, measured rather than assumed: what the per-family "on every page" sets have in
// common across DIFFERENT views is the navigation, the footer and the shell — the part no view can
// write away. A shingle that is ubiquitous in one family only is that family's own boilerplate.
const CHROME_FAMILIES = 3; // in at least this many families before it counts as site-wide
const tally = new Map();
for (const r of rows) for (const g of r.ubiquitous) tally.set(g, (tally.get(g) ?? 0) + 1);
const chrome = [...tally.values()].filter((n) => n >= Math.min(CHROME_FAMILIES, rows.length)).length;

// A page of L shingles that shares ONLY the chrome with its sibling scores chrome/(2L − chrome).
// So the SAME chrome costs a short page far more than a long one: it is a fixed number of
// shingles divided by however much unique writing surrounds it.
const target = (avg) => (avg > chrome ? chrome / (2 * avg - chrome) : 1);

for (const r of rows) {
  r.target = target(r.avg);
  r.gap = Math.max(0, r.median - r.target);
}
// Rank by removable repetition — the gap above the view's own reachable target, times the pool.
// A view whose pages are simply SHORT carries a high target and is not thereby guilty.
rows.sort((a, b) => b.gap * b.pool - a.gap * a.pool);
console.log(`\nsite chrome: ${chrome} shingles present on 95%+ of the pages of ${Math.min(CHROME_FAMILIES, rows.length)}+ families\n`);
console.log("── most removable repetition first ──");
console.log(`${"family".padEnd(20)} ${"now".padStart(6)} ${"target".padStart(6)} ${"gap".padStart(6)}  ${"URLs".padStart(7)}  removable`);
for (const r of rows) {
  console.log(
    `${r.name.padEnd(20)} ${r.median.toFixed(3).padStart(6)} ${r.target.toFixed(3).padStart(6)} ${r.gap.toFixed(3).padStart(6)}` +
    `  ${String(r.pool).padStart(7)}  ${Math.round(r.gap * r.pool).toLocaleString("en")}`,
  );
}
console.log("\nnow    = median pairwise overlap after masking names and digits");
console.log("target = two pages sharing ONLY the site chrome, at this view's page length —");
console.log("         the best it can reach without shortening the shell");
console.log("gap    = repeated PROSE above that: the part writing can remove");
console.log("removable = gap × pool: how much of it the family actually serves");
