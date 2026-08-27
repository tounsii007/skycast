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
  news: 952,        // 100 % — one explainer per topic, on every country's page for that topic
  rhub: 553,        //  67 % — 2,042 region hubs x six verticals
  heatstress: 111,  //  73 %
  nowcast: 74,      //  64 %
  surf: 74,         //  56 %
  summit: 61,       //  30 %
  windenergy: 56,   //  36 %
  soaring: 53,      //  30 %
  river: 48,        //  38 %
  farming: 47,      //  35 %
  best: 47,         // 100 %
  mountain: 41,     //  35 %
  surfspot: 38,     //  28 %
  flood: 38,        //  22 % — the remainder is an authority disclaimer, correctly invariant
  fire: 35,         //  23 % — likewise
  solar: 32,        //  36 %
  records: 31,      // 100 %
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

/** A key that renders on ONE page per language rather than across a pool.
 *
 *  This is the correction that makes the number mean anything. `records.hub.faqA1` and
 *  `surfspot.hubIntro` are hub copy: one URL each, so an invariant wording there is not
 *  repetition, it is just the page. Counting them put 1,143 words into the first version of this
 *  budget that no reader ever sees twice. The marker is a `hub` SEGMENT or a camelCase `hubX`
 *  after the view name — never a match inside the view name itself, or `rhub.*` (2,042 region
 *  hubs, a real pool) would vanish from the ledger along with them.
 */
function singlePage(key: string): boolean {
  const segs = key.split(".");
  if (segs[0] === "home") return true; // one page, full stop
  return segs.slice(1).some((s) => s === "hub" || /^hub[A-Z]/.test(s));
}

/** view → [invariant words, place-specific words] over its prose blocks. */
function weigh(): Map<string, [number, number]> {
  const by = new Map<string, [number, number]>();
  for (const [key, value] of englishProse()) {
    if (!PROSE_KEY.test(key)) continue;
    const words = value.split(/\s+/).filter(Boolean).length;
    if (words < MIN_WORDS || singlePage(key)) continue;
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
    // …and it must still see the region hubs, the pool the singlePage rule sits closest to.
    expect(measured.get("rhub")?.[0] ?? 0).toBeGreaterThan(0);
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
