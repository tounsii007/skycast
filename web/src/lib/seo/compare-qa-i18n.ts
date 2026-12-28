// Local i18n table for the compare-page "key questions" enrichment block — ONE page answers many
// related search intents (wärmer? weniger Regen? windstiller? niedrigerer UV? feuchter?) with
// data-backed one-liners + an overall recommendation, instead of a thin page per question.
// Same local-table pattern as compare-suggest-i18n / CompareView.SUGGEST_LABELS (no app-i18n
// coverage-gate key). Interpolation placeholders: {w}/{l} winner/loser, {vw}/{vl} winner/loser
// value, {nw}/{nl} and {na}/{nb} how many of the five measures each side takes. Missing
// languages fall back to English.
//
// THE FIFTH QUESTION USED TO BE THE SCORE AGAIN. It asked "which has the nicer climate overall?"
// and answered it from the same 0–100 comfort score the verdict under the H1 had already given,
// that the first FAQ answer gave a third time, and that the recommendation below gave a fourth.
// Measured live on 26.08.2026, 98 of 123 sampled pages stated the winner and the same pair of
// scores in FOUR separate prose blocks, and the question itself duplicated FAQ 1's intent. It now
// asks about HUMIDITY — a measure the table shows but the prose never mentioned — and the
// recommendation says how the five measures SPLIT, which is a fact neither of the other blocks
// carries.
import { fmtNum, fmtPercent, fmtSpeed, fmtTemp } from "@/lib/units";

export interface CompareQAStrings {
  heading: string;
  qWarm: string; aWarm: string;
  qDry: string; aDry: string;
  qWind: string; aWind: string;
  qUv: string; aUv: string;
  qHumid: string; aHumid: string;
  aTie: string;
  recommend: string; recommendTie: string;
}


import type { Dict } from "./compare-faq-i18n";

/**
 * The key-question strings, read out of the caller's dictionary.
 */
export function compareQA(t: Dict): CompareQAStrings {
  return {
    heading: t("cqa.heading"),
    qWarm: t("cqa.qWarm"),
    aWarm: t("cqa.aWarm"),
    qDry: t("cqa.qDry"),
    aDry: t("cqa.aDry"),
    qWind: t("cqa.qWind"),
    aWind: t("cqa.aWind"),
    qUv: t("cqa.qUv"),
    aUv: t("cqa.aUv"),
    qHumid: t("cqa.qHumid"),
    aHumid: t("cqa.aHumid"),
    aTie: t("cqa.aTie"),
    recommend: t("cqa.recommend"),
    recommendTie: t("cqa.recommendTie"),
  };
}


/** One side of the comparison, reduced to what the key-questions block actually reads. */
export interface CompareQaSide {
  /** Display name, already localized by the caller (it may prefer a holiday label). */
  label: string;
  temp: number;
  /** Rain probability, %. */
  precip: number;
  /** Wind speed, km/h (metric); formatted per `units`. */
  wind: number;
  uv: number;
  /** Relative humidity, %. */
  humidity: number;
  /** Overall comfort score, 0–100. Read by the caller's verdict, not by these five answers. */
  score: number;
}

/** Eine Frage, ihre Antwort — und WER sie gewinnt.
 *
 *  Der Sieger je Frage fiel bis dahin unter den Tisch: `compareQaItems` baute den Satz, in dem
 *  er steht, und gab nur die Summe (`aWins`/`bWins`) heraus. Die Liste der fünf Fragen stand
 *  deshalb zugeklappt auf der Seite, ohne eine einzige Auskunft — fünf Fragen, fünf Klicks.
 *  `winner` ist genau die Entscheidung, die der Satz trifft, nur abgreifbar. */
export interface CompareQaItem {
  q: string;
  a: string;
  /** "a" / "b" — oder "none", wo der Abstand unter der Auflösung der Vorhersage liegt. */
  winner: "a" | "b" | "none";
}

/** The five answers plus how the five measures split — the recommendation line reads the split. */
export interface CompareQaResult {
  items: CompareQaItem[];
  /** Measures side A takes outright (a tie counts for neither), 0–5. */
  aWins: number;
  bWins: number;
}

/**
 * The five key-question answers, built once and used twice: CompareView renders them and
 * CompareDetailView mirrors them into the page's FAQPage node.
 *
 * They used to be built only in the view, with a comment in the route asking the next author to
 * keep a hand-written copy "one-to-one" in step with it. That is a promise a comment cannot keep,
 * and it was already broken: the route's FAQPage listed four questions while the page showed nine.
 * One builder means the structured data cannot drift from the rendered text — and the tie
 * thresholds below, which decide WHICH answer a question gets, exist in exactly one place.
 */
export function compareQaItems(
  tr: Dict,
  tag: string,
  units: "metric" | "imperial",
  a: CompareQaSide,
  b: CompareQaSide,
): CompareQaResult {
  const t = compareQA(tr);
  const fill = (s: string, p: Record<string, string>) => s.replace(/\{(\w+)\}/g, (_, k) => p[k] ?? "");
  const names = { a: a.label, b: b.label };
  const round = (n: number) => Math.round(n);
  const speed = `${units === "imperial" ? "mph" : "km/h"}`;
  let aWins = 0;
  let bWins = 0;

  /** A metric is a tie when the gap is smaller than the forecast's own resolution. */
  const one = (
    q: string,
    answer: string,
    av: number,
    bv: number,
    eps: number,
    higherWins: boolean,
    fmt: (n: number) => string,
  ) => {
    const tie = Math.abs(av - bv) < eps;
    const winIsA = higherWins ? av >= bv : av <= bv;
    if (!tie) {
      if (winIsA) aWins++;
      else bWins++;
    }
    const [vw, vl] = higherWins ? [Math.max(av, bv), Math.min(av, bv)] : [Math.min(av, bv), Math.max(av, bv)];
    return {
      q: fill(q, names),
      a: tie ? fill(t.aTie, names) : fill(answer, { w: winIsA ? a.label : b.label, vw: fmt(vw), vl: fmt(vl) }),
      winner: (tie ? "none" : winIsA ? "a" : "b") as "a" | "b" | "none",
    };
  };

  const items = [
    one(t.qWarm, t.aWarm, a.temp, b.temp, 0.5, true, (n) => fmtTemp(n, units, true, tag)),
    // The percent sign follows the reader's language, not the code's convenience: 28 of the 34
    // set a no-break space, six set none. Gluing "%" on in code shipped "92% statt 100%" into
    // German prose whose own house rule says "92 %". See units.fmtPercent.
    one(t.qDry, t.aDry, a.precip, b.precip, 1, false, (n) => fmtPercent(round(n), tag)),
    one(t.qWind, t.aWind, a.wind, b.wind, 1, false, (n) => `${fmtSpeed(n, units, tag)} ${speed}`),
    one(t.qUv, t.aUv, a.uv, b.uv, 0.5, false, (n) => fmtNum(round(n), tag)),
    // Humidity replaced a fifth question that re-stated the comfort score — see the file header.
    one(t.qHumid, t.aHumid, a.humidity, b.humidity, 3, false, (n) => fmtPercent(round(n), tag)),
  ];
  return { items, aWins, bWins };
}
