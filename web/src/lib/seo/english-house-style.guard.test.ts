import { describe, it, expect } from "vitest";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";

// The English table is not "one of 34". It is the SOURCE every other language is translated
// from and the fallback every missing key falls back to, so a drift inside it is copied
// outwards rather than staying local. Measured over the whole shipped corpus in September
// 2026, the house variant is unambiguously BRITISH — colour 30:2, harbour 83:1, centre 56:2,
// grey 119:1, kilometre 62:0, snorkelling 16:3 — but the minority spellings were not a
// second house style, they were drift, and most of them sat INSIDE a file that already used
// the British form elsewhere: airport-profiles.ts wrote "metres" 62 times and "meters" 18,
// "de-icing" 43 times and "deicing" 5, "wind shear" 19 times and "windshear" 4.
//
// Four rules, each measured before it was turned on:
//
//   SPELLING   The -our / -re / -ise / -ll- forms, plus the handful of individual words the
//              corpus had already voted on (autumn, film, cosy, sledging, wind chill).
//   COMPASS    British English hyphenates a half-cardinal: "north-east", not "northeast".
//              236 places already did; 261 did not, in the same paragraphs. Only the
//              LOWERCASE direction is gated — "the Pacific Northwest", "the Desert Southwest"
//              and Brazil's "Northeast" are region names and keep their own spelling.
//   ONE WORD   towards (not toward), take-off (not takeoff), minima (not minimums),
//              night-time (not nighttime) — each measured, each a near-even split before.
//   PLANET     "the driest desert on Earth" is the planet and takes a capital. Four sentences
//              wrote it lowercase.
//
// WHAT IS DELIBERATELY EXEMPT — do not "fix" these:
//   • Proper names that carry the American spelling because that IS the name: Boston Harbor,
//     Kennedy Space Center, Japan Air Self-Defense Force, the FAA's "ground delay program",
//     Colorado, the Pacific Northwest.
//   • Keys. In the files where the key is the English blurb text, only the value half is
//     another language — but here it is the ENGLISH half we read, so keys are read too.
//   • Non-English blocks. The sweep enters `en:` blocks only; a German "Meter" or a Dutch
//     "zuidwest" is none of this file's business.

const SRC = resolve(__dirname, "..", "..");

function walk(dir: string, out: string[] = []): string[] {
  let entries: string[];
  try { entries = readdirSync(dir); } catch { return out; }
  for (const e of entries) {
    if (e === "node_modules" || e === ".next") continue;
    const p = join(dir, e);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.tsx?$/.test(e) && !/\.test\./.test(e)) out.push(p.replace(/\\/g, "/"));
  }
  return out;
}

/** End of a `{…}` / `[…]` block, skipping over strings and comments. */
function blockEnd(src: string, open: number, o = "{", cl = "}"): number {
  let depth = 0, quote: string | null = null, esc = false;
  for (let i = open; i < src.length; i++) {
    const c = src[i];
    if (quote) {
      if (esc) { esc = false; continue; }
      if (c === "\\") { esc = true; continue; }
      if (c === quote) quote = null;
      continue;
    }
    if (c === "/" && src[i + 1] === "/") { while (i < src.length && src[i] !== "\n") i++; continue; }
    if (c === "/" && src[i + 1] === "*") { const e = src.indexOf("*/", i + 2); i = e === -1 ? src.length : e + 1; continue; }
    if (c === '"' || c === "'" || c === "`") { quote = c; continue; }
    if (c === o) depth++;
    else if (c === cl) { depth--; if (!depth) return i + 1; }
  }
  return src.length;
}

function stringEnd(src: string, open: number): number {
  const q = src[open];
  let esc = false;
  for (let i = open + 1; i < src.length; i++) {
    const c = src[i];
    if (esc) { esc = false; continue; }
    if (c === "\\") { esc = true; continue; }
    if (c === q) return i + 1;
  }
  return src.length;
}

/** Every string literal inside an `en:` block or scalar, with its line number. */
function englishStrings(path: string, src: string): { line: number; text: string }[] {
  const out: { line: number; text: string }[] = [];
  const lineOf = (i: number) => src.slice(0, i).split("\n").length;
  const collect = (from: number, to: number) => {
    for (let i = from; i < to; i++) {
      const c = src[i];
      if (c === "/" && src[i + 1] === "/") { while (i < to && src[i] !== "\n") i++; continue; }
      if (c === "/" && src[i + 1] === "*") { const e = src.indexOf("*/", i + 2); i = e === -1 ? to : e + 1; continue; }
      if (c === '"' || c === "'" || c === "`") {
        const end = stringEnd(src, i);
        // A KEY is code, not copy: "act.addFavorite" and "neighborHubs" name the slot, and
        // renaming them would touch 33 other tables for no reader's benefit. A trailing colon
        // alone is not enough to call something a key, though — bundesland-news writes its
        // copy as `d.city ? \`…\` : "…"`, and the true branch of that ternary is followed by
        // a colon too. So the character BEFORE the string has to be a property position.
        let j = end;
        while (j < to && /\s/.test(src[j])) j++;
        let k = i - 1;
        while (k >= from && /\s/.test(src[k])) k--;
        const isKey = src[j] === ":" && (k < from || src[k] === "{" || src[k] === "," || src[k] === ";");
        if (!isKey) out.push({ line: lineOf(i), text: src.slice(i + 1, end - 1) });
        i = end - 1;
      }
    }
  };
  const re = /(^|[\s{,])(?:"en"|'en'|en)\s*:\s*/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(src))) {
    const open = m.index + m[0].length, c = src[open];
    if (c === "{") { const e = blockEnd(src, open); collect(open + 1, e - 1); re.lastIndex = e; }
    else if (c === "[") { const e = blockEnd(src, open, "[", "]"); collect(open + 1, e - 1); re.lastIndex = e; }
    else if (c === '"' || c === "'" || c === "`") {
      const e = stringEnd(src, open);
      out.push({ line: lineOf(open), text: src.slice(open + 1, e - 1) });
      re.lastIndex = e;
    }
  }
  return out;
}

/** Names that legitimately carry the American form. Checked against the whole string. */
const PROPER = [
  /Boston Harbor/, /Pearl Harbor/, /Kennedy Space Cent(?:er|re)/, /Space Center/,
  /Self-Defense Force/, /Colorado/, /delay programs?\b/, /Pacific Northwest/,
  /Desert Southwest/, /the Southwest\b/, /the Northeast\b/, /World Trade Cent/,
  /Rockefeller Cent/, /Center Parcs/, /Labor Day/,
];

type Rule = { name: string; re: RegExp; fix: string };
const RULES: Rule[] = [
  { name: "-our", re: /\b(?:colors?|colored|coloring|colorful|favor(?:s|ed|ing|ite|ites|able|ably)?|neighbor\w*|harbor\w*|behavior\w*|honor(?:s|ed|ing|able)?|humor\w*|rumor\w*|vapor\w*|odor\w*|flavor\w*|armor\w*)\b/i, fix: "British -our" },
  { name: "-re", re: /\b(?:centers?|centered|centering|kilometers?|millimeters?|liters?|theaters?|fibers?)\b/i, fix: "British -re" },
  { name: "metres", re: /\bmeters\b/i, fix: "metres (the device is a 'meter'; the unit is a 'metre')" },
  { name: "-ise", re: /\b\w*(?:organiz|realiz|recogniz|normaliz|analyz|summariz|specializ|categoriz|localiz|characteriz|stabiliz|penaliz|apologiz|memoriz|emphasiz|criticiz)\w*\b/i, fix: "British -ise" },
  { name: "-ll-", re: /\b(?:traveled|traveling|traveler|canceled|canceling|labeled|labeling|modeling|modeled|signaling|signaled|fueled|leveled|snorkeling|totaled)\b/i, fix: "British doubled l" },
  { name: "single words", re: /\b(?:gray|cozy|sledding|deicing|windchill|windshear|nighttime|takeoffs?|minimums|movies?|airplane|sidewalk|aluminum|defense|license|catalog|dialog)\b/i, fix: "the form the rest of the corpus uses" },
  { name: "toward", re: /\btoward\b/, fix: "towards" },
  { name: "compass", re: /(?<![-\w])(?:north|south)(?:east|west)(?:ern|erly|erlies)?(?![-\w])/, fix: "hyphenate it: north-east, south-westerly, …" },
  { name: "planet Earth", re: /\bon earth\b/, fix: "the planet takes a capital E" },
];

const FILES = walk(SRC);
// Read once: the sweep is ~4 MB of source, and doing it per rule cost 110 s.
const CORPUS: { where: string; text: string }[] = FILES.flatMap((f) =>
  englishStrings(f, readFileSync(f, "utf8")).map(({ line, text }) => ({ where: `${f.split("/src/")[1]}:${line}`, text })),
);

describe("the English source table keeps one house spelling", () => {
  it("actually reads the corpus it claims to guard", () => {
    expect(FILES.length, "src tree moved?").toBeGreaterThan(400);
    expect(CORPUS.length, "no English blocks found — did the `en:` shape change?").toBeGreaterThan(5000);
  });

  it("still recognises the shapes it is meant to catch", () => {
    // A guard on the guard: if a regex stops matching, the sweep below passes on nothing.
    const samples: [string, string][] = [
      ["-our", "a favorite harbor color"],
      ["-re", "the city center, 3 kilometers on"],
      ["metres", "197 meters above sea level"],
      ["-ise", "we organize and analyze it"],
      ["-ll-", "traveling and snorkeling"],
      ["single words", "a gray nighttime takeoff"],
      ["toward", "drifting toward the coast"],
      ["compass", "the northeast coast"],
      ["planet Earth", "the driest desert on earth"],
    ];
    for (const [name, sample] of samples) {
      const rule = RULES.find((r) => r.name === name)!;
      expect(rule.re.test(sample), `rule "${name}" no longer matches its own sample`).toBe(true);
    }
    // …and does not fire on the forms that are correct.
    const clean = "197 metres north-east of the centre, towards a grey harbour on Earth — a meter reading";
    for (const r of RULES) expect(r.re.test(clean), `rule "${r.name}" fires on correct prose`).toBe(false);
  });

  for (const rule of RULES) {
    it(`no English string uses the non-house form (${rule.name})`, () => {
      const offenders: string[] = [];
      for (const { where, text } of CORPUS) {
        if (PROPER.some((p) => p.test(text))) continue;
        const m = rule.re.exec(text);
        if (m) offenders.push(`${where}  «${m[0]}» → ${rule.fix}\n      ${text.slice(0, 140)}`);
      }
      expect(offenders.slice(0, 8)).toEqual([]);
    });
  }
});
