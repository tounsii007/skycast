import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { CITY_DAILY_CHUNKS, CONTENT_EPOCH, CONTENT_EPOCH_MAX_AGE_DAYS, contentEpochAgeDays } from "./lastmod";
import { CHUNK, TOP_CITY_LOCALIZED } from "./sitemap-source";

/**
 * ── Die Epoche darf nicht verfallen ───────────────────────────────────────────────────────────
 *
 * CONTENT_EPOCH ist das <lastmod> von ~180 Chunks und ~700k URLs. Sie wird von Hand gepflegt, und
 * genau deshalb ist sie dreimal liegengeblieben (26.08., 05.09., 27.09.2026) — lastmod.test.ts
 * prueft nur, dass die Kategorien sie TRAGEN, nie ob sie noch stimmt.
 *
 * Was das kostet, gemessen am 27.09.2026 im Bing-Webmaster-Bericht: 83 Seiten als „Important pages
 * missing in sitemaps" gemeldet, davon 14 der 50 einsehbaren laengst als <loc> in der Datei. Bing
 * hatte climate-0, mountains-0 und countries-0 zuletzt am 07.09. geholt und kam nicht wieder, weil
 * das Datum sich nicht bewegte — waehrend der Inhalt dieser Chunks laufend wandert, denn sie werden
 * aus der Ortsdatenbank gebaut. Das Datum behauptete Stillstand ueber eine Liste, die sich geaendert
 * hatte.
 *
 * Dieser Test laeuft mit dem Kalender ab. Das ist ABSICHT — siehe CONTENT_EPOCH_MAX_AGE_DAYS.
 */
describe("CONTENT_EPOCH bleibt ein Signal und wird kein Fossil", () => {
  it("ist nicht aelter als CONTENT_EPOCH_MAX_AGE_DAYS", () => {
    const age = contentEpochAgeDays();
    expect(
      age,
      `CONTENT_EPOCH steht auf ${CONTENT_EPOCH} und ist damit ${age} Tage alt (erlaubt: ` +
        `${CONTENT_EPOCH_MAX_AGE_DAYS}).\n` +
        `\nDas ist KEIN Testfehler, sondern die faellige Pflege: seitdem ist strukturell etwas an ` +
        `den Seiten passiert, und die Sitemap sagt der Suchmaschine das Gegenteil.\n` +
        `\nZu tun: in src/lib/seo/lastmod.ts die Zeile\n` +
        `    export const CONTENT_EPOCH = "${CONTENT_EPOCH}";\n` +
        `auf das heutige Datum setzen und im Kommentar darueber NENNEN, was sich geaendert hat — ` +
        `die Begruendung ist der Teil, der den Wert vor der naechsten Entwertung schuetzt.\n` +
        `\nNicht: diesen Test loeschen oder die Schwelle hochsetzen. Er ist die einzige Stelle, an ` +
        `der das Versaeumnis ueberhaupt auffaellt — dreimal ist es ohne ihn durchgegangen.`,
    ).toBeLessThanOrEqual(CONTENT_EPOCH_MAX_AGE_DAYS);
  });

  it("liegt nicht in der Zukunft", () => {
    // Ein Datum, das vorauslaeuft, ist derselbe kaputte Signalweg wie eines, das nachhinkt — nur in
    // die andere Richtung (der Kommentarkopf in lastmod.ts sagt das seit dem 19.08. ausdruecklich).
    expect(contentEpochAgeDays()).toBeGreaterThanOrEqual(0);
  });

  it("ist ein reines ISO-Datum ohne Zeitanteil", () => {
    // categorySitemapMeta haengt `T00:00:00.000Z` an. Stuende hier schon eine Zeit, entstuende ein
    // ungueltiges <lastmod>, und zwar in JEDEM Chunk auf einmal.
    expect(CONTENT_EPOCH).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});

/**
 * CITY_DAILY_CHUNKS is a chunk COUNT, but the thing it means is a population RANK — "the top
 * cities". That translation only holds while CHUNK and TOP_CITY_LOCALIZED stay where they are, and
 * both have moved before: CHUNK was halved 8000 → 4000 for the 50 MB byte ceiling, which silently
 * doubles how many chunks a given rank spans. lastmod.ts cannot import this file's constants (it is
 * a pure module by design — sitemap-source pulls in `server-only` and the place backend), so the
 * arithmetic tying them together lives here instead of in a comment nobody re-derives.
 *
 * If this fails, do not just re-baseline the number: decide which set is the top-city set, then
 * make BOTH the hreflang cluster and the daily <lastmod> use it.
 */
describe("CITY_DAILY_CHUNKS matches the top-city cap it claims to follow", () => {
  it("covers exactly the localizable top cities, rounded up to whole chunks", () => {
    expect(CITY_DAILY_CHUNKS).toBe(Math.ceil(TOP_CITY_LOCALIZED / CHUNK));
  });

  it("never claims daily freshness for fewer cities than we localise", () => {
    // Rounding UP is the safe direction: the last daily chunk may reach past the cap (at CHUNK=4000
    // it runs to rank 12 000), which over-promises for ~2 000 mid-sized cities. Rounding DOWN would
    // strip the daily stamp from cities we advertise in 34 languages — the exact pages the change
    // exists to push up the queue.
    expect(CITY_DAILY_CHUNKS * CHUNK).toBeGreaterThanOrEqual(TOP_CITY_LOCALIZED);
  });

  it("stays a small slice of the city corpus (the tail is the point)", () => {
    // ~33 chunks live (128 642 indexable city URLs as of 2026-08-29). A daily band that grew to
    // cover most of them would restore the corpus-wide claim this change removed.
    expect(CITY_DAILY_CHUNKS).toBeLessThanOrEqual(8);
  });
});

/**
 * The band above only exists if the two routes actually TELL categorySitemapMeta which chunk they
 * are rendering, and the parameter is optional: omit it and every call still compiles, still
 * renders, still answers 200 — and every one of the ~33 city chunks goes back to claiming daily
 * freshness for all 128 642 URLs. Omitting it is not even a bug in itself; `chunk?: number` means
 * "unknown", and an unknown chunk deliberately keeps the category-wide answer (pinned in
 * lastmod.test.ts). That is precisely why nothing complains when the argument disappears.
 *
 * The behavioural half of this lives in app/sitemaps/[file]/route.test.ts, which renders both
 * levels and fails if either drops the argument. This half names the call sites, so a THIRD caller
 * cannot appear without a decision — and so the failure says which file to look at.
 */
const APP = resolve(process.cwd(), "src", "app");
const CALL_SITES = [
  join("sitemap.xml", "route.ts"), // the INDEX: <lastmod> per child file
  join("sitemaps", "[file]", "route.ts"), // the CHUNK itself: <lastmod> per URL
];

/**
 * The argument lists of every `fn(...)` call in `src`, split at TOP-LEVEL commas only.
 *
 * A scanner, not a regex: both call sites pass expressions that contain commas of their own
 * (`m ? Number(m[2]) : undefined` today, an object or a nested call tomorrow), and a regex that
 * counts commas would read those as extra arguments and pass a two-argument call as three. Nesting
 * and string/template literals are tracked so it cannot.
 */
function callArguments(src: string, fn: string): string[][] {
  const calls: string[][] = [];
  const needle = `${fn}(`;
  for (let at = src.indexOf(needle); at !== -1; at = src.indexOf(needle, at + 1)) {
    // Skip a longer identifier that merely ends with the name (`xCategorySitemapMeta(`).
    if (/[A-Za-z0-9_$]/.test(src[at - 1] ?? "")) continue;
    let depth = 0;
    let quote = "";
    let arg = "";
    const args: string[] = [];
    for (let i = at + needle.length - 1; i < src.length; i++) {
      const c = src[i];
      if (quote) {
        if (c === "\\") { arg += c + src[++i]; continue; }
        if (c === quote) quote = "";
        arg += c;
        continue;
      }
      if (c === '"' || c === "'" || c === "`") { quote = c; arg += c; continue; }
      if (c === "(" || c === "[" || c === "{") {
        depth++;
        if (depth === 1) continue; // the call's own opening paren
      } else if (c === ")" || c === "]" || c === "}") {
        depth--;
        if (depth === 0) { if (arg.trim()) args.push(arg.trim()); break; }
      } else if (c === "," && depth === 1) {
        args.push(arg.trim());
        arg = "";
        continue;
      }
      arg += c;
    }
    calls.push(args);
  }
  return calls;
}

describe("both sitemap levels tell categorySitemapMeta which chunk they are rendering", () => {
  it("splits a call's arguments, commas inside an argument included", () => {
    // The scanner is the thing being trusted below, so it is checked on the shape that would break
    // a comma-counting regex — a conditional and a nested call inside one argument.
    expect(callArguments('f(a, b ? g(x, y) : undefined);', "f")).toEqual([["a", "b ? g(x, y) : undefined"]]);
    expect(callArguments('const s = f("a,b", 2);', "f")).toEqual([['"a,b"', "2"]]);
    expect(callArguments("prefixF(a, b); f(c);", "f")).toEqual([["c"]]);
  });

  it.each(CALL_SITES)("%s passes the chunk index", (site) => {
    const calls = callArguments(readFileSync(join(APP, site), "utf8"), "categorySitemapMeta");
    expect(calls.length, `${site} no longer calls categorySitemapMeta at all`).toBeGreaterThan(0);
    for (const args of calls) {
      expect(
        args.length,
        `${site}: categorySitemapMeta(${args.join(", ")}) — without the third argument this file ` +
          `re-advertises every cities chunk as daily. Pass the chunk index it is rendering.`,
      ).toBe(3);
    }
  });
});
