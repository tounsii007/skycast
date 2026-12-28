// seoDict entries for the machine-first SEO languages (ja, zh, ko, vi). The
// non-computational templates come from the agent-translated `seoSimple` maps
// (locales/<lang>.ts); the three computational builders (summary / faqTempA /
// faqRainA) — which assemble conditional clauses — are authored here per language
// so word order and the optional clauses read natively. Refine via native review.
import type { SeoDict, SummaryParts } from "./i18n-seo";
import { seoSimple as ja } from "./locales/ja";
import { seoSimple as zh } from "./locales/zh";
import { seoSimple as ko } from "./locales/ko";
import { seoSimple as vi } from "./locales/vi";

const r = (n: number) => Math.round(n);
const sub = (t: string, v: Record<string, string | number>) =>
  t.replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? ""));

interface Fns {
  summary: (p: SummaryParts) => string;
  faqTempA: (c: string, t: number, cond: string, f: number | null) => string;
  faqRainA: (c: string, p: number) => string;
}

/** Assemble a full SeoDict from a flat translated template map + the three
 *  computational builders. Mirrors the shape of the hand-written `en` dict. */
function build(M: Record<string, string>, fns: Fns): SeoDict {
  return {
    home: M.home, freshness: M.freshness, feelsLike: M.feelsLike, airPollen: M.airPollen,
    forecast16: M.forecast16, nearbyCities: M.nearbyCities, nearbyAirports: M.nearbyAirports,
    sameNameElsewhere: M.sameNameElsewhere,
    airQuality: M.airQuality,
    pollenForecast: M.pollenForecast, details: M.details, usAqi: M.usAqi, breadcrumb: M.breadcrumb,
    forecastRanges: M.forecastRanges, currentConditions: M.currentConditions, hourlyForecast: M.hourlyForecast,
    facts: {
      temperature: M["facts.temperature"], feelsLike: M["facts.feelsLike"], humidity: M["facts.humidity"],
      pressure: M["facts.pressure"], wind: M["facts.wind"], cloud: M["facts.cloud"], uv: M["facts.uv"], visibility: M["facts.visibility"],
    },
    next24h: (c) => sub(M.next24h, { c }),
    peakRain: (p) => sub(M.peakRain, { p }),
    hourlyAria: (c) => sub(M.hourlyAria, { c }),
    moreFor: (c) => sub(M.moreFor, { c }),
    bestWeatherIn: (c) => sub(M.bestWeatherIn, { c }),
    h1: (c, co) => sub(M.h1, { c, co }),
    metaTitle: (c) => sub(M.metaTitle, { c }),
    metaDesc: (c, co) => sub(M.metaDesc, { c, co }),
    faqWeatherToday: (c) => sub(M.faqWeatherToday, { c }),
    faqTempNow: (c) => sub(M.faqTempNow, { c }),
    faqRain: (c) => sub(M.faqRain, { c }),
    faqTodayA: (c, cond, tmin, tmax, p) => sub(M.faqTodayA, { c, cond, tmin, tmax, p }),
    faqTomorrowQ: (c) => sub(M.faqTomorrowQ, { c }),
    faqTomorrowA: (c, cond, tmin, tmax, p) => sub(M.faqTomorrowA, { c, cond, tmin, tmax, p }),
    faqSourceQ: (c) => sub(M.faqSourceQ, { c }),
    faqSourceA: (c) => sub(M.faqSourceA, { c }),
    ...fns,
  };
}

const JA: Fns = {
  summary: (p) =>
    `${p.city}（${p.country}）の現在の天気：${r(p.temp)} °C、${p.cond}` +
    (p.feels != null ? `（体感${r(p.feels)} °C）` : "") +
    `。湿度${r(p.humidity)}%、風 ${r(p.wind)} km/h ${p.compass}。` +
    (p.tMin != null && p.tMax != null
      ? `本日の気温は${r(p.tMin)}〜${r(p.tMax)} °C` + (p.precipProb != null && p.precipProb >= 0 && p.precipProb <= 100 ? `、降水確率${r(p.precipProb)}%。` : "です。")
      : ""),
  faqTempA: (c, t, cond, f) => `${c}の現在の気温は${t} °C、${cond}です${f != null ? `（体感${f} °C）` : ""}。`,
  faqRainA: (c, p) => (p >= 30 ? `${c}では本日、降水確率${p}%です。傘を用意しておくと安心です。` : `${c}では本日、雨の可能性は低く、降水確率はわずか${p}%です。`),
};

const ZH: Fns = {
  summary: (p) =>
    `${p.country}${p.city}当前天气：${r(p.temp)} °C，${p.cond}` +
    (p.feels != null ? `，体感${r(p.feels)} °C` : "") +
    `。湿度${r(p.humidity)}%，风速${r(p.wind)} km/h ${p.compass}。` +
    (p.tMin != null && p.tMax != null
      ? `今日气温${r(p.tMin)}–${r(p.tMax)} °C` + (p.precipProb != null && p.precipProb >= 0 && p.precipProb <= 100 ? `，降水概率${r(p.precipProb)}%。` : "。")
      : ""),
  faqTempA: (c, t, cond, f) => `${c}当前气温${t} °C，${cond}${f != null ? `，体感${f} °C` : ""}。`,
  faqRainA: (c, p) => (p >= 30 ? `${c}今日有${p}%的降雨概率，建议随身带伞。` : `${c}今日降雨可能性较低，降水概率仅为${p}%，预计天气干燥。`),
};

const KO: Fns = {
  summary: (p) =>
    `${p.country} ${p.city}의 현재 날씨: ${r(p.temp)} °C, ${p.cond}` +
    (p.feels != null ? `, 체감 ${r(p.feels)} °C` : "") +
    `. 습도 ${r(p.humidity)}%, 바람 ${r(p.wind)} km/h ${p.compass}.` +
    (p.tMin != null && p.tMax != null
      ? ` 오늘 기온은 ${r(p.tMin)}~${r(p.tMax)} °C` + (p.precipProb != null && p.precipProb >= 0 && p.precipProb <= 100 ? `, 강수 확률 ${r(p.precipProb)}%입니다.` : "입니다.")
      : ""),
  faqTempA: (c, t, cond, f) => `${c}의 현재 기온은 ${t} °C, ${cond}입니다${f != null ? ` (체감 ${f} °C)` : ""}.`,
  faqRainA: (c, p) => (p >= 30 ? `${c}에는 오늘 비가 올 확률이 ${p}%이므로 우산을 챙기는 것이 좋습니다.` : `${c}에는 오늘 비가 올 가능성이 낮으며, 강수 확률은 ${p}%에 불과합니다.`),
};

const VI: Fns = {
  summary: (p) =>
    `Thời tiết hiện tại ở ${p.city}, ${p.country}: ${r(p.temp)} °C, ${p.cond}` +
    (p.feels != null ? `, cảm giác như ${r(p.feels)} °C` : "") +
    `. Độ ẩm ${r(p.humidity)}%, gió ${r(p.wind)} km/h ${p.compass}.` +
    (p.tMin != null && p.tMax != null
      ? ` Hôm nay nhiệt độ dao động ${r(p.tMin)}–${r(p.tMax)} °C` + (p.precipProb != null && p.precipProb >= 0 && p.precipProb <= 100 ? ` với ${r(p.precipProb)}% khả năng có mưa.` : ".")
      : ""),
  faqTempA: (c, t, cond, f) => `Hiện tại ${c} đang ${t} °C — ${cond}${f != null ? `, cảm giác như ${f} °C` : ""}.`,
  faqRainA: (c, p) => (p >= 30 ? `Hôm nay ${c} có ${p}% khả năng mưa, nên mang theo ô để chắc chắn.` : `Hôm nay ${c} ít khả năng mưa — xác suất mưa chỉ ${p}%, nên trời sẽ khô ráo.`),
};

export const EXTRA_SEO_DICTS: Record<"ja" | "zh" | "ko" | "vi", SeoDict> = {
  ja: build(ja, JA),
  zh: build(zh, ZH),
  ko: build(ko, KO),
  vi: build(vi, VI),
};
