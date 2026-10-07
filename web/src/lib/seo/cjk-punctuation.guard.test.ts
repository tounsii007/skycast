import { describe, it, expect } from "vitest";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, resolve } from "node:path";

// Japanese and Chinese write punctuation full-width. Measured over the 17'878 CJK strings this
// directory already held before the FAQ work:
//
//   ja   ？ 279 vs ? 9    ：105 vs : 10    、7631    。5648     (， only 3 — Japanese uses 、)
//   zh   ， 6418 vs , 292   ？ 276 vs ? 6   ；237 vs ; 29   ：209 vs : 6
//
// So full-width is the house form at 89–98 %, and ASCII punctuation inside a CJK sentence is a
// defect, not a variant: it renders with Latin spacing metrics and reads as machine output.
// (`%` is the deliberate exception — it is ASCII in every existing string, and stays ASCII.)
//
// A whole batch of new FAQ copy shipped with ASCII `, ? ; :` because nothing checked. This gate
// makes that a test failure rather than something a reader notices.
//
// It is a RATCHET, not a clean-slate assertion: the directory still carries pre-existing offenders
// (event-copy/zh.ts and the mountain description overrides are the bulk). Those predate this gate
// and are left alone deliberately — the number may only go down. Fix a file, lower the number.

const SEO_DIR = resolve(__dirname);
const CJK = /[぀-ヿ一-鿿]/;
/** ASCII `, ? ; :` with a CJK character on either side. */
const OFFENDING = /(?<=[぀-ヿ一-鿿])[,?;:]|[,?;:](?=[぀-ヿ一-鿿])/g;
const STRING_LITERAL = /`((?:[^`\\]|\\.)*)`|"((?:[^"\\]|\\.)*)"/g;

/** Files whose CJK copy is rendered by the FAQ surface — these must be clean, not merely no worse. */
const FAQ_SURFACE = new Set([
  "region-hub-faq-locales.ts", "records-news-faq-locales.ts", "compare-faq-i18n.ts",
  "compare-qa-i18n.ts", "climate-city-locales.ts", "outdoor-locales.ts", "beach-locales.ts",
  "ski-locales.ts", "maps-locales.ts", "activity-locales.ts", "best-time-locales.ts",
  "airport-locales-data.ts", "history-locales-data.ts", "severe-locales-data.ts",
  "longrange-locales-data.ts", "variant-locales.ts", "locales/ja.ts", "locales/zh.ts",
]);

/** Pre-existing debt outside the FAQ surface. May only shrink.
 *  Was 340, concentrated in event-copy/zh.ts (210), mountain-desc-overrides.ts (68),
 *  air-history-loc-cjk.ts (19) and mountains-l10n.ts (19). Those 321 are now full-width.
 *
 *  Am 07.10.2026 fielen drei weitere — und sie waren NIE eine CJK-Frage. Ein deutsches
 *  Anfuehrungszeichen, das mit einem ASCII-" schliesst („Saitama"), eroeffnet fuer den
 *  STRING_LITERAL-Regex unten ein Literal, das an dieser Stelle gar keines ist; es laeuft bis
 *  zum naechsten " und sammelt dabei Kommentartext ein. Lag darin ein CJK-Zeichen neben einem
 *  ASCII-Komma oder -Doppelpunkt, zaehlte es als Befund. Drei solche Zeichen in
 *  ja-city-facts.ts und ja-city-copy.ts trieben die Zahl auf 18 + 7; richtig geschlossen sind
 *  es 15. Das ist dieselbe Falle wie am 06.10.2026, nur in einer Datei weiter — und sie ist
 *  der Grund, warum die Zahl SINKEN kann, ohne dass eine Zeichenkette angefasst wurde.
 *
 *  Die 15 die bleiben sind NICHT dieselbe Art Mangel und duerfen nicht „behoben" werden: sie sind
 *  European-language strings that quote a single CJK glyph, where the Latin comma belongs to
 *  the Latin sentence around it — events.ts has "its layout traces the character 上, and
 *  turns one to three storeys high", and the event-copy locales carry the same sentence in
 *  bg/da/el/fi/fr/hr/lt/nb/pl/ro/ru/sl/sv/uk/vi. The rule below sees only the adjacency, not
 *  the surrounding script, so it flags them; converting them would put a full-width comma
 *  into a Danish sentence. */
const BASELINE = 15;

/** FAQ_SURFACE entries are matched on the path tail, so "locales/ja.ts" is unambiguous. */
function inFaqSurface(file: string): boolean {
  const rel = relative(SEO_DIR, file);
  return FAQ_SURFACE.has(rel) || FAQ_SURFACE.has(rel.split("/").pop()!);
}

function tsFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((e) => {
    const p = join(dir, e);
    if (statSync(p).isDirectory()) return tsFiles(p);
    return e.endsWith(".ts") && !e.endsWith(".test.ts") ? [p] : [];
  });
}

/** Every ASCII `, ? ; :` sitting inside a CJK sentence, with enough context to find it. */
function offenders(file: string): string[] {
  const src = readFileSync(file, "utf8");
  const out: string[] = [];
  for (const m of src.matchAll(STRING_LITERAL)) {
    const v = m[1] ?? m[2];
    if (!v || !CJK.test(v)) continue;
    for (const hit of v.matchAll(OFFENDING)) {
      const i = hit.index!;
      // 3,000 feet / 11:00 — a separator between two digits is not a sentence mark
      if (i > 0 && /\d/.test(v[i - 1]) && /\d/.test(v[i + 1] ?? "")) continue;
      out.push(`${relative(SEO_DIR, file)}: …${v.slice(Math.max(0, i - 24), i + 24)}…`);
    }
  }
  return out;
}

describe("CJK copy uses full-width punctuation", () => {
  const files = tsFiles(SEO_DIR);

  it("finds the locale sources to scan (guards the walker itself)", () => {
    expect(files.length).toBeGreaterThan(50);
  });

  it("the FAQ surface is clean in Japanese and Chinese", () => {
    const bad = files.filter((f) => inFaqSurface(f)).flatMap(offenders);
    expect(bad, `ASCII punctuation inside CJK FAQ copy:\n${bad.join("\n")}`).toEqual([]);
  });

  it("does not add ASCII punctuation to CJK copy elsewhere", () => {
    const n = files.filter((f) => !inFaqSurface(f)).flatMap(offenders).length;
    expect(
      n,
      `pre-existing ASCII-in-CJK punctuation went from ${BASELINE} to ${n}. ` +
        `If you fixed some, lower BASELINE to ${n}. If you added some, use ，？；：instead.`,
    ).toBeLessThanOrEqual(BASELINE);
  });
});
