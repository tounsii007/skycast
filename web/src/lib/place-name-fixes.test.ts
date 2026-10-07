import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { slugify } from "./slug";
import { PLACE_NAME_FIXES, fixPlaceName, unusedPlaceNameFixes } from "../../scripts/lib/place-name-fixes.mjs";

/**
 * The place store writes the name GeoNames ships, and GeoNames ships twelve Aosta Valley
 * commune names misspelled. scripts/lib/place-name-fixes.mjs corrects them on the way in; this
 * pins the result against the only corpus available in the repo.
 *
 * THERE IS NO WAY TO ASK THE STORE FROM HERE. There is no Postgres in CI, no `.env` locally, and
 * `/api/v1/places` is blocked at the edge with a 404 on purpose — the Next layers call
 * `http://api:8080` on the private network. The dumps in scripts/*.txt are gitignored, so they
 * are not a corpus either. What IS in the repo is the WRITER: load-geonames-db.mjs builds the
 * COPY row that becomes the row in `places`, so running that builder on the verbatim dump lines
 * below tests the stored name itself, not a restatement of the table.
 */

// ── the dump, verbatim ───────────────────────────────────────────────────────
// The twelve GeoNames records, copied unaltered out of scripts/IT.txt on 07.10.2026. Column 2
// is the name the store would hold; note that for Étroubles and Émarèse the correct spelling is
// sitting right there in column 4 (alternateNames), which the loader does not read.
const DUMP_LINES = [
  "3178905\tChatillon\tChatillon\tCastiglion Dora,Chatillion,Chatillon,Châtillon\t45.74991\t7.61668\tP\tPPLA3\tIT\t\t19\tAO\t007020\t\t4334\t549\t513\tEurope/Rome\t2014-04-13",
  "3177330\tEtroubles\tEtroubles\tEtroble,Etroubles,Étroubles\t45.82082\t7.23137\tP\tPPLA3\tIT\t\t19\tAO\t007026\t\t363\t1270\t1278\tEurope/Rome\t2014-04-13",
  "6534906\tHone\tHone\t\t45.61356\t7.73851\tP\tPPLA3\tIT\t\t19\tAO\t007034\t\t1115\t364\t358\tEurope/Rome\t2014-01-11",
  "6535074\tJovencan\tJovencan\t\t45.71486\t7.2726\tP\tPPLA3\tIT\t\t19\tAO\t007038\t\t614\t632\t606\tEurope/Rome\t2014-01-11",
  "3164519\tVerres\tVerres\tCastel Verres,Castel Verrès,Verres,Verrès\t45.66656\t7.68911\tP\tPPLA3\tIT\t\t19\tAO\t007073\t\t2488\t\t382\tEurope/Rome\t2014-05-01",
  "3183030\tAntey-Saint-Andrè\tAntey-Saint-Andre\tAntei Sant'Andrea,Antey-Saint-Andre,Antey-Saint-Andrè,Antey-Saint-André\t45.80603\t7.58666\tP\tPPLA3\tIT\t\t19\tAO\t007002\t\t247\t1074\t1038\tEurope/Rome\t2014-04-13",
  "6534762\tSaint Marcel\tSaint Marcel\t\t45.73146\t7.4482\tP\tPPLA3\tIT\t\t19\tAO\t007060\t\t930\t\t601\tEurope/Rome\t2014-05-01",
  "3169851\tPrè Saint Didier\tPre Saint Didier\tPre-Saint-Didier,Prè-Saint-Didier,Pré-Saint-Didier,San Desiderio Terme\t45.76416\t6.98579\tP\tPPLA3\tIT\t\t19\tAO\t007053\t\t258\t\t1021\tEurope/Rome\t2014-05-10",
  "3169448\tRhemes-Notre-Dame\tRhemes-Notre-Dame\tRheme Notre Dame,Rhemes-Notre-Dame,Rhême Notre Dame,Rhêmes-Notre-Dame\t45.56965\t7.1187\tP\tPPLA3\tIT\t\t19\tAO\t007055\t\t112\t\t1725\tEurope/Rome\t2012-02-15",
  "6534709\tRhemes-Saint-Georges\tRhemes-Saint-Georges\t\t45.65226\t7.1544\tP\tPPLA3\tIT\t\t19\tAO\t007056\t\t195\t\t1171\tEurope/Rome\t2012-02-15",
  "3175838\tGressoney-La-Trinitè\tGressoney-La-Trinite\tGressonei-la-Trinita,Gressonei-la-Trinitá,Gressoney-La-Trinite\t45.82967\t7.82321\tP\tPPLA3\tIT\t\t19\tAO\t007032\t\t164\t\t1633\tEurope/Rome\t2022-01-27",
  "3177403\tEmarese\tEmarese\tEmarese,Emarèse,Émarèse\t45.72489\t7.68976\tP\tPPLA3\tIT\t\t19\tAO\t007025\t\t39\t\t981\tEurope/Rome\t2014-05-18",
];

// ── the names, pinned ───────────────────────────────────────────────────────
// Valle d'Aosta's twelve. Spelled out here rather than derived from the table under test, so
// that an edit to the table has to disagree with this list to pass. `slug` is the URL segment
// the store already holds and that MUST survive the correction untouched.
const AOSTA: { id: number; slug: string; stored: string; correct: string }[] = [
  { id: 3178905, slug: "chatillon", stored: "Chatillon", correct: "Châtillon" },
  { id: 3177330, slug: "etroubles", stored: "Etroubles", correct: "Étroubles" },
  { id: 6534906, slug: "hone", stored: "Hone", correct: "Hône" },
  { id: 6535074, slug: "jovencan", stored: "Jovencan", correct: "Jovençan" },
  { id: 3164519, slug: "verres", stored: "Verres", correct: "Verrès" },
  { id: 3183030, slug: "antey-saint-andre", stored: "Antey-Saint-Andrè", correct: "Antey-Saint-André" },
  { id: 6534762, slug: "saint-marcel", stored: "Saint Marcel", correct: "Saint-Marcel" },
  { id: 3169851, slug: "pre-saint-didier", stored: "Prè Saint Didier", correct: "Pré-Saint-Didier" },
  { id: 3169448, slug: "rhemes-notre-dame", stored: "Rhemes-Notre-Dame", correct: "Rhêmes-Notre-Dame" },
  { id: 6534709, slug: "rhemes-saint-georges", stored: "Rhemes-Saint-Georges", correct: "Rhêmes-Saint-Georges" },
  { id: 3175838, slug: "gressoney-la-trinite", stored: "Gressoney-La-Trinitè", correct: "Gressoney-La-Trinité" },
  { id: 3177403, slug: "emarese", stored: "Emarese", correct: "Émarèse" },
];

/**
 * Lift the loader's real row builder out of load-geonames-db.mjs and run it in isolation.
 *
 * The same technique slug-parity.test.ts uses, and for the same reason: the script runs `main()`
 * at import and opens a Postgres pool, so it cannot be imported. Everything placeLine() closes
 * over is supplied here; the one thing NOT stubbed is the name path — `fixPlaceName` is the real
 * import, so if the wiring is ever removed from the loader this stops producing corrected names.
 */
function loaderPlaceLine(): (f: string[]) => string | null {
  // Normalised to LF first: the scripts in this repo are CRLF and the patterns below anchor on
  // line ends (see the mixed-line-ending note in .gitattributes territory — matching \n against
  // a CRLF file silently finds nothing).
  const src = readFileSync(resolve(process.cwd(), "scripts/load-geonames-db.mjs"), "utf8").replace(/\r\n/g, "\n");
  const grab = (re: RegExp, what: string): string => {
    const m = src.match(re);
    if (!m) throw new Error(`load-geonames-db.mjs: ${what} not found`);
    return m[0];
  };
  const body = [
    grab(/const KEEP_FCODE = new Set\(\[[^\]]*\]\);/, "KEEP_FCODE"),
    grab(/const TRANSLITERATE = \[[\s\S]*?\n\];/, "TRANSLITERATE"),
    grab(/function slugify\(s\) \{[\s\S]*?\n\}/, "slugify"),
    grab(/const esc = \(v\) =>[\s\S]*?;\n/, "esc"),
    grab(/const num = \(v\) =>[\s\S]*?;\n/, "num"),
    grab(/\n {2}function placeLine\(f\) \{[\s\S]*?\n {2}\}\n/, "placeLine"),
    "return placeLine;",
  ].join("\n");
  // eslint-disable-next-line @typescript-eslint/no-implied-eval
  return new Function(
    "fixPlaceName", "nameFixesApplied", "seenId", "regionSlug", "ALIAS_MIN_POP", "collectAliases",
    `let placeCount = 0;\n${body}`,
  )(
    fixPlaceName, new Set<string>(), new Set<string>(), new Map<string, string>(), 50000,
    () => undefined,
  ) as (f: string[]) => string | null;
}

/** COPY column order, from PLACES_COLS: id, name, ascii_name, slug, … */
const COL = { id: 0, name: 1, asciiName: 2, slug: 3 };

describe("curated place-name fixes", () => {
  it("is a well-formed table", () => {
    expect(PLACE_NAME_FIXES.length).toBeGreaterThan(0);
    const ids = PLACE_NAME_FIXES.map((f) => f.id);
    expect(new Set(ids).size, "duplicate GeoNames id in the table").toBe(ids.length);
    for (const f of PLACE_NAME_FIXES) {
      expect(Number.isInteger(f.id) && f.id > 0, `${f.id}: not a GeoNames id`).toBe(true);
      expect(f.cc, `${f.id}: no country`).toMatch(/^[A-Z]{2}$/);
      expect(f.stored.trim(), `${f.id}: empty stored spelling`).not.toBe("");
      expect(f.name.trim(), `${f.id}: empty correction`).not.toBe("");
      // A stray space would slug away silently and show up in the <title> as a gap.
      expect(f.name, `${f.id}: correction is not trimmed`).toBe(f.name.trim());
      // A fix that changes nothing is a stale entry, not a fix.
      expect(f.name, `${f.id}: correction equals the stored spelling`).not.toBe(f.stored);
      // Every entry has to name its evidence inside the dump — an ADM row or alternateNames.
      expect(f.via, `${f.id}: no source for the correction`).toMatch(/^(adm:\d+|alt)$/);
    }
  });

  // THE URL INVARIANT. The pages are indexed; a correction that slugifies differently is a
  // rename, and a rename needs a redirect map (see fix-atomic-letter-slugs.mjs). Checked against
  // the APP's slugify — the one that builds and resolves /weather/<country>/<slug> — not the
  // loader's copy, so the two cannot drift past this test together.
  it("never moves a slug", () => {
    for (const f of PLACE_NAME_FIXES) {
      expect(slugify(f.name), `${f.id} "${f.stored}" -> "${f.name}" moves the URL`).toBe(slugify(f.stored));
    }
  });

  it("covers Valle d'Aosta's twelve commune names, spelled exactly", () => {
    for (const want of AOSTA) {
      const fix = PLACE_NAME_FIXES.find((f) => f.id === want.id);
      expect(fix, `${want.id} (${want.correct}) missing from the table`).toBeDefined();
      expect(fix!.stored).toBe(want.stored);
      expect(fix!.name).toBe(want.correct);
      expect(fix!.cc).toBe("IT");
      // And the URL the store already serves is the one both spellings produce.
      expect(slugify(want.stored)).toBe(want.slug);
      expect(slugify(want.correct)).toBe(want.slug);
    }
  });

  // The marks are the whole point. If someone "simplifies" an entry back to its ASCII form the
  // table would still be well-formed and still slug-neutral — this is what notices.
  it("keeps a mark or a hyphen that the stored spelling lacks", () => {
    for (const f of PLACE_NAME_FIXES) {
      const bare = (s: string) => s.normalize("NFD").replace(/\p{Mn}/gu, "");
      const differsInMarks = bare(f.name) !== f.name || bare(f.name) !== bare(f.stored);
      const differsInJoining = f.name.replace(/[-\s]/g, "") === f.stored.replace(/[-\s]/g, "")
        && f.name !== f.stored;
      expect(differsInMarks || differsInJoining, `${f.id}: "${f.name}" is no better spelled than "${f.stored}"`).toBe(true);
    }
  });
});

describe("fixPlaceName", () => {
  it("corrects a known record", () => {
    expect(fixPlaceName(3178905, "Chatillon")).toBe("Châtillon");
    expect(fixPlaceName("3178905", "Chatillon")).toBe("Châtillon");
  });

  it("leaves every other place alone", () => {
    expect(fixPlaceName(3182997, "Aosta")).toBe("Aosta");
    expect(fixPlaceName(2950159, "Berlin")).toBe("Berlin");
  });

  // The guard. If GeoNames corrects a record itself — or replaces the name with something else
  // entirely — the curated entry must stand down rather than write over fresher data.
  it("stands down when the dump no longer carries the spelling it was written against", () => {
    expect(fixPlaceName(3178905, "Châtillon")).toBe("Châtillon");
    expect(fixPlaceName(3178905, "Châtillon-sur-Doire")).toBe("Châtillon-sur-Doire");
  });

  it("reports which entries fired and which went unused", () => {
    const applied = new Set<string>();
    fixPlaceName(3178905, "Chatillon", applied);
    expect(applied.has("3178905")).toBe(true);
    const unused = unusedPlaceNameFixes(applied);
    expect(unused.map((f) => f.id)).not.toContain(3178905);
    expect(unused.length).toBe(PLACE_NAME_FIXES.length - 1);
  });
});

describe("the row the loader writes into places", () => {
  const placeLine = loaderPlaceLine();

  it("carries the corrected name and the unchanged slug, for all twelve", () => {
    expect(DUMP_LINES.length).toBe(AOSTA.length);
    for (const line of DUMP_LINES) {
      const f = line.split("\t");
      const want = AOSTA.find((a) => a.id === Number(f[COL.id]));
      expect(want, `dump line ${f[0]} is not one of the twelve`).toBeDefined();
      // The dump really does ship the wrong spelling — otherwise this test proves nothing.
      expect(f[1], `${want!.id}: the fixture no longer shows the defect`).toBe(want!.stored);

      const row = placeLine(f);
      expect(row, `${want!.id}: loader skipped the row`).not.toBeNull();
      const cols = row!.replace(/\n$/, "").split("\t");
      expect(cols[COL.name], `${want!.id}: wrong name written`).toBe(want!.correct);
      expect(cols[COL.slug], `${want!.id}: the URL moved`).toBe(want!.slug);
      // ascii_name is GeoNames' own fold and is NOT ours to invent — it stays as shipped.
      expect(cols[COL.asciiName]).toBe(f[COL.asciiName]);
    }
  });

  it("writes an untouched name for a place with no fix", () => {
    // Fénis, from the same region and the same dump: GeoNames spells it correctly already.
    const line = "8949085\tFénis\tFenis\t\t45.7\t7.5\tP\tPPLA3\tIT\t\t19\tAO\t007027\t\t1667\t\t550\tEurope/Rome\t2014-05-01";
    const cols = placeLine(line.split("\t"))!.replace(/\n$/, "").split("\t");
    expect(cols[COL.name]).toBe("Fénis");
    expect(cols[COL.slug]).toBe("fenis");
  });
});

describe("both writers of places.name apply the table", () => {
  // Complements the row test above: that one proves the loader's path, this one proves no OTHER
  // path into places.name was left reading the dump's raw column.
  it.each(["scripts/load-geonames-db.mjs", "scripts/topup-geonames-db.mjs"])("%s", (rel) => {
    const src = readFileSync(resolve(process.cwd(), rel), "utf8");
    expect(src, `${rel}: does not import the fix table`).toContain("place-name-fixes.mjs");
    expect(src, `${rel}: still reads the raw name column`).not.toMatch(/const name = f\[1\]/);
    expect(src, `${rel}: name no longer comes from fixPlaceName`).toMatch(/const name = fixPlaceName\(/);
  });
});
