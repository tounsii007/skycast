// Fills the LATIN-script gaps in CITY_EXONYMS from Wikidata.
//
// WHY A SCRIPT AND NOT HAND-WRITTEN ROWS. The table is strong for de/it/es/pt/pl/nl and empty for
// sk, sl, lt, lv, et, fi, sv, nb, is, ca — ten languages where nobody on this side can verify a
// spelling. A wrong exonym is worse than none: localizedCity() has no fallback that notices, so it
// would sit in headings, breadcrumbs and JSON-LD of tens of thousands of pages. Wikidata labels are
// sourced and checkable, which is the whole point of taking them from there instead of memory.
//
// DISAMBIGUATION. "Rome"@en matches both Q220 (Italy) and Q6580 (Georgia, USA). The query keeps
// only items that are a city (P31/P279* Q515) and picks the most populous match (P1082) — the same
// rule place-major-exonyms already documents for same-name pairs ("Suzhou" -> 苏州, 6.7M).
//
// FILL-ONLY. An existing spelling is never overwritten: those were reviewed by speakers. Only a
// language with no entry for that city gets one, and only when the label actually DIFFERS from the
// English name — "Madrid" is "Madrid" in every one of these languages and does not belong in an
// exonym table.
//
// Usage:  node scripts/import-city-exonyms.mjs [--limit N] [--apply]
//         without --apply it only reports what it would add.

import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const HERE = dirname(fileURLToPath(import.meta.url));
const SRC = join(HERE, "..", "src", "lib", "place-i18n.ts");
const UA = "weathervio-exonym-import/1.0 (https://weathervio.com; contact@weathervio.com)";
const ENDPOINT = "https://query.wikidata.org/sparql";

// The languages the table is missing entirely, plus the thin ones worth topping up.
const TARGET = ["cs", "sk", "hu", "ro", "hr", "sl", "lt", "lv", "et", "fi", "da", "sv", "nb", "is", "ca", "tr", "vi"];

/** Labels that are the accepted city name but collide with the country's name in that language. */
const AMBIGUOUS_WITH_COUNTRY = new Set(["sk:Mexiko"]);

const args = process.argv.slice(2);
const APPLY = args.includes("--apply");
const LIMIT = Number((args.find((a) => a.startsWith("--limit")) || "").split("=")[1] || args[args.indexOf("--limit") + 1] || 0) || 0;

/** Every spelling THIS row already carries — its own aliases are not collisions. */
const ownNames = (row) => new Set([...row.raw.matchAll(/[a-z]{2}: "([^"]+)"/g)].map((m) => m[1].toLowerCase()));

/** Parse the CITY_EXONYMS array into {raw, en, langs:Set} rows, in file order. */
function parseTable(src) {
  const start = src.indexOf("const CITY_EXONYMS: Names[] = [");
  if (start < 0) throw new Error("CITY_EXONYMS not found");
  const end = src.indexOf("\n];", start);
  const body = src.slice(start, end);
  const rows = [];
  for (const m of body.matchAll(/^\s*\{ en: "([^"]+)".*$/gm)) {
    const raw = m[0];
    rows.push({ raw, en: m[1], langs: new Set([...raw.matchAll(/\b([a-z]{2}): "/g)].map((x) => x[1])) });
  }
  return { start, end, rows };
}

const sparql = (names) => `
SELECT ?en ?item ?pop ?lang ?label WHERE {
  VALUES ?en { ${names.map((n) => JSON.stringify(n) + "@en").join(" ")} }
  ?item rdfs:label ?en .
  ?item wdt:P31/wdt:P279* wd:Q515 .
  OPTIONAL { ?item wdt:P1082 ?pop }
  ?item rdfs:label ?label .
  BIND(LANG(?label) AS ?lang)
  FILTER(?lang IN (${TARGET.map((l) => JSON.stringify(l)).join(", ")}))
}`;

async function query(names) {
  const r = await fetch(ENDPOINT + "?format=json&query=" + encodeURIComponent(sparql(names)), {
    headers: { "User-Agent": UA, Accept: "application/sparql-results+json" },
  });
  if (!r.ok) throw new Error("SPARQL " + r.status + " " + (await r.text()).slice(0, 120));
  return (await r.json()).results.bindings;
}

const main = async () => {
  const src = readFileSync(SRC, "utf8");
  const { start, end, rows } = parseTable(src);
  // Every spelling that already exists in ANY exonym table — the collision guard needs the full
  // set, because CITY_LOOKUP is merged from all of them. Reading only place-i18n missed the
  // Madinah case: that row lives in place-major-exonyms, so vi:"Madinah" still slipped through and
  // hijacked it.
  const KNOWN = new Set();
  for (const f of ["place-i18n.ts", "place-major-exonyms.ts", "place-mena-exonyms.ts",
                   "place-dest-exonyms.ts", "place-region-exonyms.ts"]) {
    let text = "";
    try { text = readFileSync(join(HERE, "..", "src", "lib", f), "utf8"); } catch { continue; }
    for (const m of text.matchAll(/\b[a-z]{2}: "([^"]+)"/g)) KNOWN.add(m[1].toLowerCase());
  }
  const todo = rows.filter((r) => TARGET.some((l) => !r.langs.has(l)));
  const slice = LIMIT ? todo.slice(0, LIMIT) : todo;
  console.log(`CITY_EXONYMS: ${rows.length} Zeilen, ${todo.length} mit Luecken, verarbeite ${slice.length}`);

  // best[en][lang] = label of the most populous city carrying that English name
  const best = new Map();
  const popOf = new Map();
  const BATCH = 40;
  for (let i = 0; i < slice.length; i += BATCH) {
    const names = slice.slice(i, i + BATCH).map((r) => r.en);
    let bindings;
    for (let a = 0; a < 3; a++) {
      try { bindings = await query(names); break; } catch (e) {
        if (a === 2) throw e;
        await new Promise((res) => setTimeout(res, 2000 * (a + 1)));
      }
    }
    for (const b of bindings) {
      const en = b.en.value, item = b.item.value, pop = b.pop ? Number(b.pop.value) : 0;
      const key = en + "|" + item;
      popOf.set(key, pop);
      const cur = best.get(en);
      if (!cur || pop > cur.pop) best.set(en, { item, pop, labels: cur && cur.item === item ? cur.labels : new Map() });
      const entry = best.get(en);
      if (entry.item === item) entry.labels.set(b.lang.value, b.label.value);
    }
    process.stdout.write(`  ${Math.min(i + BATCH, slice.length)}/${slice.length}\r`);
    await new Promise((res) => setTimeout(res, 400));   // be a good citizen
  }
  console.log("");

  let added = 0, touched = 0;
  const patched = new Map();
  for (const row of slice) {
    const hit = best.get(row.en);
    if (!hit) continue;
    const add = [];
    for (const l of TARGET) {
      if (row.langs.has(l)) continue;                  // fill-only: never overwrite a reviewed spelling
      const v = hit.labels.get(l);
      if (!v) continue;
      if (v === row.en) continue;                      // same as English = not an exonym
      if (/[(),]/.test(v)) continue;                   // "Rome (Georgia)" style disambiguators
      // A label that reads as the COUNTRY is correct on Wikidata but ambiguous in a weather
      // heading: sk calls Mexico City "Mexiko", and "Počasie v Mexiku" would read as the country.
      if (AMBIGUOUS_WITH_COUNTRY.has(`${l}:${v}`)) continue;
      // EVERY spelling in this table doubles as a lookup alias, so an imported label can hijack a
      // name that already belongs somewhere else. Two real cases from the first run:
      //   · "Frankfurt" is keyed WITHOUT the qualifier, and localizedCity re-appends "am Main" so
      //     the two German Frankfurts stay apart. Wikidata answers with the full "Frankfurt am
      //     Main" (hu/fi/da/sv/is), which registered that exact string as an alias — the lookup
      //     then hit the base row directly and returned "Francfort", qualifier lost.
      //   · Medina got vi:"Madinah", which is the English key of a DIFFERENT city that carries its
      //     own row; "Madinah" started resolving to Medina's Japanese spelling.
      // So: never import a label that is already a known name, and never one that merely extends
      // the English key — that is a qualifier, not an exonym.
      // Only a name belonging to a DIFFERENT place is a collision. A spelling this row already
      // carries in another language is not: Lithuanian writes Rome "Roma", which is exactly the
      // Italian entry one column over — excluding it would drop a correct exonym for no reason.
      if (KNOWN.has(v.toLowerCase()) && !ownNames(row).has(v.toLowerCase())) continue;
      if (v.toLowerCase().startsWith(row.en.toLowerCase() + " ")) continue;
      add.push([l, v]);
    }
    if (!add.length) continue;
    touched++; added += add.length;
    const ins = add.map(([l, v]) => `${l}: ${JSON.stringify(v)}`).join(", ");
    patched.set(row.raw, row.raw.replace(/\s*\}(,?)\s*$/, (_m, comma) => `, ${ins} }${comma}`));
    console.log(`  ${row.en.padEnd(18)} + ${add.map(([l, v]) => l + ":" + v).join("  ")}`);
  }

  console.log(`\n${added} Namen fuer ${touched} Staedte${APPLY ? "" : "  (Probelauf — mit --apply schreiben)"}`);
  if (!APPLY || !patched.size) return;
  let body = src.slice(start, end);
  for (const [from, to] of patched) body = body.replace(from, to);
  writeFileSync(SRC, src.slice(0, start) + body + src.slice(end), "utf8");
  console.log("place-i18n.ts geschrieben");
};

main().catch((e) => { console.error("FEHLER:", e.message); process.exit(1); });
