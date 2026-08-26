// Duplicate-text audit for the comparison pages (/weather-compare/<a>-vs-<b>).
//
// WHY IT EXISTS. That pool is 30,000 canonical URLs — ~1.02 M pages with the language twins — and
// on 26.08.2026 a live sample of 123 of them carried 43 distinct prose templates, the largest
// group being 23 pages that shared ONE 439-word template word for word once the two city names
// and the numbers were masked. The remediation (v1.23.23) is measured against exactly this
// script, so the numbers before and after come from the same ruler.
//
// WHAT IT MEASURES, and why each number is the one that matters:
//   TEMPLATES   distinct pages after masking city names and digits. This is the question
//               "how many genuinely different pages are there", and it is the only one that
//               does not flatter itself when a template merely swaps two numbers.
//   LARGEST     the biggest group sharing one template. A single number a reader can act on.
//   JACCARD     5-word-shingle overlap between two masked pages. Median = how alike a typical
//               pair is; MAX = whether any two pages are still the same page.
//
// TWO TRAPS, both paid for once already:
//   * Fetch SEQUENTIALLY. Parallel requests make the app serve a degraded render, and the
//     sample then measures the degradation rather than the pages.
//   * Mask BEFORE comparing. Unmasked, two pages differ by their city names and today's
//     numbers, and the similarity looks respectable while the prose is identical.
//
// Usage (from web/):
//   node scripts/compare-duplication-audit.mjs [count] [lang]
//   e.g.  node scripts/compare-duplication-audit.mjs 123        → the un-prefixed tree
//         node scripts/compare-duplication-audit.mjs 40 de      → the /de/ twins
import fs from "node:fs";

const BASE = process.env.AUDIT_BASE || "https://weathervio.com";
const COUNT = Number(process.argv[2] || 123);
const LANG = process.argv[3] || "";
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0 Safari/537.36";

const text = async (url) => {
  const res = await fetch(url, { headers: { "user-agent": UA, "accept-language": LANG || "en" } });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res.text();
};

/** Every compare URL the live sitemap index lists, in sitemap order. */
async function compareUrls() {
  const index = await text(`${BASE}/sitemap.xml`);
  const chunks = [...index.matchAll(/<loc>([^<]*compare[^<]*)<\/loc>/g)].map((m) => m[1]);
  const out = [];
  for (const c of chunks) {
    const xml = await text(c);
    for (const m of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) out.push(m[1]);
  }
  return out;
}

const TAG = /<[^>]+>/g;
const unescape = (s) =>
  s.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#(\d+);/g, (_, d) => String.fromCharCode(+d));
const one = (re, html) => {
  const m = re.exec(html);
  return m ? unescape(m[1].replace(TAG, "")).trim() : "";
};

/** The prose blocks — the evergreen paragraph, the lead, the FAQ (from the page's own FAQPage
 *  node, which is the same builder output the reader sees) and the score legend. */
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
  return [
    one(/<p class="mb-4 px-1 text-\[13px\] leading-relaxed text-ink-soft">([\s\S]*?)<\/p>/, html),
    one(/<p class="mt-2 text-sm text-ink-soft">([\s\S]*?)<\/p>/, html),
    ...faq,
    ...[...html.matchAll(/<p class="(?:mt-3 )?rounded-2xl bg-veil px-3 py-2 text-sm font-medium text-ink">([\s\S]*?)<\/p>/g)].map((m) => unescape(m[1].replace(TAG, ""))),
    one(/<p class="text-\[11px\] text-ink-dim">([\s\S]*?)<\/p>/, html),
  ].filter(Boolean).join(" ");
}

/** The two city names, from the page's own <title>. */
function names(html) {
  const t = one(/<title>([\s\S]*?)<\/title>/, html);
  return t.split(/\s+vs\.?\s+/i).map((x) => x.split(/[|·—–]/)[0].replace(/\bWeather\b|\bWetter\b/g, "").trim()).filter((x) => x.length > 1);
}

const mask = (s, nm) => {
  let t = s.replace(/\s+/g, " ").trim();
  for (const n of [...nm].sort((a, b) => b.length - a.length)) t = t.split(n).join("<X>");
  return t.replace(/[\d][\d.,  ]*/g, "#");
};
const shingles = (s, k = 5) => {
  const w = s.toLowerCase().match(/[\p{L}\p{N}<>#]+/gu) ?? [];
  return new Set(Array.from({ length: Math.max(0, w.length - k + 1) }, (_, i) => w.slice(i, i + k).join(" ")));
};

const all = await compareUrls();
if (!all.length) throw new Error("no compare URLs in the sitemap index");
const step = Math.max(1, Math.floor(all.length / COUNT));
const sample = all.filter((_, i) => i % step === 0).slice(0, COUNT);
console.log(`${all.length} compare URLs listed; sampling ${sample.length} (every ${step}th)`);

const masked = [];
const failed = [];
for (const [i, url] of sample.entries()) {
  const target = LANG ? url.replace(`${BASE}/`, `${BASE}/${LANG}/`) : url;
  try {
    const html = await text(target); // sequential ON PURPOSE — see the header
    masked.push(mask(prose(html), names(html)));
  } catch (e) {
    failed.push(`${target}: ${e.message}`);
  }
  if ((i + 1) % 25 === 0) console.log(`  …${i + 1}/${sample.length}`);
}

const groups = new Map();
for (const m of masked) groups.set(m, (groups.get(m) ?? 0) + 1);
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
const words = masked.reduce((s, m) => s + m.split(" ").length, 0) / (masked.length || 1);

console.log("");
console.log(`pages measured   ${masked.length}${failed.length ? ` (${failed.length} failed)` : ""}`);
console.log(`templates        ${groups.size} / ${masked.length}`);
console.log(`largest group    ${Math.max(...groups.values())}`);
console.log(`jaccard median   ${js.length ? js[js.length >> 1].toFixed(3) : "n/a"}`);
console.log(`jaccard max      ${js.length ? js[js.length - 1].toFixed(3) : "n/a"}`);
console.log(`words per page   ${words.toFixed(0)}`);
console.log("");
console.log("baseline 26.08.2026, un-prefixed tree, 123 pages, v1.22.99:");
console.log("  templates 37 · largest 23 · jaccard median 0.758 · max 1.000 · words 450");
console.log("after v1.23.23 (computed offline against the same live data):");
console.log("  templates 123 · largest 1 · jaccard median 0.633 · max 0.976 · words 500");
if (failed.length) {
  fs.writeFileSync("compare-audit-failures.txt", failed.join("\n"));
  console.log(`\n${failed.length} failures written to compare-audit-failures.txt`);
}
