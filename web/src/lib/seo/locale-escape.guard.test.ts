import { describe, it, expect } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";

/**
 * ── A space escape carries exactly ONE backslash ──────────────────────────────────────────────
 *
 * The locale tables write their protected spaces as escapes — backslash + u00a0 (no-break space),
 * u202f (narrow no-break space), u2009 (thin space) — so that a reviewer can see them in a diff.
 * With one backslash too many the escape stops being one: the first two backslashes become an
 * escaped backslash, and the string carries a real backslash followed by the five letters
 * "u00a0". Nothing fails. There is no type error and no runtime error; the page simply prints the
 * six characters where the space belongs, and every FAQPage JSON-LD built from the same string
 * hands them to Google.
 *
 * Measured live on 16.09.2026, /fr/solar-weather/germany/berlin: "cette couverture existe", then
 * the escape as visible text, then ": la dernière valeur" — in textContent and in the JSON-LD
 * alike. A scan of lib the same day found 46 more:
 *
 *     ski-desc-overrides.ts   45   FOUR backslashes — the uk / el / tr leads, between number and unit
 *     new-views-locales.ts     1   two — the French farming.faqA2Site, in front of the colon
 *
 * typography.guard.test.ts never saw them, and that is not a flaw to fix there. Its French rule
 * resolves the escape to the real character before measuring, and a doubled escape ENDS in a
 * well-formed one — so it resolved too, leaving a stray backslash in front of a correct space.
 * The ski hits sit between number and unit, which no typography rule measures at all. Both rules
 * are right for what they check; this file closes the gap beside them.
 *
 * Read as raw text rather than literal by literal. Finding the literal boundaries buys nothing
 * here — the doubled form has no legitimate use anywhere in these sources, inside a literal or
 * outside one — and a boundary scanner is one more thing that can silently drift out of phase.
 * A comment can name the form in words; code that really needs a backslash in front of those
 * letters builds it with String.fromCharCode(92).
 */

const LIB = resolve(__dirname, "..");

function walk(dir: string, out: string[] = []): string[] {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (/\.tsx?$/.test(e.name) && !e.name.includes(".test.")) out.push(p);
  }
  return out;
}

/** Two or more backslashes, then one of the three space escapes — as u00a0 or u{a0}, any case. */
const DOUBLED = /\\{2,}u(?:00a0|202f|2009|\{0*(?:a0|202f|2009)\})/gi;

function scan(): { read: number; bad: string[] } {
  let read = 0;
  const bad: string[] = [];
  for (const p of walk(LIB)) {
    // A file listed by the walk can be gone by the time it is read — a parallel process removing a
    // scratch file is enough. It is then simply not part of the corpus; the count test still holds.
    let src: string;
    try { src = readFileSync(p, "utf8"); } catch { continue; }
    read++;
    for (const m of src.matchAll(DOUBLED)) {
      const line = src.slice(0, m.index).split("\n").length;
      const run = m[0].search(/u/i);
      const around = src.slice(Math.max(0, m.index - 30), m.index + m[0].length + 12).replace(/\s+/g, " ");
      bad.push(`${relative(LIB, p).replace(/\\/g, "/")}:${line} — ${run} backslashes: …${around}…`);
    }
  }
  return { read, bad };
}

const { read: READ, bad: BAD } = scan();

describe("locale space escapes", () => {
  // Ein Waechter, der nichts liest, ist gruen und wertlos — diese Zeile faellt aus, sobald der
  // Dateilauf ins Leere greift (Verzeichnis umgezogen, Endung geaendert).
  it("actually reads the corpus it claims to guard", () => {
    expect(READ).toBeGreaterThan(600);   // am 16.09.2026: 763
  });

  it("recognises the doubled escape it is looking for", () => {
    // A pattern that matches nothing passes on everything; the control-character rule in the
    // typography guard exists because a check once did exactly that for nine months. The samples
    // are built with fromCharCode, so no editor or tool can quietly turn them into real spaces.
    const B = String.fromCharCode(92);
    const hits = (s: string) => [...s.matchAll(DOUBLED)].length;
    expect(hits(`existe${B}u00a0: la`)).toBe(0);                 // correct — one backslash
    expect(hits(`existe${B}${B}u00a0: la`)).toBe(1);             // solar, farming
    expect(hits(`1860${B}${B}${B}${B}u00a0м`)).toBe(1);         // ski
    expect(hits(`50${B}${B}${B}u202F%`)).toBe(1);                // odd run: backslash + real space
    expect(hits(`a${B}${B}u{a0}b ${B}${B}u2009c`)).toBe(2);
  });

  it("writes every no-break, narrow and thin space escape with exactly one backslash", () => {
    const report = BAD.length ? [`${BAD.length} doubled space escape(s):`, ...BAD.slice(0, 12)].join("\n") : "";
    expect(report).toBe("");
  });
});
