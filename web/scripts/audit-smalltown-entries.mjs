/**
 * Which sitemap entries exist only because a place clears a POPULATION floor, without anyone
 * plausibly searching for that page?
 *
 * The floors are the site's only demand proxy: 2,000 for the primary forecast, 50,000 for the
 * secondary verticals and the forecast variants, 300,000 for the micro-niche family. A floor is a
 * blunt instrument — it says a town is big enough to have a weather page, which is true, and then
 * the same number is used to decide it is big enough for a wildfire-danger page and a
 * hub-height-wind page and a comparison against a town 200 km away, which does not follow.
 *
 * This joins the live sitemap corpus against the in-bundle gazetteers (OUTLOOK_CITIES, 38,509 rows
 * of top-200-per-country; NEARBY_POOL, 19,367 rows at or above 30k) so the question can be asked
 * with numbers instead of intuition: how far down does each family actually reach, and how many of
 * its URLs sit in a band where the page is a template with a different name in it.
 *
 *   node scripts/audit-smalltown-entries.mjs <corpus-dir>   # dir with locs/<chunk>.txt
 *
 * The gazetteers are a SUBSET of the DB, so a miss is "unknown", never "tiny" — every table below
 * reports its coverage, and the shares are of the RESOLVED rows only.
 */
import { registerHooks } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";

const SRC = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "src");
const CORPUS = process.argv[2];

registerHooks({
  resolve(specifier, context, next) {
    let target = null;
    if (specifier.startsWith("@/")) target = path.join(SRC, specifier.slice(2));
    else if (specifier.startsWith(".")) {
      const parent = context.parentURL ? fileURLToPath(context.parentURL) : SRC;
      target = path.resolve(path.dirname(parent), specifier);
    }
    if (target && !/\.[a-z]+$/i.test(target)) {
      for (const ext of [".ts", ".tsx"]) if (existsSync(target + ext)) return { url: pathToFileURL(target + ext).href, shortCircuit: true };
    }
    if (target && existsSync(target)) return { url: pathToFileURL(target).href, shortCircuit: true };
    return next(specifier, context);
  },
});
const imp = (p) => import(pathToFileURL(path.join(SRC, p)).href);
const { OUTLOOK_CITIES } = await imp("lib/outlook-cities.ts");
const { NEARBY_POOL } = await imp("lib/nearby-pool.ts");
const { citySlug } = await imp("lib/seo/place-format.ts");
const { countrySlugFromCode } = await imp("lib/slug.ts");

// "<land>/<stadt>" → { pop, cc }. The KEY MUST CARRY THE COUNTRY. Keyed on the city slug alone,
// a 280-person Italian comune inherits the population of a same-named city on another continent —
// which silently turns the small-town tail into a list of big cities and hides exactly what this
// script is looking for.
const bySlug = new Map();       // country-qualified
const byBare = new Map();       // bare slug, for /weather-compare, whose URLs carry no country
for (const c of [...OUTLOOK_CITIES, ...NEARBY_POOL]) {
  const s = citySlug(c);
  if (!s) continue;
  const k = `${countrySlugFromCode(c.countryCode)}/${s}`;
  const cur = bySlug.get(k);
  if (!cur || c.pop > cur.pop) bySlug.set(k, { pop: c.pop, cc: c.countryCode });
  // A bare compare slug resolves worldwide to the most populous bearer — mirror that.
  const bare = byBare.get(s);
  if (!bare || c.pop > bare.pop) byBare.set(s, { pop: c.pop, cc: c.countryCode });
}

const urls = [];
for (const f of readdirSync(path.join(CORPUS, "locs")).filter((f) => f.endsWith(".txt"))) {
  const chunk = f.replace(/\.txt$/, "");
  for (const u of readFileSync(path.join(CORPUS, "locs", f), "utf8").split("\n").filter(Boolean)) {
    urls.push({ chunk, path: u.replace("https://weathervio.com", "") });
  }
}

const BANDS = [2_000, 10_000, 20_000, 50_000, 100_000, 200_000, 500_000];
const de = (x) => Math.round(x).toLocaleString("de-DE");

// ── per-city families ─────────────────────────────────────────────────────────────────────────
// Every family whose URL ends in a city slug. The last segment is the slug except for the four
// forecast variants, where it is the variant and the city is one segment up.
const VARIANTS = new Set(["tomorrow", "weekend", "14-days", "hourly"]);
const perFamily = new Map();
for (const { path: p } of urls) {
  const seg = p.split("/").filter(Boolean);
  if (seg.length < 3) continue;                       // hubs, country pages, compare, …
  let family = seg[0], slug = seg[seg.length - 1];
  if (family === "weather" && VARIANTS.has(slug)) { family = `weather/${slug}`; slug = seg[seg.length - 2]; }
  const country = seg[1];
  const hit = bySlug.get(`${country}/${slug}`);
  const f = perFamily.get(family) ?? { n: 0, known: 0, pops: [] };
  f.n++;
  if (hit) { f.known++; f.pops.push(hit.pop); }
  perFamily.set(family, f);
}

console.log("── WIE WEIT REICHT JEDE FAMILIE HINUNTER? ────────────────────────────────────────");
console.log("Familie                  URLs   aufgeloest   Median      p10   " + BANDS.slice(0, 5).map((b) => `<${b / 1000}k`.padStart(8)).join(""));
const rows = [...perFamily].filter(([, f]) => f.n >= 300).sort((a, b) => b[1].n - a[1].n);
for (const [k, f] of rows) {
  if (!f.pops.length) continue;
  const s = f.pops.slice().sort((a, b) => a - b);
  const q = (t) => s[Math.floor(t * (s.length - 1))];
  const below = BANDS.slice(0, 5).map((b) => {
    const c = s.filter((x) => x < b).length;
    return `${((100 * c) / s.length).toFixed(0)}%`.padStart(8);
  });
  console.log(
    `${k.padEnd(22)} ${String(f.n).padStart(7)} ${`${((100 * f.known) / f.n).toFixed(0)}%`.padStart(10)} ${de(q(0.5)).padStart(9)} ${de(q(0.1)).padStart(8)}   ${below.join("")}`,
  );
}

// ── city comparisons ──────────────────────────────────────────────────────────────────────────
console.log("\n── STADTVERGLEICHE ───────────────────────────────────────────────────────────────");
const pairs = urls.filter((u) => u.path.startsWith("/weather-compare/")).map((u) => {
  const [a, b] = u.path.replace("/weather-compare/", "").split("-vs-");
  return { chunk: u.chunk, path: u.path, a, b, A: byBare.get(a), B: byBare.get(b) };
});
const resolved = pairs.filter((p) => p.A && p.B);
console.log(`Paare gesamt ${de(pairs.length)}, beide Seiten aufgeloest ${de(resolved.length)} (${((100 * resolved.length) / pairs.length).toFixed(0)} %)`);

const minPop = (p) => Math.min(p.A.pop, p.B.pop);
const sorted = resolved.slice().sort((x, y) => minPop(x) - minPop(y));
console.log("\nKleinere Stadt des Paares — Verteilung:");
for (const t of [0.05, 0.1, 0.25, 0.5, 0.75]) {
  console.log(`  p${String(t * 100).padStart(2)}  ${de(minPop(sorted[Math.floor(t * (sorted.length - 1))])).padStart(10)}`);
}
console.log("\nPaare nach kleinerer Stadt:");
for (const b of BANDS) {
  const c = resolved.filter((p) => minPop(p) < b).length;
  console.log(`  beide unter ${de(b).padStart(8)}: ${String(resolved.filter((p) => p.A.pop < b && p.B.pop < b).length).padStart(6)}   kleinere unter ${de(b).padStart(8)}: ${String(c).padStart(6)}  (${((100 * c) / resolved.length).toFixed(0)} %)`);
}

// The pairing that has no premise: two small towns, different countries, nothing linking them.
const cross = resolved.filter((p) => p.A.cc !== p.B.cc);
const smallCross = cross.filter((p) => minPop(p) < 100_000);
const bothSmallCross = cross.filter((p) => p.A.pop < 100_000 && p.B.pop < 100_000);
console.log(`\nLaenderuebergreifend: ${de(cross.length)}`);
console.log(`  davon kleinere Seite < 100k: ${de(smallCross.length)}`);
console.log(`  davon BEIDE < 100k:          ${de(bothSmallCross.length)}`);
console.log("\nBeispiele (beide klein, verschiedene Laender):");
for (const p of bothSmallCross.slice(0, 12)) {
  console.log(`  ${p.path.padEnd(46)} ${p.A.cc} ${de(p.A.pop).padStart(8)}  vs  ${p.B.cc} ${de(p.B.pop).padStart(8)}`);
}
console.log("\nBeispiele (kleinstes Paar ueberhaupt):");
for (const p of sorted.slice(0, 12)) {
  console.log(`  ${p.path.padEnd(46)} ${p.A.cc} ${de(p.A.pop).padStart(8)}  vs  ${p.B.cc} ${de(p.B.pop).padStart(8)}`);
}
