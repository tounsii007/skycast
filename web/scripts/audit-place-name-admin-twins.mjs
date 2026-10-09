#!/usr/bin/env node
/**
 * Find places whose stored name is the SAME name as their own administrative division, spelled
 * differently — the audit that produced the curated table in lib/place-name-fixes.mjs.
 *
 * GeoNames carries a municipality TWICE: once as the administrative division (feature class A,
 * ADM1…ADM4) and once as its populated seat (class P). Only the P row is loaded, so only the P
 * row's spelling becomes the page title, the h1 and every sentence that names the place in all
 * 34 languages. Where the two rows disagree the A row is usually the better one — it is the
 * administrative register — and the disagreement is exactly how the Aosta Valley's twelve
 * misspelled commune names were found:
 *
 *   3178905 PPLA3 "Chatillon"         vs ADM3 6542138 "Châtillon"
 *   6534762 PPLA3 "Saint Marcel"      vs ADM3 6536002 "Saint-Marcel"
 *   3169851 PPLA3 "Prè Saint Didier"  vs ADM3 6535963 "Pré-Saint-Didier"
 *
 * A DETECTOR, NOT A DECISION. Measured 07.10.2026: 5,083 pairs worldwide, 93 of them in Italy —
 * eleven Aosta Valley seats and 82 for the rest of the country. Those 82 were read against
 * ISTAT's register of comune denominations on 09.10.2026, joined on the ISTAT comune code rather
 * than the name, and the register backed the administrative row in all 82. That is ONE lineage
 * agreeing with itself, though, not two sources: GeoNames' Italian A rows are ISTAT-derived.
 * What the register genuinely settles is DIRECTION, and it reverses the apparent rule fifteen
 * times — six capitalisation pairs want the CAPITAL ("Morra De Sanctis" is a surname, "Bastia
 * Umbra" an adjective) and the nine hyphen/space pairs split both ways. Two of the 82 are
 * deliberately NOT corrected: 2524831 "Donorì" and 3218897 "Comèlico Superiore" would have a
 * mark removed, which is the one shape the curated table refuses (see place-name-fixes.mjs).
 * Nothing here may be applied in bulk; the output is a candidate list to READ, one name at a
 * time, against the register. The two spellings GeoNames also disagrees about silently — a leading
 * accented majuscule (Étroubles, Émarèse) is wrong on BOTH rows and only the record's own
 * alternateNames column has it — are invisible to this audit by construction.
 *
 * The pairing is narrow on purpose, and the narrowness is what makes the result readable:
 *   - joined on country|admin1|…|adminN, the deepest level the place carries — never by name
 *     or distance, so a village is never paired with the commune next door;
 *   - the two names must fold to the SAME string once diacritics, hyphens, spaces and
 *     apostrophes are gone, so "Chef-Lieu" is never offered as a correction for its commune;
 *   - and they must slugify IDENTICALLY, so nothing this prints could move an indexed URL.
 * Everything that survives all three is a spelling of one name, not two names.
 *
 * Usage (dumps in scripts/, as for the loader):
 *   node scripts/audit-place-name-admin-twins.mjs IT.txt
 *   node --max-old-space-size=6144 scripts/audit-place-name-admin-twins.mjs allCountries.txt
 *   node scripts/audit-place-name-admin-twins.mjs IT.txt --cc=IT --a1=19
 *
 * Two passes over the file (index the A rows, then stream the P rows), so allCountries.txt is
 * never held in memory. Output is TSV: id, cc, admin1, feature, population, stored, administrative.
 */
import { createReadStream, existsSync, readFileSync } from "node:fs";
import { createInterface } from "node:readline";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));

const args = process.argv.slice(2);
const files = args.filter((a) => !a.startsWith("--"));
const only = (flag) => args.find((a) => a.startsWith(`--${flag}=`))?.split("=")[1];
const ONLY_CC = only("cc");
const ONLY_A1 = only("a1");

if (!files.length) {
  console.error("usage: node scripts/audit-place-name-admin-twins.mjs <dump.txt> [...] [--cc=IT] [--a1=19]");
  process.exit(1);
}

/** The loader's own feature-code filter — audit exactly the rows that become rows in `places`. */
function loadFromLoader(name, re) {
  const src = readFileSync(resolve(__dirname, "load-geonames-db.mjs"), "utf8");
  const m = src.match(re);
  if (!m) throw new Error(`load-geonames-db.mjs: ${name} not found`);
  return m[0];
}
// eslint-disable-next-line no-new-func
const KEEP_FCODE = new Function(`${loadFromLoader("KEEP_FCODE", /const KEEP_FCODE = new Set\(\[[^\]]*\]\);/)}\nreturn KEEP_FCODE;`)();
// eslint-disable-next-line no-new-func
const slugify = new Function(
  `${loadFromLoader("TRANSLITERATE", /const TRANSLITERATE = \[[\s\S]*?\n\];/)}\n` +
  `${loadFromLoader("slugify", /function slugify\(s\) \{[\s\S]*?\n\}/)}\nreturn slugify;`,
)();

/** The identity a slug keeps: no diacritics, and hyphen/space/apostrophe all irrelevant. */
const fold = (s) => slugify(s).replace(/-/g, "");

const ADM_LEVEL = { ADM1: 1, ADM2: 2, ADM3: 3, ADM4: 4 };

async function* rows(file) {
  const p = existsSync(file) ? file : join(__dirname, file);
  if (!existsSync(p)) throw new Error(`no such dump: ${file}`);
  const rl = createInterface({ input: createReadStream(p, { encoding: "utf8" }) });
  for await (const line of rl) {
    if (!line) continue;
    yield line.split("\t");
  }
}

// ── pass 1: index every administrative division by its own code path ────────
const admName = new Map();
for (const file of files) {
  for await (const f of rows(file)) {
    if (f[6] !== "A" || !f[8]) continue;
    const lvl = ADM_LEVEL[f[7]];
    if (!lvl) continue;
    const codes = [f[10] || "", f[11] || "", f[12] || "", f[13] || ""].slice(0, lvl);
    admName.set([f[8], ...codes].join("|"), f[1]);
  }
}
process.stderr.write(`administrative records indexed: ${admName.size}\n`);

// ── pass 2: stream the loaded places and compare each with its own division ─
let places = 0;
const hits = [];
const byCc = new Map();
for (const file of files) {
  for await (const f of rows(file)) {
    if (f[6] !== "P" || !KEEP_FCODE.has(f[7])) continue;
    const cc = f[8];
    if (!cc) continue;
    if (ONLY_CC && cc !== ONLY_CC) continue;
    if (ONLY_A1 && (f[10] || "") !== ONLY_A1) continue;
    places++;
    const codes = [f[10] || "", f[11] || "", f[12] || "", f[13] || ""];
    // Deepest division first: a place's own commune outranks its province.
    for (let lvl = 4; lvl >= 1; lvl--) {
      if (!codes[lvl - 1]) continue;
      const adm = admName.get([cc, ...codes.slice(0, lvl)].join("|"));
      if (!adm) continue;
      const name = f[1];
      if (adm === name) break;                      // the two rows agree
      if (fold(adm) !== fold(name)) break;          // a DIFFERENT name, not a spelling
      if (slugify(adm) !== slugify(name)) break;    // would move the URL — never a candidate
      hits.push([f[0], cc, codes[0], f[7], Number(f[14]) || 0, name, adm].join("\t"));
      byCc.set(cc, (byCc.get(cc) || 0) + 1);
      break;
    }
  }
}

process.stderr.write(`places examined: ${places}\nspelling disagreements: ${hits.length}\n`);
process.stderr.write(
  [...byCc.entries()].sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k}=${v}`).join(" ") + "\n",
);
console.log(hits.join("\n"));
