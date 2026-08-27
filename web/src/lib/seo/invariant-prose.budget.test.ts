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
// not "zero" — it is "never more than today". A new placeholder-free paragraph fails the build.
//
// HOW A NUMBER FALLS: give the definition a second sentence that answers the same question from
// THIS place's data — the value the paragraph describes in the abstract is almost always already
// on the page, unnamed. Ten blocks went that way (windenergy, heatstress ×2, solar, nowcast,
// farming, mountain, soaring, river, surf), and each one moved its view's share down.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

/** Keys whose value is running prose rather than a label. The length floor applies to the
 *  whole rendered answer, not to a single key — see weigh(). */
const PROSE_KEY = /(faqa|intro|body|desc)/i;
const MIN_WORDS = 25;

/** Measured 2026-08-27, after the placeholder-free-block campaign: [invariant words, invariant
 *  share of the view's prose in percent]. Only ever revised DOWNWARD, and BOTH halves matter.
 *
 *  The word count alone would be a ratchet this campaign can never turn. Its technique is to
 *  APPEND a place-specific sentence to a definition rather than rewrite the definition — the
 *  definition is usually correct and worth keeping. So the invariant word count stays put while
 *  the share falls, and the share is the half that tracks what a reader actually experiences
 *  opening two of these pages: how much of the screen is the same screen. */
const BUDGET: Record<string, [words: number, sharePct: number]> = {
  news: [952, 100],       // one explainer per topic, on every country's page for that topic
  rhub: [553, 67],        // 2,042 region hubs × six verticals
  heatstress: [111, 62],
  nowcast: [74, 64],
  surf: [74, 50],
  summit: [61, 30],
  windenergy: [56, 32],
  soaring: [53, 27],
  river: [48, 32],
  farming: [47, 31],
  best: [47, 100],
  mountain: [41, 32],
  surfspot: [38, 28],
  flood: [38, 22],        // the remainder is an authority disclaimer, correctly invariant
  fire: [35, 23],         // likewise
  solar: [32, 36],
  records: [31, 100],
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
 *  AFTER the view name — never a match inside the view name itself, or `rhub.*` (2,042 region
 *  hubs, a real pool) would vanish from the ledger along with them. */
function singlePage(key: string): boolean {
  const segs = key.split(".");
  if (segs[0] === "home") return true; // one page, full stop
  return segs.slice(1).some((s) => s === "hub" || /^hub[A-Z]/.test(s));
}

/** view → [invariant words, place-specific words] over its prose blocks.
 *
 *  `X.faqA2` and `X.faqA2Site` are FOLDED into one block, because the page renders them as one
 *  answer. Weighing them apart made the word floor throw away exactly the sentences this campaign
 *  adds — a site clause is fifteen words, and every one of them was dropped before it could move
 *  a share. The floor belongs on the whole answer a reader sees, not on either half. */
function weigh(): Map<string, [number, number]> {
  const prose = englishProse().filter(([key]) => PROSE_KEY.test(key) && !singlePage(key));
  const defined = new Set(prose.map(([key]) => key));

  const blocks = new Map<string, [number, number]>();
  for (const [key, value] of prose) {
    const base = key.endsWith("Site") && defined.has(key.slice(0, -4)) ? key.slice(0, -4) : key;
    const row = blocks.get(base) ?? [0, 0];
    row[value.includes("{") ? 1 : 0] += value.split(/\s+/).filter(Boolean).length;
    blocks.set(base, row);
  }

  const by = new Map<string, [number, number]>();
  for (const [key, [invariant, specific]] of blocks) {
    if (invariant + specific < MIN_WORDS) continue;
    const view = key.slice(0, key.indexOf("."));
    const row = by.get(view) ?? [0, 0];
    row[0] += invariant;
    row[1] += specific;
    by.set(view, row);
  }
  return by;
}

const sharePct = (invariant: number, specific: number) =>
  Math.round((invariant / (invariant + specific)) * 100);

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
    for (const [view, [invariant, specific]] of measured) {
      const budget = BUDGET[view];
      if (budget === undefined) {
        if (invariant > 0) over.push(`${view}: ${invariant} words, no budget recorded — add one`);
        continue;
      }
      const share = sharePct(invariant, specific);
      if (invariant > budget[0]) over.push(`${view}: ${invariant} words against a budget of ${budget[0]}`);
      if (share > budget[1]) over.push(`${view}: ${share} % invariant against a budget of ${budget[1]} %`);
    }
    expect(over).toEqual([]);
  });

  it("tells you when a budget has been beaten, so the number can be lowered", () => {
    // The other half of a ratchet: a budget nobody tightens stops meaning anything. This fails
    // with the new pairs to paste in, which is the only reminder that ever works.
    const stale = [...measured]
      .map(([view, [invariant, specific]]) => {
        const budget = BUDGET[view];
        if (!budget) return null;
        const share = sharePct(invariant, specific);
        return invariant < budget[0] || share < budget[1] ? `  ${view}: [${invariant}, ${share}],` : null;
      })
      .filter((line): line is string => line != null);
    expect(stale.join("\n")).toBe("");
  });
});
