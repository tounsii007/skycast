// Pure (Next-free) text-building core for the climate-change pages: given a projection +
// a dictionary, produce the localised H1, lead, FAQ and dataset-variable strings. Kept
// free of JSX / Next imports so it is directly unit-testable — the token-coverage test
// asserts NO {placeholder} ever survives into the rendered prose, for every language.
import type { City } from "@/lib/world-cities";
import type { ClimateProjection } from "@/lib/climate-change-projection";
import { warmingCategory, heatClassKey, type SubSeg } from "@/lib/seo/climate-change";
import { fmt, type ClimateChangeDict } from "@/lib/seo/climate-change-i18n";
import { dsVars } from "@/lib/seo/dataset-variables";
import { listJoin, numRange } from "@/lib/i18n-punctuation";

/** Signed number with the app's typographic minus (language-independent latn digits). */
export const signed = (v: number, digits = 1): string => `${v > 0 ? "+" : v < 0 ? "−" : ""}${Math.abs(v).toFixed(digits)}`;
export const round = (v: number): string => Math.round(v).toString();
export const oneDp = (v: number): string => v.toFixed(1);
export const pctStr = (v: number): string => `${signed(v, 0)} %`;

/** Localised meteorological-season month ranges (Intl month names; Gregorian/latn). */
export function monthRange(lang: string): Record<"DJF" | "MAM" | "JJA" | "SON", string> {
  const mon = (m0: number) => new Date(Date.UTC(2001, m0, 1)).toLocaleDateString(lang, { month: "short", timeZone: "UTC" });
  const r = (a: number, b: number) => numRange(mon(a), mon(b), lang);
  return { DJF: r(11, 1), MAM: r(2, 4), JJA: r(5, 7), SON: r(8, 10) };
}

export interface Content {
  h1: string;
  lead: string;
  /** The per-city CONTEXT paragraph shown under the lead. Two variants exist per sub-page and
   *  language; which one a city gets is seeded from its name, so two neighbouring cities on the
   *  same page type rarely read alike. Every variant states facts the lead does not repeat. */
  context: string;
  faqs: Array<{ q: string; a: string }>;
  variables: string[];
}

/** Build the localised SEO text (H1, lead, FAQ, dataset variables) for a sub-page. Shared by
 *  metadata (lead → meta description), the JSON-LD and the rendered body, so all three agree. */
/** Stable string hash — the same one the city-intro builders use, so variant selection is
 *  deterministic per city (a page must not change wording between renders). */
function hash(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

/** Pick one of the context variants for this city + sub-page. Four per section: with two,
 *  half of all sibling pairs collided on the same wording (measured live). */
const pickContext = (variants: readonly string[], city: City, seg: SubSeg): string =>
  variants[hash(`${city.name}|${city.countryCode}|${seg}`) % variants.length];

export function buildContent(seg: SubSeg, city: City, country: string, proj: ClimateProjection, d: ClimateChangeDict, lang: string): Content {
  const models = proj.models.length;
  const sl = monthRange(lang);
  switch (seg) {
    case "future": {
      const cat = d.warming[warmingCategory(proj.meanTemp.delta).key];
      const warmestSeason = [...proj.seasons].sort((a, b) => b.tempDelta - a.tempDelta)[0];
      const v = {
        city: city.name, country, models, category: cat,
        delta: signed(proj.meanTemp.delta), low: signed(proj.meanTemp.deltaLow), high: signed(proj.meanTemp.deltaHigh),
        hotDays: signed(proj.hotDays.delta, 0), hotDelta: signed(proj.hotDays.delta, 0), hotBase: round(proj.hotDays.baseline), hotFut: round(proj.hotDays.future),
        tropDelta: signed(proj.tropicalNights.delta, 0),
        precipPct: pctStr(proj.annualPrecip.pctChange ?? 0), precipBase: round(proj.annualPrecip.baseline), precipFut: round(proj.annualPrecip.future),
        // Context-only values — deliberately NOT in the lead, so the paragraph adds information
        // instead of restating it.
        season: sl[warmestSeason.season], seasonDelta: signed(warmestSeason.tempDelta),
        frostDelta: signed(proj.frostDays.delta, 0),
        cddPct: pctStr(proj.cdd.pctChange ?? 0), hddPct: pctStr(proj.hdd.pctChange ?? 0),
      };
      return {
        h1: fmt(d.future.h1, v, lang), lead: fmt(d.future.lead, v, lang), context: fmt(pickContext(d.future.context, city, seg), v, lang),
        faqs: d.future.faq.map((f) => ({ q: fmt(f.q, v, lang), a: fmt(f.a, v, lang) })),
        variables: dsVars(lang, ["Annual mean temperature change (°C)", "Hot days (≥30 °C)", "Tropical nights (≥20 °C)", "Annual precipitation change (%)"]),
      };
    }
    case "temperature-change": {
      const cat = d.warming[warmingCategory(proj.meanTemp.delta).key];
      const warmest = [...proj.seasons].sort((a, b) => b.tempDelta - a.tempDelta)[0];
      const seasonLabel = sl[warmest.season];
      const v = {
        city: city.name, country, models, category: cat, season: seasonLabel, seasonLong: seasonLabel,
        delta: signed(proj.meanTemp.delta), low: signed(proj.meanTemp.deltaLow), high: signed(proj.meanTemp.deltaHigh),
        seasonDelta: signed(warmest.tempDelta), seasonBase: oneDp(warmest.tempBaseline), seasonFut: oneDp(warmest.tempFuture),
        hotDelta: signed(proj.hotDays.delta, 0), frostDelta: signed(proj.frostDays.delta, 0),
        // Context-only: the absolute means and the ice-day count, which the lead never states.
        baseAbs: oneDp(proj.meanTemp.baseline), futAbs: oneDp(proj.meanTemp.future), iceDelta: signed(proj.iceDays.delta, 0),
      };
      return {
        h1: fmt(d.temperature.h1, v, lang), lead: fmt(d.temperature.lead, v, lang), context: fmt(pickContext(d.temperature.context, city, seg), v, lang),
        faqs: d.temperature.faq.map((f) => ({ q: fmt(f.q, v, lang), a: fmt(f.a, v, lang) })),
        variables: dsVars(lang, ["Annual mean temperature change (°C)", "Seasonal temperature change (°C)"]),
      };
    }
    case "heat-risk": {
      const hk = heatClassKey(proj.hotDays.future, proj.tropicalNights.future);
      const noteKey = `${hk}Note` as "lowNote" | "moderateNote" | "highNote" | "veryHighNote";
      const v = {
        city: city.name, country, models, heatClass: d.heat[hk], note: d.heat[noteKey],
        hotFut: round(proj.hotDays.future), hotBase: round(proj.hotDays.baseline), hotDelta: signed(proj.hotDays.delta, 0),
        low: signed(proj.hotDays.deltaLow, 0), high: signed(proj.hotDays.deltaHigh, 0),
        tropFut: round(proj.tropicalNights.future), tropBase: round(proj.tropicalNights.baseline), tropDelta: signed(proj.tropicalNights.delta, 0),
        cddPct: pctStr(proj.cdd.pctChange ?? 0), hddPct: pctStr(proj.hdd.pctChange ?? 0),
        frostDelta: signed(proj.frostDays.delta, 0), iceDelta: signed(proj.iceDays.delta, 0),
      };
      return {
        h1: fmt(d.heatRisk.h1, v, lang), lead: fmt(d.heatRisk.lead, v, lang), context: fmt(pickContext(d.heatRisk.context, city, seg), v, lang),
        faqs: d.heatRisk.faq.map((f) => ({ q: fmt(f.q, v, lang), a: fmt(f.a, v, lang) })),
        variables: dsVars(lang, ["Hot days (≥30 °C)", "Tropical nights (≥20 °C)", "Cooling degree-days change (%)"]),
      };
    }
    case "rainfall-change": {
      const annPct = proj.annualPrecip.pctChange ?? 0;
      const direction = annPct > 3 ? d.rainfall.wetter : annPct < -3 ? d.rainfall.drier : d.rainfall.aboutSame;
      // The space INSIDE an item stays — it separates a Japanese month span from a Latin
      // number ("12月–2月 +8 %"), which is where Japanese typography wants one. Only the join
      // between items is a sentence mark, and there Japanese takes 、.
      const seasonList = listJoin(proj.seasons.map((s) => `${sl[s.season]} ${pctStr(s.precipPct ?? 0)}`), lang);
      const v = {
        city: city.name, country, models, direction, seasonList,
        annPct: pctStr(annPct), base: round(proj.annualPrecip.baseline), fut: round(proj.annualPrecip.future),
        low: signed(proj.annualPrecip.deltaLow, 0), high: signed(proj.annualPrecip.deltaHigh, 0),
        heavyDelta: signed(proj.heavyRainDays.delta, 0), rxDelta: signed(proj.maxDailyPrecip.delta),
      };
      return {
        h1: fmt(d.rainfall.h1, v, lang), lead: fmt(d.rainfall.lead, v, lang), context: fmt(pickContext(d.rainfall.context, city, seg), v, lang),
        faqs: d.rainfall.faq.map((f) => ({ q: fmt(f.q, v, lang), a: fmt(f.a, v, lang) })),
        variables: dsVars(lang, ["Annual precipitation change (%)", "Seasonal precipitation change (%)", "Heavy-rain days (≥20mm)", "Wettest-day precipitation (mm)"]),
      };
    }
  }
}
