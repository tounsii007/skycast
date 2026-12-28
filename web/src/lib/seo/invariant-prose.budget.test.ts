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
 *  whole rendered answer, not to a single key — see weigh().
 *
 *  THREE BLIND SPOTS, all found on 29.08.2026 while auditing /climate, which measured the worst
 *  gap on the site (0.603) and yet could not appear in this ledger at all:
 *
 *  1. `faqa` had to be a CONTIGUOUS string. Most views name their answers `windenergy.faqA2` or
 *     `nowcast.faqA3Fine` and matched. Three views name them `climate.city.faq.climateA`,
 *     `outdoor.faq.gearA`, `records.faq.hottestA` — the dot between `faq` and the answer breaks
 *     the pattern, and fifteen answers were invisible. On /climate alone that is 352 words, 60 %
 *     of the page's own copy.
 *  2. `methodology` and `footer` match none of the four tokens. Another 87 words on /climate, of
 *     which 81 are literal on every one of its 1,976 pages.
 *  3. See INVARIANT_PLACEHOLDERS below — the subtler one.
 *
 *  A note on what is still NOT here: FAQ QUESTIONS. The rendered-page audit reads question and
 *  answer together, this ledger has only ever weighed answers, and widening it to questions is a
 *  separate sweep with its own numbers. Left as it was rather than half-done. */
const PROSE_KEY = /(faqa|faq\.[a-z]+a\b|intro|body|desc|methodology|footer)/i;
const MIN_WORDS = 25;

/** Placeholders that are the SAME STRING on every page in the pool, and therefore not variation
 *  at all.
 *
 *  This is the third blind spot and the one that would have survived the other two fixes.
 *  `weigh()` used to book a whole value as place-specific the moment it contained a single `{`.
 *  But `{baseline}` is built in climate.ts from a rolling ten-year window — "2016–2025" for every
 *  city on Earth — and `{firstYear}`, `{lastYear}` and `{years}` come from the 1960-to-last-year
 *  pull, which is likewise global. `{baseline}` appears eleven times.
 *
 *  So `climate.city.trend` and `climate.city.faq.warmerA` were counted as 100 % place-specific
 *  while being, after the audit masks names and digits, byte-identical across all 1,976 pages —
 *  exactly the shape the site-clause campaign produced and that the rendered measurement refused
 *  to reward. A paragraph whose only variable is a global constant is boilerplate wearing a
 *  placeholder. */
const INVARIANT_PLACEHOLDERS = new Set(["baseline", "year", "firstYear", "lastYear", "years"]);

/** Does this value vary with the PLACE, or only look as though it does? */
function hasPlaceVariation(value: string): boolean {
  const names = [...value.matchAll(/\{(\w+)\}/g)].map((m) => m[1]);
  return names.some((n) => !INVARIANT_PLACEHOLDERS.has(n));
}

/** Measured 2026-08-27, after the placeholder-free-block campaign: [invariant words, invariant
 *  share of the view's prose in percent]. Only ever revised DOWNWARD, and BOTH halves matter.
 *
 *  The word count alone would be a ratchet this campaign can never turn. Its technique is to
 *  APPEND a place-specific sentence to a definition rather than rewrite the definition — the
 *  definition is usually correct and worth keeping. So the invariant word count stays put while
 *  the share falls, and the share is the half that tracks what a reader actually experiences
 *  opening two of these pages: how much of the screen is the same screen. */
const BUDGET: Record<string, [words: number, sharePct: number]> = {
  rhub: [553, 62],        // six region-hub verticals, every region
  heatstress: [111, 62],
  // THE ONE LINE THAT WENT UP, and the reason, because a ratchet that hides an increase behind
  // an exemption is not a ratchet. `nowcast.faqA3Fine` adds seventeen words that carry no value:
  // it says the 15-minute series exists HERE, and where it does not, the answer stays general.
  // The fine series is capped at a fixed step count, so there is no honest per-place number to
  // put in it. It is kept because it answers "does this apply to my point?" for the reader — but
  // it buys that by making the half of the pool that gets it seventeen words more alike, and the
  // ledger says so out loud rather than scoring it as a win.
  nowcast: [90, 58],
  surf: [74, 50],
  // NEW ON 29.08.2026, and it had never been in this ledger at all — see the three blind spots
  // above. /climate measured the worst gap on the whole site (0.603) while being, to this test,
  // invisible. Its share reads 16 %, which is LOW, and that number should be treated with
  // suspicion rather than satisfaction: the live audit finds 88 % of the page literally identical
  // across its siblings. The two measures disagree because this one asks whether a placeholder
  // is present and the rendered audit asks whether the TEXT differs. A fifty-word answer with one
  // {coolMonth} in it counts as fully place-specific here and as boilerplate there. The rendered
  // measurement is the one that is right; this ledger is the cheap early warning, not the verdict.
  //
  // THE PERCENTAGE ROSE FROM 16 TO 17 AND THAT IS NOT A REGRESSION. Two FAQ answers ended with a
  // sentence describing something the page does not render — `rainA` promised a monthly chart
  // plotting rainfall beside temperature, when the chart is built from monthlyTempNormal alone and
  // labelled "°"; `hotDaysA` promised frost, tropical-night and ice tiles that `.filter(d.n >= 1)`
  // removes, and a city with ice days essentially never has tropical nights, so the sentence naming
  // all three was false almost everywhere. Both were dropped in all 34 languages, and both carried
  // placeholders — so 46 PLACE-SPECIFIC words left the corpus and the ratio moved without a single
  // invariant word being added. The word budget, 65, is what actually guards against new
  // boilerplate, and it is untouched: this ledger's first number did not move at all.
  //
  // The 65 is one key, `climate.city.methodology`, and it is two sentences. The first states how the
  // numbers are computed (WMO normals, ETCCDI threshold definitions) and carries {baseline}. The
  // second is generic provenance — "Every figure is derived from ERA5 reanalysis via Open-Meteo …"
  // — and it largely restates `climate.city.footer`, which sits on the same page.
  //
  // THE OBVIOUS FIX DOES NOT WORK, and this note exists so nobody spends an afternoon rediscovering
  // that. Moving the second sentence to the /climate hub is the pattern ClimateMethodology.tsx
  // already proves (it took 113 identical words off ~7.9k pages). But the hub is the CMIP6
  // PROJECTION page, and its figures do not come from ERA5 at all — so the sentence, true where it
  // stands, becomes false the moment it is moved. A move therefore needs a rewritten sentence in 33
  // languages, not a relocated one, which is a translation job rather than a refactor.
  //
  // The cheap alternative is deletion: the footer already names the source, so the only thing lost
  // is the clause explaining what a reanalysis IS. That is real E-E-A-T value, which is why it has
  // not simply been cut. Whichever way it goes, it is a decision about content, not about a number.
  climate: [65, 17],
  // 30 -> 26 am 03.10.2026: `summit.faqA2Poor` kam hinzu, und die Antwort traegt ZWEI
  // Platzhalter ({mountain}, {score}) in einem Satz von neunzehn Woertern. Die
  // Schablonenquote der Gipfelseiten faellt damit, ohne dass ein invariantes Wort verschwand -
  // das Wortbudget 61 ist unberuehrt. Siehe die Ratschen-Regel oben: eine geschlagene Zahl
  // wird nachgezogen, sonst waechst wieder Luft hinein.
  summit: [61, 26],
  // Was [31, 100] — the four `records.faq.*A` answers were invisible under the old key pattern.
  records: [57, 44],
  windenergy: [56, 32],
  soaring: [53, 27],
  river: [48, 32],
  farming: [47, 31],
  best: [47, 70],
  mountain: [41, 32],
  surfspot: [38, 28],
  flood: [38, 22],        // the remainder is an authority disclaimer, correctly invariant
  fire: [35, 23],         // likewise
  solar: [32, 26],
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

/** Views whose keys each render on ONE URL, so an invariant wording there is not repetition.
 *
 *  `news` is the one that is easy to get wrong, and this budget got it wrong first: its thirteen
 *  topic explainers looked like the single largest block of duplicated prose in the app, 952
 *  words at 100 %. They are not duplicated at all — `ALL_NEWS_SLUGS` routes one page per topic,
 *  and `news.uv.explainBody` appears on `/weather-news/uv-index-europe` and nowhere else. The
 *  per-Bundesland rankings that share the route carry no explainer copy at all.
 *
 *  The test for membership is never the shape of the key. It is whether the view renders one page
 *  PER KEY (a topic, a hub, the home page) or one page PER PLACE (a city, a region, a break). */
const SINGLE_PAGE_VIEWS = new Set(["home", "news"]);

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
  if (SINGLE_PAGE_VIEWS.has(segs[0])) return true;
  return segs.slice(1).some((s) => s === "hub" || /^hub[A-Z]/.test(s));
}

/** The suffixes a site clause can carry. `Site` is the usual one; `Sat`, `Fine` and `Cover` name
 *  the branch they belong to on views whose answer has more than one. All of them fold into the
 *  answer they are appended to — the first version of this fold matched only `Site`, which left
 *  three clauses invisible to the ratchet and their views looking untouched. */
const CLAUSE_SUFFIX = /(Site|Sat|Fine|Cover)$/;

/** The key a clause belongs to, or the key itself when it is not a clause. */
function baseOf(key: string, defined: Set<string>): string {
  const m = CLAUSE_SUFFIX.exec(key);
  if (!m) return key;
  const base = key.slice(0, -m[1].length);
  return defined.has(base) ? base : key;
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
    const base = baseOf(key, defined);
    const row = blocks.get(base) ?? [0, 0];
    row[hasPlaceVariation(value) ? 1 : 0] += value.split(/\s+/).filter(Boolean).length;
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
