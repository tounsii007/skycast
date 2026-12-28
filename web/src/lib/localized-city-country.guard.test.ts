// A call site that KNOWS the country must pass it to localizedCity().
//
// `localizedCity(name, locale, cc?)` takes the country as an optional third argument, and
// `appliesIn()` in place-i18n returns TRUE when it is missing. That default is deliberate — it
// keeps the exonym for the 268 names in EXONYM_CC at callers that genuinely have no country, and
// place-i18n.test.ts pins it ("leaves a caller without a country exactly as it was"). But it also
// means a two-argument call is a GUESS, and for a name that exists in two countries the guess is
// wrong half the time:
//
//   localizedCity("Kochi", "zh")  ->  科钦   — Cochin, Kerala, on a page about Kōchi, Japan
//
// The failure is invisible on the page: コーチ and 科钦 both look like plausible place names, and
// the surrounding prose is correctly localized. Nothing short of knowing the city betrays it.
// city-portrait batch 23 added jp/kochi, which made the Japanese page worth visiting and the
// guess worth removing.
//
// localizedRegion has the same shape and had the same defect: for a region named after its
// capital it falls back to the city table, so localizedRegion("Kochi", "zh") returned 科钦 —
// Cochin — for Kōchi Prefecture, and "Kōchi" and "Kochi Prefecture" fell through to it too.
// Both functions are checked here.
//
// So this is a ratchet on CALL SITES, not on the table: every such call in src must
// either pass a country, or be one of the few listed below where no country exists or where
// passing one would be WRONG. A new two-argument call fails here with that choice spelled out.
import { describe, it, expect } from "vitest";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const SRC = join(process.cwd(), "src");

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((e) => {
    const p = join(dir, e);
    if (statSync(p).isDirectory()) return e === "node_modules" ? [] : walk(p);
    return /\.tsx?$/.test(e) && !/\.test\.tsx?$/.test(e) ? [p] : [];
  });
}

/** Arguments of the call that starts at `from`, counted at the TOP level only. A naive scan to
 *  the first ")" reads `localizedCity(f(a, b), lang)` as three arguments and misses the defect. */
function topLevelArgs(text: string, from: number): string[] | null {
  let i = from, depth = 0, cur = "", quote: string | null = null, esc = false;
  const args: string[] = [];
  while (i < text.length) {
    const c = text[i];
    if (quote) {
      if (esc) esc = false;
      else if (c === "\\") esc = true;
      else if (c === quote) quote = null;
      cur += c;
    } else if (c === '"' || c === "'" || c === "`") {
      quote = c;
      cur += c;
    } else if ("([{".includes(c)) {
      depth++;
      cur += c;
    } else if (")]}".includes(c)) {
      if (depth === 0) {
        args.push(cur);
        return args;
      }
      depth--;
      cur += c;
    } else if (c === "," && depth === 0) {
      args.push(cur);
      cur = "";
    } else {
      cur += c;
    }
    i++;
  }
  return null;
}

/** Is this occurrence inside a // or /* comment? The exonym tables talk ABOUT localizedCity in
 *  their headers more often than anything calls it, and a prose mention is not a call site. */
function inComment(text: string, at: number): boolean {
  const lineStart = text.lastIndexOf("\n", at) + 1;
  const line = text.slice(lineStart, at);
  if (line.includes("//") || line.trimStart().startsWith("*")) return true;
  const open = text.lastIndexOf("/*", at);
  return open !== -1 && text.lastIndexOf("*/", at) < open;
}

/**
 * Call sites that stay two-argument, each for a reason written at the site itself.
 *
 * `geo-query-alias`  — free search text, no country exists; the aliases only WIDEN the query.
 * `SeoFooter`        — three curated pools; every name is bound to the country it names.
 * `CompareHubView`   — ERLEDIGT 03.10.2026: COMPARE_GROUPS traegt jetzt `aCc`/`bCc`, die Ansicht
 *                      reicht sie durch. Die Begruendung war „kuratiert genug", und das ist keine
 *                      Eigenschaft, die ein Eintrag in dieser Liste pruefen kann.
 * `EventView`        — host rows span countries. The 2026 World Cup lists Mexico City and Toronto
 *                      under an event whose countryCode is US; passing it would SUPPRESS those
 *                      exonyms. EventLoc has no country of its own, so two arguments is right.
 */
const NO_COUNTRY_BY_DESIGN: Record<string, number> = {
  "lib/geo-query-alias.ts": 1,
  "components/seo/SeoFooter.tsx": 4,
  "components/seo/EventView.tsx": 1,
};

describe("localizedCity call sites pass the country they know", () => {
  const files = walk(SRC);

  it("sees the call sites at all", () => {
    // A probe that silently finds nothing passes the ratchet below. Prove it reads the corpus,
    // finds three-argument calls, and ignores the prose mentions in the exonym table headers.
    expect(files.length).toBeGreaterThan(500);
    const all = files.flatMap((f) => [...readFileSync(f, "utf8").matchAll(/\blocalized(?:City|Region)\(/g)]);
    expect(all.length, "no localizedCity occurrences found — the probe is broken").toBeGreaterThan(100);
    const header = readFileSync(join(SRC, "lib", "place-major-exonyms.ts"), "utf8");
    const mention = header.indexOf("localizedCity(");
    expect(inComment(header, mention), "the comment filter does not recognise a prose mention").toBe(true);
  });

  it("passes a country wherever one is available", () => {
    const offenders: string[] = [];
    const counted: Record<string, number> = {};
    for (const file of files) {
      const text = readFileSync(file, "utf8");
      const rel = file.slice(SRC.length + 1).replace(/\\/g, "/");
      for (const m of text.matchAll(/\blocalized(?:City|Region)\(/g)) {
        const at = m.index!;
        if (inComment(text, at)) continue;
        const args = topLevelArgs(text, at + m[0].length);
        if (!args || args.length >= 3) continue;
        if (args.length === 1 && !args[0].trim()) continue; // a bare `localizedCity()` in prose
        counted[rel] = (counted[rel] ?? 0) + 1;
        if (counted[rel] <= (NO_COUNTRY_BY_DESIGN[rel] ?? 0)) continue;
        const line = text.slice(0, at).split("\n").length;
        offenders.push(`${rel}:${line} — localizedCity(${args.map((a) => a.trim()).join(", ")})`);
      }
    }
    expect(
      offenders.join("\n"),
      "A localizedCity/localizedRegion call without a country. Pass the ISO country of the place — " +
        "without it an exonym bound to ANOTHER country still applies, and Kochi/IN is printed on " +
        "Kochi/JP. If no country exists at this site, or passing one would be wrong, say why at " +
        "the call and raise its count in NO_COUNTRY_BY_DESIGN.",
    ).toBe("");
  });

  it("keeps the by-design list honest — an entry that is too high must come down", () => {
    const counted: Record<string, number> = {};
    for (const file of files) {
      const text = readFileSync(file, "utf8");
      const rel = file.slice(SRC.length + 1).replace(/\\/g, "/");
      if (!(rel in NO_COUNTRY_BY_DESIGN)) continue;
      for (const m of text.matchAll(/\blocalized(?:City|Region)\(/g)) {
        const at = m.index!;
        if (inComment(text, at)) continue;
        const args = topLevelArgs(text, at + m[0].length);
        if (!args || args.length >= 3) continue;
        if (args.length === 1 && !args[0].trim()) continue;
        counted[rel] = (counted[rel] ?? 0) + 1;
      }
    }
    const stale = Object.entries(NO_COUNTRY_BY_DESIGN)
      .filter(([rel, n]) => (counted[rel] ?? 0) < n)
      .map(([rel, n]) => `${rel}: allows ${n}, found ${counted[rel] ?? 0}`);
    expect(stale.join("\n"), "lower the allowance so the next regression is caught").toBe("");
  });
});
