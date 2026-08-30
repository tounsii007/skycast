// Every fact engine must actually reach a reader.
//
// WHY THIS FILE EXISTS. Eleven engines were built between 27.08. and 29.08.2026, each one an engine
// module, a 34-language sentence file and a test suite — several thousand lines apiece. All of that
// can be correct and still render nothing, because the failure mode is a single missing line in a
// view. Nothing catches it: an unused import compiles, the engine's own tests pass (they call the
// function directly), and the paragraph is DESIGNED to be absent whenever the data supports nothing,
// so a blank page looks exactly like a working one having a quiet day.
//
// The duplication audit would eventually notice — but only after a deploy, a crawl and a
// re-measurement, which is a week. This notices in a second.
//
// It also fails when a new engine is added without wiring, which is the same defect arriving from
// the other direction, and it needs no registry to do so: the list is derived from the files on
// disk, so an engine cannot be forgotten by forgetting to list it here.
import { describe, it, expect } from "vitest";
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { resolve, join } from "node:path";

const SEO = resolve(__dirname);
const SRC = resolve(__dirname, "..", "..");

/** Every module that exports a `…Paragraph` builder, with the name it exports. */
function engines(): Array<{ file: string; fn: string }> {
  const out: Array<{ file: string; fn: string }> = [];
  for (const f of readdirSync(SEO)) {
    if (!/-facts\.ts$/.test(f) || /\.test\.ts$/.test(f)) continue;
    const src = readFileSync(join(SEO, f), "utf8");
    const m = /export function (\w*Paragraph)\(/.exec(src);
    if (m) out.push({ file: f, fn: m[1] });
  }
  return out;
}

/** Every .ts/.tsx file under src, excluding tests and the engines themselves. */
function consumers(): string[] {
  const out: string[] = [];
  const walk = (dir: string) => {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const p = join(dir, e.name);
      if (e.isDirectory()) walk(p);
      else if (/\.tsx?$/.test(e.name) && !/\.test\.tsx?$/.test(e.name)) out.push(p);
    }
  };
  walk(SRC);
  return out;
}

const ENGINES = engines();
const FILES = consumers();

/** Every consumer's source, read ONCE.
 *
 *  Both of the checks below walk all eleven engines against all ~700 files. Reading inside those
 *  loops means ~7,700 file reads per check and ~15,400 for the file, which is fine in isolation and
 *  timed out at 20 s inside the full suite on 30.08.2026 — a guard that fails on machine load rather
 *  than on a defect teaches people to ignore it. One pass, held in memory. */
const SOURCE = new Map(FILES.map((p) => [p, readFileSync(p, "utf8")] as const));

describe("fact-engine wiring", () => {
  it("finds the engines it claims to guard", () => {
    // A guard that stops finding its subject is green and worthless, so this is a floor against the
    // glob breaking — not a census. Nine is the count this campaign started from; the number is
    // deliberately BELOW the current total so that adding or landing an engine one commit at a time
    // never turns this line red for arithmetic rather than for a defect. If the directory layout
    // moves and the glob returns nothing, it still fails, which is the only thing it is here for.
    expect(ENGINES.length).toBeGreaterThanOrEqual(9);
  });

  it("gives every engine exactly one view that calls it", () => {
    const bad: string[] = [];
    for (const { file, fn } of ENGINES) {
      const callers = FILES.filter((p) => !p.endsWith(file) && new RegExp(`\\b${fn}\\(`).test(SOURCE.get(p)!));
      if (callers.length === 0) bad.push(`${file}: ${fn} wird nirgends aufgerufen — die Engine erreicht keinen Leser`);
      // More than one caller is not wrong in principle, but it has never been intended here: the
      // same paragraph on two page types is the cross-family repetition this campaign is against.
      if (callers.length > 1) bad.push(`${file}: ${fn} wird von ${callers.length} Dateien aufgerufen`);
    }
    expect(bad).toEqual([]);
  });

  it("renders what it computes, rather than assigning it and dropping it", () => {
    // The views all follow one shape:
    //     const uvStory = uvSiteParagraph(…);
    //     {uvStory && <p …>{uvStory}</p>}
    // Assigning without the second line is the exact defect this file exists for, and it is
    // invisible in review because the first line looks like the whole job.
    const bad: string[] = [];
    for (const { file, fn } of ENGINES) {
      for (const p of FILES) {
        if (p.endsWith(file)) continue;
        const src = SOURCE.get(p)!;
        const call = new RegExp(`const (\\w+)\\s*=[\\s\\S]{0,80}?\\b${fn}\\(`).exec(src);
        if (!call) continue;
        const variable = call[1];
        // The identifier has to be USED after the assignment, on a line that is part of markup.
        //
        // An earlier version demanded the exact shape `{variable`, and immediately reported
        // CompareDetailView as broken. It is not: that view merges two paragraphs and renders them
        // as `{[compareGeometry, climateStory].filter(Boolean).join(" ")}`, which is a perfectly
        // ordinary use that the narrow pattern cannot see. Testing for a specific SPELLING of
        // correct code makes a guard fire on style; testing that the value is used at all in markup
        // catches the defect that matters — computed and then dropped — without dictating how.
        const after = src.slice(call.index + call[0].length);
        const used = after
          .split("\n")
          .some((line) => new RegExp(`\\b${variable}\\b`).test(line) && /[<{]/.test(line));
        if (!used) bad.push(`${p.split(/[\\/]/).slice(-1)[0]}: ${variable} wird berechnet, aber nie gerendert`);
      }
    }
    expect(bad).toEqual([]);
  });

  it("gives every engine a sentence file with an English block", () => {
    const bad: string[] = [];
    for (const { file } of ENGINES) {
      const locales = file.replace(/\.ts$/, "-locales.ts");
      if (!existsSync(join(SEO, locales))) {
        bad.push(`${file}: ${locales} fehlt`);
        continue;
      }
      const src = readFileSync(join(SEO, locales), "utf8");
      if (!/^\s{2}en: \{/m.test(src)) bad.push(`${locales}: kein en-Block`);
    }
    expect(bad).toEqual([]);
  });

  it("never ships a translation that is really the English string", () => {
    // A translator that returns the English produces a value that is PRESENT, well-formed, of a
    // plausible length, with every placeholder intact — and wrong. None of the other checks can see
    // it: they ask whether a kind exists and whether its placeholders match, and English satisfies
    // both. The ski merge script has always guarded this; the fact engines never did.
    //
    // Near-identity counts too, because a "translation" that only reorders the English or swaps its
    // punctuation is the same defect wearing a disguise.
    //
    // THE COMPARISON MUST BE UNICODE-AWARE, and this is where a first version of this check failed
    // in a way worth recording. Splitting words on `[^a-z]` finds nothing at all in Cyrillic, Greek,
    // Arabic or CJK, so the comparison silently fell back to the only Latin text left — the
    // placeholder names, which are identical in all 34 languages by construction. It reported
    // "100 % shared words" for exactly the nine non-Latin languages and looked like a catastrophe.
    // Placeholders are stripped first for the same reason.
    const words = (s: string) =>
      new Set(
        s.replace(/\{\w+\}/g, " ").toLowerCase().split(/[^\p{L}]+/u).filter((w) => w.length > 3),
      );
    const overlap = (a: string, b: string) => {
      const A = words(a);
      const B = words(b);
      if (!A.size || !B.size) return 0;
      let n = 0;
      for (const w of A) if (B.has(w)) n++;
      return n / Math.min(A.size, B.size);
    };

    const bad: string[] = [];
    for (const { file } of ENGINES) {
      const locales = join(SEO, file.replace(/\.ts$/, "-locales.ts"));
      if (!existsSync(locales)) continue;
      const src = readFileSync(locales, "utf8");

      /** kind -> lang -> text */
      const byKind = new Map<string, Map<string, string>>();
      let lang: string | null = null;
      let kind: string | null = null;
      for (const line of src.split("\n")) {
        const h = /^ {2}([a-z]{2}): \{$/.exec(line);
        if (h) {
          lang = h[1];
          continue;
        }
        const k = /^ {4}(\w+):/.exec(line);
        if (k) kind = k[1];
        const v = /^\s{4,6}"((?:[^"\\]|\\.)*)",?$/.exec(line);
        if (!v || !lang || !kind) continue;
        let t = v[1];
        try {
          t = JSON.parse(`"${v[1]}"`) as string;
        } catch {
          /* an unparsable literal is still worth comparing as written */
        }
        if (!byKind.has(kind)) byKind.set(kind, new Map());
        byKind.get(kind)!.set(lang, t);
      }

      for (const [k, langs] of byKind) {
        const en = langs.get("en");
        if (!en) continue;
        for (const [l, t] of langs) {
          if (l === "en") continue;
          if (t === en) bad.push(`${file} ${l}.${k}: identisch mit dem Englischen`);
          else if (overlap(en, t) > 0.6) bad.push(`${file} ${l}.${k}: ${Math.round(overlap(en, t) * 100)} % gemeinsame Woerter mit dem Englischen`);
        }
      }
    }
    expect(bad).toEqual([]);
  });

  it("keeps the engines from converging on each other's phrasing", () => {
    // The duplication audit is scoped per SITEMAP FAMILY, so it structurally cannot see this:
    // /weather/<city> and /climate/<city> are different families and would each measure perfectly
    // clean while handing one visitor the same sentence about the same place on two of its pages.
    // That is the thing this campaign is against, not merely a metric it is trying to beat.
    //
    // Eleven engines now share a house style — the same register, the same "here is the mechanism"
    // shape — so converging on a phrase is easy to do by accident and invisible in review, because
    // nobody reads two engines side by side.
    //
    // Measured the way the audit measures: 5-word shingles with placeholders and digits masked, so
    // a shared NUMBER is not mistaken for shared prose. On 29.08.2026 the worst pair shared TWO
    // chains and both were connective filler ("is the number that decides"), not a claim. The bar is
    // set at six: comfortably above today's noise, far below anything that would mean two engines
    // are telling the same story.
    const MAX_SHARED = 6;
    const words = (s: string) =>
      s.replace(/\{\w+\}/g, " X ").replace(/[\d.,]+/g, " N ").toLowerCase().split(/[^a-z]+/).filter(Boolean);
    const shingles = (s: string) => {
      const w = words(s);
      const out = new Set<string>();
      for (let i = 0; i + 5 <= w.length; i++) out.add(w.slice(i, i + 5).join(" "));
      return out;
    };

    const corpora: Array<{ name: string; grams: Set<string> }> = [];
    for (const { file } of ENGINES) {
      const locales = join(SEO, file.replace(/\.ts$/, "-locales.ts"));
      if (!existsSync(locales)) continue;
      const src = readFileSync(locales, "utf8");
      const enStart = src.indexOf("  en: {");
      if (enStart < 0) continue;
      const block = src.slice(enStart, src.indexOf("\n  },", enStart));
      const grams = new Set<string>();
      for (const m of block.matchAll(/"((?:[^"\\]|\\.)*)"/g)) {
        let text = m[1];
        try {
          text = JSON.parse(`"${m[1]}"`) as string;
        } catch {
          /* an unparsable literal is still worth shingling as-is */
        }
        for (const g of shingles(text)) grams.add(g);
      }
      corpora.push({ name: file.replace("-facts-locales.ts", ""), grams });
    }

    const bad: string[] = [];
    for (let i = 0; i < corpora.length; i++) {
      for (let j = i + 1; j < corpora.length; j++) {
        const shared = [...corpora[i].grams].filter((g) => corpora[j].grams.has(g));
        if (shared.length > MAX_SHARED) {
          bad.push(`${corpora[i].name} <-> ${corpora[j].name}: ${shared.length} geteilte Ketten — ${shared.slice(0, 3).map((s) => `"${s}"`).join(", ")}`);
        }
      }
    }
    expect(bad).toEqual([]);
  });

  it("writes an English sentence for every kind the engine can name", () => {
    // A kind in the union with no English sentence is a fact the engine computes and then throws
    // away, because the paragraph builder filters on `dict[f.kind]`. Silent, and pure waste.
    const bad: string[] = [];
    for (const { file } of ENGINES) {
      const src = readFileSync(join(SEO, file), "utf8");
      const union = /export type \w+FactKind =([\s\S]*?);\n/.exec(src);
      if (!union) continue;
      const kinds = [...union[1].matchAll(/\|\s*"(\w+)"/g)].map((m) => m[1]);
      const locales = readFileSync(join(SEO, file.replace(/\.ts$/, "-locales.ts")), "utf8");
      const enStart = locales.indexOf("  en: {");
      const enBlock = locales.slice(enStart, locales.indexOf("\n  },", enStart));
      const missing = kinds.filter((k) => !new RegExp(`^\\s{4}${k}:`, "m").test(enBlock));
      if (missing.length) bad.push(`${file}: ohne englischen Satz — ${missing.join(", ")}`);
    }
    expect(bad).toEqual([]);
  });
});
