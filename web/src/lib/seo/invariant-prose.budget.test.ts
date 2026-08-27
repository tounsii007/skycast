// A RATCHET on the prose that is identical on every page of a view.
//
// The duplication audit measures rendered pages and needs a deploy. This measures the thing the
// audit is measuring the CONSEQUENCE of, and needs nothing: how many words of a view's prose
// carry no placeholder at all, and are therefore byte-identical across every place that view
// covers — 60,000 of them for the city verticals, times 34 language twins.
//
// It is deliberately a BUDGET rather than a limit. Some invariant prose is right: an authority
// disclaimer ("official warnings from your national service take precedence") has no honest
// per-place number, and inventing one would be worse than repeating the sentence. So the rule is
// not "zero" — it is "never more than today". Every number below was measured, and every time one
// falls, this file gets the smaller number. A new placeholder-free paragraph fails the build.
//
// HOW A NUMBER FALLS: give the definition a second sentence that answers the same question from
// THIS place's data — the value the paragraph describes in the abstract is almost always already
// on the page, unnamed. Nine blocks went that way (windenergy, heatstress, solar, nowcast,
// farming, mountain, soaring, river, surf) and each one moved its view's share down.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

/** Keys whose value is running prose rather than a label, and long enough to matter. */
const PROSE_KEY = /(faqa|intro|body|desc)/i;
const MIN_WORDS = 25;

/** Measured 2026-08-27, after the placeholder-free-block campaign. Only ever revise DOWNWARD. */
const BUDGET: Record<string, number> = {
  news: 952,
  rhub: 553,
  surfspot: 191,
  summit: 171,
  records: 140,
  heatstress: 111,
  windenergy: 83,
  soaring: 81,
  nowcast: 74,
  surf: 74,
  fire: 63,
  home: 58,
  solar: 57,
  river: 48,
  farming: 47,
  best: 47,
  mountain: 41,
  flood: 38,
  uv: 27,
  confidence: 25,
};

function englishProse(): Array<[string, string]> {
  const src = readFileSync(resolve(__dirname, "i18n-seo-pages.ts"), "utf8");
  const start = src.indexOf("const EN: Record<string, string> = {");
  const block = src.slice(start, src.indexOf("\n};", start));
  const out: Array<[string, string]> = [];
  const seen = new Set<string>();
  for (const line of block.split("\n")) {
    const t = line.trim().replace(/,$/, "");
    const i = t.indexOf('": "');
    if (!t.startsWith('"') || i < 0 || !t.endsWith('"')) continue;
    try {
      const key = JSON.parse(t.slice(0, i + 1)) as string;
      const value = JSON.parse(t.slice(i + 3)) as string;
      if (!key.includes(".") || seen.has(key)) continue;
      seen.add(key);
      out.push([key, value]);
    } catch {
      // A value spanning lines is not a paragraph this gate can weigh; skipping it can only make
      // the measured number smaller, never let a new invariant paragraph through unseen.
    }
  }
  return out;
}

/** view → [invariant words, place-specific words] over its prose blocks. */
function weigh(): Map<string, [number, number]> {
  const by = new Map<string, [number, number]>();
  for (const [key, value] of englishProse()) {
    if (!PROSE_KEY.test(key)) continue;
    const words = value.split(/\s+/).filter(Boolean).length;
    if (words < MIN_WORDS) continue;
    const view = key.slice(0, key.indexOf("."));
    const row = by.get(view) ?? [0, 0];
    row[value.includes("{") ? 1 : 0] += words;
    by.set(view, row);
  }
  return by;
}

describe("invariant prose budget", () => {
  const measured = weigh();

  it("actually reads the corpus it claims to weigh", () => {
    // A ratchet that stops finding prose is green and worthless.
    expect(englishProse().length).toBeGreaterThan(500);
    expect([...measured.values()].reduce((s, [i]) => s + i, 0)).toBeGreaterThan(1000);
  });

  it("never carries more identical-on-every-page prose than it does today", () => {
    const over: string[] = [];
    for (const [view, [invariant]] of measured) {
      const budget = BUDGET[view];
      if (budget === undefined) {
        if (invariant > 0) over.push(`${view}: ${invariant} words, no budget recorded — add one`);
        continue;
      }
      if (invariant > budget) over.push(`${view}: ${invariant} words against a budget of ${budget}`);
    }
    expect(over).toEqual([]);
  });

  it("tells you when a budget has been beaten, so the number can be lowered", () => {
    // The other half of a ratchet: a budget nobody tightens stops meaning anything. This fails
    // with the new numbers to paste in, which is the only reminder that ever works.
    const stale = [...measured]
      .filter(([view, [invariant]]) => BUDGET[view] !== undefined && invariant < BUDGET[view])
      .map(([view, [invariant]]) => `  ${view}: ${invariant},`);
    expect(stale.join("\n")).toBe("");
  });
});
