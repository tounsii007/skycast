// EVERGREEN climate paragraph for /weather-compare/<a>-vs-<b> — the pair's own climate normals,
// not another template with two names in it.
//
// WHY A FACT ENGINE AND NOT MORE TEMPLATES. The compare pool is 30,000 canonical URLs, ~1.02 M
// pages with the language twins. Measured live on 26.08.2026 over 123 sampled pages: 43 distinct
// prose templates for 123 pages, the largest group 23 pages sharing one 439-word template word
// for word once the two city names and the numbers were masked; the median page carried ZERO
// words that no other compare page had. Adding a sixth or a tenth variant to a rotation does not
// fix that — at 30,000 URLs any fixed pool of sentences repeats, and the repetition is visible
// precisely where the pages are most alike.
//
// What does not repeat is the DATA. Both places' monthly climate normals are already fetched for
// the month-by-month table (CompareDetailView), twelve temperature means and twelve precipitation
// totals each. From those, facts can be DERIVED — and which fact is the striking one differs from
// pair to pair. Berlin vs Palma is a story about a temperature gap; Berlin vs Vancouver, which
// sit at nearly the same annual mean, is a story about continentality; Palma vs Tenerife is a
// story about where the rain falls in the year. So the variation comes from WHICH facts get
// selected, not from which of N phrasings gets drawn — and that scales, because the number of
// (fact, fact) combinations times their numbers is far larger than any table of sentences.
//
// Three rules keep it honest:
//   * A fact is emitted only when the data supports it (enough months, a real gap).
//   * At most one fact per FAMILY, so the paragraph cannot say the same thing twice in two ways.
//   * Selection is by salience — how far this pair sits from "the two are much alike" — with the
//     pair hash breaking ties, so the same pair reads the same on every crawl.
//
// Units are metric, like the FAQPage node the route emits: this is server-rendered evergreen
// prose, stated in one canonical unit rather than in the reader's preference.
import { BCP47, type PageLang } from "./i18n-seo";
import { latinNumber } from "./latin-number";
import { fmtPercent, precipUnit } from "@/lib/units";
import { monthName } from "./month-name";
import { stableHash } from "./stable-hash";
import { CLIMATE_FACT_DATA } from "./compare-climate-facts-locales";
import { frInterpolate } from "./fr-liaison";

/** One place's monthly normals, January first. `null` where a month has no data. */
export interface ClimateSeries {
  name: string;
  lat: number;
  /** Monthly mean temperature, °C. */
  temp: Array<number | null>;
  /** Monthly precipitation total, mm. */
  precip: Array<number | null>;
}

/** The sentence kinds. Each has one template per language (two where grammar forces a variant). */
export type FactKind =
  | "annualGap"
  | "warmMonths"
  | "warmMonthsNone"
  | "continentality"
  | "crossover"
  | "widestMonth"
  | "precipTotal"
  | "summerDry"
  | "wettestMonth";

/** Two facts from the same family would restate each other; the picker takes at most one of each. */
const FAMILY: Record<FactKind, "level" | "season" | "water"> = {
  annualGap: "level",
  warmMonths: "level",
  warmMonthsNone: "level",
  continentality: "season",
  crossover: "season",
  widestMonth: "season",
  precipTotal: "water",
  summerDry: "water",
  wettestMonth: "water",
};

export type ClimateFactDict = Partial<Record<FactKind, string>>;

interface Fact {
  kind: FactKind;
  /** 0–1: how far this pair is from "much alike" on this measure. */
  salience: number;
  vars: Record<string, string>;
}

/** At or above this monthly mean a month reads as summer-warm. */
const WARM_MONTH_C = 20;
/** Fewer real months than this on either side and the series is not worth quoting. */
const MIN_MONTHS = 10;

const isNum = (v: number | null | undefined): v is number => typeof v === "number" && Number.isFinite(v);
const count = (xs: Array<number | null>) => xs.filter(isNum).length;
const mean = (xs: Array<number | null>) => {
  const v = xs.filter(isNum);
  return v.length ? v.reduce((s, x) => s + x, 0) / v.length : null;
};
const sum = (xs: Array<number | null>) => xs.filter(isNum).reduce((s, x) => s + x, 0);

/** Indices of the three warmest months — the local summer, whichever hemisphere. */
function warmestThree(temp: Array<number | null>): number[] {
  return temp
    .map((t, i) => [isNum(t) ? t : -Infinity, i] as const)
    .sort((x, y) => y[0] - x[0])
    .slice(0, 3)
    .map(([, i]) => i);
}

/** How far above the median month a peak must sit before it counts as THE wettest month. */
const PEAK_OVER_MEDIAN = 1.35;

/**
 * The index of the standout maximum, or null when no month stands out. Returning a bare argmax
 * would name January for an even series — an artefact of the array order, not a fact about the
 * place.
 */
function peakMonth(xs: Array<number | null>): number | null {
  const vals = xs.filter(isNum);
  if (vals.length < MIN_MONTHS) return null;
  const sorted = [...vals].sort((x, y) => x - y);
  const median = sorted[Math.floor(sorted.length / 2)];
  if (!(median > 0)) return null;
  let best = -Infinity;
  let idx: number | null = null;
  xs.forEach((v, i) => {
    if (isNum(v) && v > best) {
      best = v;
      idx = i;
    }
  });
  return idx != null && best >= median * PEAK_OVER_MEDIAN ? idx : null;
}

/**
 * Every fact the pair's normals support, each with its salience. Exported for the tests and for
 * any caller that wants the facts rather than the prose.
 */
export function climateFacts(lang: PageLang, a: ClimateSeries, b: ClimateSeries): Fact[] {
  const tag = BCP47[lang] ?? "en";
  const n = (v: number, digits = 0) => latinNumber(tag, v, digits);
  // NO-BREAK space before the unit: the house rule wants "24 °C", never "24°C", and the number
  // must not be able to wrap away from its unit.
  const degC = (v: number) => `${n(Math.round(v))} °C`;
  /** A temperature DIFFERENCE. Rendered in °C because that is how a reader reads it. */
  const deltaC = (v: number) => `${n(Math.round(v))} °C`;
  // The precipitation label follows the language's own prose, not the SI symbol: ru/uk/bg
  // write мм. Hard-coding "mm" is the drift seo/typography.guard.test.ts calls UNITS.
  const unit = precipUnit("metric", lang);
  const mm = (v: number) => `${n(Math.round(v))} ${unit}`;
  const pct = (v: number) => fmtPercent(Math.round(v * 100), tag);
  const mon = (i: number) => monthName(tag, i);

  const out: Fact[] = [];
  const push = (kind: FactKind, salience: number, vars: Record<string, string>) => {
    if (salience > 0.02) out.push({ kind, salience, vars });
  };

  const tempOk = count(a.temp) >= MIN_MONTHS && count(b.temp) >= MIN_MONTHS;
  const precipOk = count(a.precip) >= MIN_MONTHS && count(b.precip) >= MIN_MONTHS;

  if (tempOk) {
    const ma = mean(a.temp)!;
    const mb = mean(b.temp)!;
    const gap = Math.abs(ma - mb);
    const [warm, cool, warmT, coolT] = ma >= mb ? [a, b, ma, mb] : [b, a, mb, ma];
    // A gap under half a degree is inside the noise of a 30-year normal — not worth a sentence.
    if (gap >= 0.5) {
      push("annualGap", Math.min(1, gap / 15), {
        warm: warm.name, cool: cool.name, warmT: degC(warmT), coolT: degC(coolT), gap: deltaC(gap),
      });
    }

    const warmA = a.temp.filter((t) => isNum(t) && t >= WARM_MONTH_C).length;
    const warmB = b.temp.filter((t) => isNum(t) && t >= WARM_MONTH_C).length;
    if (warmA !== warmB) {
      const [more, less, moreN, lessN] = warmA > warmB ? [a, b, warmA, warmB] : [b, a, warmB, warmA];
      const vars = { more: more.name, less: less.name, moreN: n(moreN), lessN: n(lessN), threshold: degC(WARM_MONTH_C) };
      // "…and the other has 0" reads like a bug rather than a fact, so zero gets its own sentence.
      push(lessN === 0 ? "warmMonthsNone" : "warmMonths", Math.min(1, Math.abs(warmA - warmB) / 6), vars);
    }

    const range = (t: Array<number | null>) => {
      const v = t.filter(isNum);
      return v.length ? Math.max(...v) - Math.min(...v) : null;
    };
    const ra = range(a.temp);
    const rb = range(b.temp);
    if (ra != null && rb != null && Math.abs(ra - rb) >= 2) {
      const [cont, mild, contR, mildR] = ra >= rb ? [a, b, ra, rb] : [b, a, rb, ra];
      push("continentality", Math.min(1, Math.abs(ra - rb) / 20), {
        cont: cont.name, mild: mild.name, contRange: deltaC(contR), mildRange: deltaC(mildR),
      });
    }

    // Month-by-month gaps: where the two are furthest apart, and whether the lead ever changes.
    const gaps: Array<{ i: number; d: number }> = [];
    let aLeads = 0;
    let bLeads = 0;
    for (let i = 0; i < 12; i++) {
      const ta = a.temp[i];
      const tb = b.temp[i];
      if (!isNum(ta) || !isNum(tb)) continue;
      gaps.push({ i, d: Math.abs(ta - tb) });
      if (ta - tb > 0.3) aLeads++;
      else if (tb - ta > 0.3) bLeads++;
    }
    if (gaps.length >= MIN_MONTHS) {
      const widest = gaps.reduce((x, y) => (y.d > x.d ? y : x));
      const narrowest = gaps.reduce((x, y) => (y.d < x.d ? y : x));
      const spread = widest.d - narrowest.d;
      if (spread >= 1.5) {
        push("widestMonth", Math.min(1, spread / 10), {
          month: mon(widest.i), gap: deltaC(widest.d), minMonth: mon(narrowest.i), minGap: deltaC(narrowest.d),
        });
      }
      // A lead that changes hands is the rarest thing these two series can do, and the one a
      // reader planning a trip most needs to know — so it outranks a plain gap when it happens.
      if (aLeads >= 2 && bLeads >= 2) {
        push("crossover", 0.95, { a: a.name, b: b.name, nA: n(aLeads), nB: n(bLeads) });
      }
    }
  }

  if (precipOk) {
    const pa = sum(a.precip);
    const pb = sum(b.precip);
    if (pa > 0 && pb > 0) {
      const ratio = Math.max(pa, pb) / Math.min(pa, pb);
      if (ratio >= 1.25) {
        const [wet, dry, wetV, dryV] = pa >= pb ? [a, b, pa, pb] : [b, a, pb, pa];
        push("precipTotal", Math.min(1, (ratio - 1) / 2.5), {
          wet: wet.name, dry: dry.name, wetMm: mm(wetV), dryMm: mm(dryV),
        });
      }

      // Where the rain sits in the year: the share falling in the three warmest months. A dry
      // summer is the Mediterranean signature and it is invisible in an annual total.
      const summerShare = (s: ClimateSeries) => {
        const idx = warmestThree(s.temp);
        const tot = sum(s.precip);
        if (!tot) return null;
        const inSummer = idx.reduce((acc, i) => acc + (isNum(s.precip[i]) ? (s.precip[i] as number) : 0), 0);
        return inSummer / tot;
      };
      const sa = count(a.temp) >= MIN_MONTHS ? summerShare(a) : null;
      const sb = count(b.temp) >= MIN_MONTHS ? summerShare(b) : null;
      if (sa != null && sb != null && Math.abs(sa - sb) >= 0.06) {
        const [dryS, wetS, dryV, wetV] = sa <= sb ? [a, b, sa, sb] : [b, a, sb, sa];
        push("summerDry", Math.min(1, Math.abs(sa - sb) / 0.25), {
          drySummer: dryS.name, wetSummer: wetS.name, dryShare: pct(dryV), wetShare: pct(wetV),
        });
      }

      // A wettest month is only a fact when one month actually stands out. On an even series
      // argMax returns January, and "wettest in January" would then be an artefact of the array
      // order rather than anything about the place.
      const wa = peakMonth(a.precip);
      const wb = peakMonth(b.precip);
      if (wa != null && wb != null && wa !== wb) {
        push("wettestMonth", 0.35, {
          a: a.name, b: b.name, aMonth: mon(wa), bMonth: mon(wb),
          aMm: mm(a.precip[wa] as number), bMm: mm(b.precip[wb] as number),
        });
      }
    }
  }

  return out;
}

const fill = (tpl: string, vars: Record<string, string>, lang?: string) =>
  // French contracts the word in front of the slot with the name that lands in it —
  // "au-dessus de {city}" has to come out "au-dessus d'Amsterdam". See fr-liaison.
  lang === "fr"
    ? frInterpolate(tpl, vars, false)
    : tpl.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? "");

/**
 * The climate paragraph: the `limit` most telling facts about THIS pair, one per family, or null
 * when the language has no copy yet or the normals are too sparse to say anything.
 */
export function compareClimateParagraph(
  lang: PageLang,
  a: ClimateSeries,
  b: ClimateSeries,
  // Three, one per family, measured against two over the 123 sampled pairs on 26.08.2026:
  // 122 distinct page templates instead of 115, largest identical group 2 instead of 3, and the
  // masked formulation similarity 0.677 instead of 0.693 — for sixteen more words.
  limit = 3,
): string | null {
  const dict = CLIMATE_FACT_DATA[lang];
  if (!dict) return null;
  const facts = climateFacts(lang, a, b).filter((f) => dict[f.kind]);
  if (facts.length === 0) return null;

  // Salience first; the pair hash breaks ties so two equally striking facts do not both fall to
  // whichever the loop happened to build first — and so the choice is stable across crawls.
  const seed = stableHash(a.name, b.name);
  const ranked = facts
    .map((f, i) => ({ f, jitter: ((seed >>> (i % 8)) & 0xff) / 4096 }))
    .sort((x, y) => y.f.salience + y.jitter - (x.f.salience + x.jitter));

  const picked: Fact[] = [];
  const families = new Set<string>();
  for (const { f } of ranked) {
    if (picked.length >= limit) break;
    if (families.has(FAMILY[f.kind])) continue;
    families.add(FAMILY[f.kind]);
    picked.push(f);
  }
  if (picked.length === 0) return null;
  // Japanese and Chinese end a sentence with 。 and take no space after it; a Latin space there
  // is a visible defect in CJK typesetting. Every other language separates with one space.
  const glue = lang === "ja" || lang === "zh" ? "" : " ";
  return picked.map((f) => fill(dict[f.kind]!, f.vars, lang)).join(glue);
}
