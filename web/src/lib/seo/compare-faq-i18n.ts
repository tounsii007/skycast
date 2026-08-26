// Local i18n table for the FAQ of a compare DETAIL page (/weather-compare/<a>-vs-<b>).
//
// Separate from the cmp.* keys in i18n-extra on purpose: those belong to the compare HUB, and the
// detail page borrowing two of them is what left it with a two-question FAQ whose second answer
// ("{a}: {ta}. {b}: {tb}.") was a bare data dump — the same characters in all 33 languages, so
// nothing was translated because nothing was written. Same local-table pattern as compare-qa-i18n
// (no app-i18n coverage-gate key); missing languages fall back to English.
//
// The four questions deliberately avoid the ground the "key questions" block already covers
// (warmer / drier / calmer / lower UV / nicer overall) so the page does not answer itself twice.
//
// Placeholders: {a}/{b} the two places, {w}/{l} winner/loser, {sw}/{sl} winner/loser score,
// {sa}/{sb} raw scores, {ta}/{tb} temperatures, {fa}/{fb} feels-like, {diff} the gap.
export interface CompareFaqStrings {
  qBetter: string; aBetterWin: string; aBetterTie: string;
  qTemp: string; aTempDiff: string; aTempSame: string;
  qHow: string; aHow: string;
  /** Widest gap in the table. {metric} {a} {b} {va} {vb}. */
  aHowGap: string;
  /** Only when the two sit in different clocks. {ahead} {behind} {hours}. */
  aHowClock: string;
  /** The sky, in words, on both sides. {a} {b} {condA} {condB}. */
  aBetterCond: string;
  /** Only when the felt gap and the measured gap diverge. {diff} {feelsDiff}. */
  aTempFeels: string;
  qWhen: string; aWhen: string;
}


/** A dictionary lookup for ONE language — `useLocale().t`, `useRouteDict()` or
 *  `(k) => tstr(lang, k)` on the server. The strings themselves live in i18n-extra so the
 *  34-language table never reaches the client bundle; see COMPARE_FAQ_EXTRA there. */
export type Dict = (key: string) => string;

/**
 * The compare-detail FAQ strings, read out of the caller's dictionary.
 */
export function compareFaq(t: Dict): CompareFaqStrings {
  return {
    qBetter: t("cfaq.qBetter"),
    aBetterWin: t("cfaq.aBetterWin"),
    aBetterTie: t("cfaq.aBetterTie"),
    qTemp: t("cfaq.qTemp"),
    aTempDiff: t("cfaq.aTempDiff"),
    aTempSame: t("cfaq.aTempSame"),
    qHow: t("cfaq.qHow"),
    aHow: t("cfaq.aHow"),
    aHowGap: t("cfaq.aHowGap"),
    aHowClock: t("cfaq.aHowClock"),
    aBetterCond: t("cfaq.aBetterCond"),
    aTempFeels: t("cfaq.aTempFeels"),
    qWhen: t("cfaq.qWhen"),
    aWhen: t("cfaq.aWhen"),
  };
}


/**
 * The "is the weather better in A or B" answer.
 *
 * It knew exactly TWO states — a winner and a tie — so 82 % of the 123 pages sampled on
 * 26.08.2026 carried one template with two names and two numbers in it. The closing sentence now
 * names what the sky is actually doing on both sides. That is the thing a comfort score is
 * mostly made of, it is on the page already (the condition row of the table) but never in prose,
 * and with ~30 weather kinds per side it is the most varied fact the live data carries.
 */
export function compareBetterAnswer(
  tr: Dict,
  a: { label: string; score: string; condition: string },
  b: { label: string; score: string; condition: string },
  /** null = the two are too close to call. */
  winnerIsA: boolean | null,
): string {
  const t = compareFaq(tr);
  const fill = (s: string, p: Record<string, string>) => s.replace(/\{(\w+)\}/g, (_, k) => p[k] ?? "");
  const head =
    winnerIsA === null
      ? fill(t.aBetterTie, { a: a.label, b: b.label, sa: a.score, sb: b.score })
      : fill(t.aBetterWin, {
          w: winnerIsA ? a.label : b.label,
          l: winnerIsA ? b.label : a.label,
          sw: winnerIsA ? a.score : b.score,
          sl: winnerIsA ? b.score : a.score,
        });
  if (!a.condition || !b.condition) return head;
  return `${head} ${fill(t.aBetterCond, { a: a.label, b: b.label, condA: a.condition, condB: b.condition })}`;
}

/**
 * The "what is the temperature in A compared with B" answer.
 *
 * 98 % of the sampled pages carried one template. The measured gap and the FELT gap are not the
 * same number, and where they pull apart the reason is wind or humidity rather than temperature —
 * a fact the page had the data for and never said. The extra sentence appears only when the two
 * gaps differ by more than `FEELS_DIVERGENCE_C`.
 */
const FEELS_DIVERGENCE_C = 3;

export function compareTempAnswer(
  tr: Dict,
  a: { label: string; temp: number; apparent: number },
  b: { label: string; temp: number; apparent: number },
  fmt: (v: number) => string,
): string {
  const t = compareFaq(tr);
  const fill = (s: string, p: Record<string, string>) => s.replace(/\{(\w+)\}/g, (_, k) => p[k] ?? "");
  const gap = Math.abs(a.temp - b.temp);
  const feelsGap = Math.abs(a.apparent - b.apparent);
  const head = fill(gap < 0.5 ? t.aTempSame : t.aTempDiff, {
    a: a.label, b: b.label, ta: fmt(a.temp), tb: fmt(b.temp),
    fa: fmt(a.apparent), fb: fmt(b.apparent), diff: fmt(gap),
  });
  if (Math.abs(feelsGap - gap) < FEELS_DIVERGENCE_C) return head;
  return `${head} ${fill(t.aTempFeels, { diff: fmt(gap), feelsDiff: fmt(feelsGap) })}`;
}

/** One side, reduced to what the "how is this calculated" answer reads. Metric units. */
export interface CompareHowSide {
  label: string;
  temp: number;
  /** Rain probability, %. */
  precip: number;
  /** Wind speed, km/h. */
  wind: number;
  /** Relative humidity, %. */
  humidity: number;
  uv: number;
}

/** The five row labels, already localized by the caller (they live in the app i18n table). */
export interface CompareMetricLabels {
  temp: string;
  rain: string;
  wind: string;
  humidity: string;
  uv: string;
}

/**
 * The span over which a gap in each measure counts as "wide". Without them the widest gap would
 * always be humidity or rain probability, which run 0–100 while the UV index runs 0–11.
 */
const GAP_SPAN = { temp: 15, rain: 60, wind: 20, humidity: 40, uv: 5 } as const;

/**
 * The "how is the comparison calculated" answer.
 *
 * THE METHOD IS THE SAME FOR EVERY PAIR, and pretending otherwise would be padding — so the
 * first part of this answer is deliberately the same everywhere. What is NOT the same is which
 * measure the two places actually differ on, and whether "the same moment" means the same time of
 * day in both. Measured live on 26.08.2026, this answer was 62 words carrying not one
 * placeholder — byte-identical on all 123 sampled pages and, with the language twins, on roughly
 * a million. It now ends with the two facts that belong in a methodology answer and are true only
 * of this pair.
 */
export function compareHowAnswer(
  tr: Dict,
  a: CompareHowSide,
  b: CompareHowSide,
  labels: CompareMetricLabels,
  fmt: {
    temp: (v: number) => string;
    pct: (v: number) => string;
    wind: (v: number) => string;
    num: (v: number) => string;
  },
  /** Hours apart and which side leads, or null when they share a clock. */
  clock: { ahead: string; behind: string; hours: string } | null,
): string {
  const t = compareFaq(tr);
  const fill = (s: string, p: Record<string, string>) => s.replace(/\{(\w+)\}/g, (_, k) => p[k] ?? "");
  const candidates = [
    { key: "temp", label: labels.temp, av: a.temp, bv: b.temp, span: GAP_SPAN.temp, f: fmt.temp },
    { key: "rain", label: labels.rain, av: a.precip, bv: b.precip, span: GAP_SPAN.rain, f: fmt.pct },
    { key: "wind", label: labels.wind, av: a.wind, bv: b.wind, span: GAP_SPAN.wind, f: fmt.wind },
    { key: "humidity", label: labels.humidity, av: a.humidity, bv: b.humidity, span: GAP_SPAN.humidity, f: fmt.pct },
    { key: "uv", label: labels.uv, av: a.uv, bv: b.uv, span: GAP_SPAN.uv, f: fmt.num },
  ].filter((c) => Number.isFinite(c.av) && Number.isFinite(c.bv));

  const out = [t.aHow];
  if (candidates.length > 0) {
    const widest = candidates.reduce((x, y) =>
      Math.abs(y.av - y.bv) / y.span > Math.abs(x.av - x.bv) / x.span ? y : x,
    );
    // A gap under a twentieth of its span is not "the widest gap", it is two equal readings.
    if (Math.abs(widest.av - widest.bv) / widest.span >= 0.05) {
      out.push(fill(t.aHowGap, {
        metric: widest.label, a: a.label, b: b.label, va: widest.f(widest.av), vb: widest.f(widest.bv),
      }));
    }
  }
  if (clock) out.push(fill(t.aHowClock, clock));
  return out.join(" ");
}
