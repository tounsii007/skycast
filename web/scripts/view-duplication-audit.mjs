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
    out.get(name).push(m[1]);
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

const fam = await families();
const names = ONLY.length ? ONLY : [...fam.keys()].filter((n) => !["variants", "core", "maps"].includes(n));
console.log(`families: ${names.length}, ${PER} pages each\n`);

const rows = [];
for (const name of names) {
  const chunks = fam.get(name);
  if (!chunks) { console.log(`${name}: unknown`); continue; }
  let urls = [];
  try {
    const xml = await text(chunks[0]);
    urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  } catch { console.log(`${name}: sitemap unreadable`); continue; }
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
  rows.push({
    name,
    pool: urls.length * chunks.length,
    pages: masked.length,
    templates: groups.size,
    largest: Math.max(...groups.values()),
    median: js.length ? js[js.length >> 1] : 0,
    max: js.length ? js[js.length - 1] : 0,
    words: Math.round(masked.reduce((s, m) => s + m.split(" ").length, 0) / masked.length),
  });
  const r = rows[rows.length - 1];
  console.log(
    `${name.padEnd(20)} pool ~${String(r.pool).padStart(7)}  templates ${String(r.templates).padStart(3)}/${r.pages}` +
    `  largest ${String(r.largest).padStart(3)}  jaccard ${r.median.toFixed(3)}/${r.max.toFixed(3)}  ${r.words}w`,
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
const HEALTHY = 0.45; // the primary city page, /weather/<country>/<city> — prose written from data
rows.sort((a, b) => b.median - a.median);
console.log("\n── most template-like first ──");
for (const r of rows) {
  const priority = Math.max(0, r.median - HEALTHY) * r.pool;
  console.log(
    `${r.median.toFixed(3)}  ${r.name.padEnd(20)} ~${String(r.pool).padStart(7)} URLs · ${String(r.words).padStart(4)} words` +
    `${priority > 0 ? ` · priority ${Math.round(priority).toLocaleString("en")}` : ""}`,
  );
}
console.log("\npriority = (median − 0.45) × pool: how much repeated prose a family actually serves.");
console.log("reference — /weather-compare measured 0.629 here BEFORE the v1.23.23 fix reached production.");
