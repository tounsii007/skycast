import { describe, it, expect } from "vitest";
import { NEWS_FAQ_EN, NEWS_FAQ_LOCALES, NEWS_FAQ_METRICS, newsFaq, type NewsFaqEntry } from "./news-faq";
import { TRANSLATION_LANGS } from "./i18n-seo";
import { METRIC_CFG, type NewsMetric } from "./news-metrics";
import { BUNDESLAND_TOPICS, BUNDESLAND_METRIC } from "./bundesland-news";

// This copy makes factual claims about what each ranking measures and where it comes from, and it
// is the block a reader is most likely to trust literally. The fixtures below pin the claims that
// are cheapest to get wrong when the fetch changes underneath — a metric that stops reading CAMS
// but still says CAMS is worse than no FAQ at all.

const FIELDS = ["q1", "a1", "q2", "a2", "q3", "a3"] as const;

/** What each metric's answers MUST mention, drawn from the fetch in WeatherNewsView.metricRows(). */
const CLAIMS: Partial<Record<NewsMetric, RegExp[]>> = {
  dust: [/desert.dust/i, /not total PM10|rather than total PM10/i, /CAMS/],
  aqi: [/US AQI/, /CAMS/],
  pollen: [/CAMS/, /Europe/],
  mugginess: [/dew point/i, /not relative humidity|rather than relative humidity/i],
  rain: [/three hours/i, /15-minute|15 minute/i, /peak burst|not the total/i],
  snow: [/seven-day|seven day/i, /not how deep|rather than how deep/i],
  sea: [/coastal/i, /Inland cities carry no marine value|drop out/i],
  fire: [/0.100|composite/i, /days since/i],
  drought: [/one millimetre|1 mm/i, /days since/i],
  fog: [/metres/i, /lowest first/i],
  uv: [/daily maximum/i],
  warmNight: [/minimum/i, /20 °C/],
  windChill: [/apparent temperature/i, /wind/i],
  frost: [/minimum/i, /zero/i],
  sun: [/hours/i],
};

describe("per-metric news FAQ", () => {
  it("covers every metric the ranking pages can use", () => {
    const used = new Set<NewsMetric>(Object.keys(METRIC_CFG) as NewsMetric[]);
    expect(new Set(NEWS_FAQ_METRICS)).toEqual(used);
  });

  it("every whole-country topic resolves to a metric that has a FAQ", () => {
    const missing = BUNDESLAND_TOPICS.filter((t) => !NEWS_FAQ_EN[BUNDESLAND_METRIC[t.kind]]).map((t) => t.slug);
    expect(missing).toEqual([]);
  });

  it("fills all six fields for every metric", () => {
    const bad: string[] = [];
    for (const m of NEWS_FAQ_METRICS) {
      const e: NewsFaqEntry = NEWS_FAQ_EN[m];
      for (const f of FIELDS) {
        if (!e[f]?.trim()) bad.push(`${m}.${f} empty`);
        if (/[ \t]{2,}/.test(e[f] ?? "")) bad.push(`${m}.${f} doubled whitespace`);
      }
      for (const q of ["q1", "q2", "q3"] as const) {
        if (!e[q].includes("{topic}")) bad.push(`${m}.${q} does not name the topic`);
      }
      for (const a of ["a1", "a2", "a3"] as const) {
        if (e[a].includes("{topic}")) bad.push(`${m}.${a} interpolates {topic} — the answer should stand on its own`);
      }
    }
    expect(bad, bad.join("\n")).toEqual([]);
  });

  // The whole point of this file: the answers must not be the boilerplate they replaced.
  it("gives every metric its own answers — no two share one", () => {
    const seen = new Map<string, string>();
    const dupes: string[] = [];
    for (const m of NEWS_FAQ_METRICS) {
      for (const f of ["a1", "a2", "a3"] as const) {
        const text = NEWS_FAQ_EN[m][f];
        const prev = seen.get(text);
        if (prev) dupes.push(`${m}.${f} is identical to ${prev}`);
        else seen.set(text, `${m}.${f}`);
      }
    }
    expect(dupes, dupes.join("\n")).toEqual([]);
  });

  it("states the measurement claim each metric is defined by", () => {
    const bad: string[] = [];
    for (const [metric, patterns] of Object.entries(CLAIMS) as Array<[NewsMetric, RegExp[]]>) {
      const all = ["a1", "a2", "a3"].map((f) => NEWS_FAQ_EN[metric][f as "a1"]).join(" ");
      for (const re of patterns) {
        if (!re.test(all)) bad.push(`${metric}: no answer matches ${re}`);
      }
    }
    expect(bad, bad.join("\n")).toEqual([]);
  });

  // heat/cold, warmNight/frost and feels/windChill each read ONE forecast field and differ only in
  // framing and sort order. That is exactly where copy drifts into saying the same thing twice.
  it("distinguishes the metric pairs that share a forecast field", () => {
    const pairs: Array<[NewsMetric, NewsMetric]> = [["heat", "cold"], ["warmNight", "frost"], ["feels", "windChill"]];
    for (const [a, b] of pairs) {
      const ta = [NEWS_FAQ_EN[a].a1, NEWS_FAQ_EN[a].a2, NEWS_FAQ_EN[a].a3].join(" ");
      const tb = [NEWS_FAQ_EN[b].a1, NEWS_FAQ_EN[b].a2, NEWS_FAQ_EN[b].a3].join(" ");
      expect(ta, `${a} and ${b} answer identically`).not.toEqual(tb);
      // and each must say which direction it sorts, since that is the only visible difference
      expect(`${ta} ${tb}`).toMatch(/first/);
    }
  });
});

describe("newsFaq resolver", () => {
  const generic = (i: 1 | 2 | 3) => ({ q: `generic q${i} about TOPIC`, a: `generic a${i}` });

  it("interpolates the topic into English questions and leaves answers alone", () => {
    const out = newsFaq("dust", "en", { topic: "Iran" }, generic);
    expect(out).toHaveLength(3);
    expect(out[0].q).toContain("Iran");
    expect(out[0].q).not.toContain("{topic}");
    expect(out[0].a).toMatch(/desert.dust/i);
  });

  it("falls back to the generic set for the hub, which ranks nothing", () => {
    expect(newsFaq(null, "en", { topic: "Weather" }, generic).map((f) => f.a)).toEqual(["generic a1", "generic a2", "generic a3"]);
  });

  it("covers every language and every metric — the generic fallback is now unreachable", () => {
    // The fallback tests below skip themselves once coverage is complete, which is correct but
    // leaves nothing watching the gap they used to watch. This is that watch: if a language file
    // or a metric is ever dropped, the fallback silently starts serving the site-wide boilerplate
    // again on real pages, and only this assertion notices.
    const missing: string[] = [];
    for (const lang of TRANSLATION_LANGS) {
      const entries = NEWS_FAQ_LOCALES[lang];
      if (!entries) {
        missing.push(lang);
        continue;
      }
      for (const m of NEWS_FAQ_METRICS) if (!entries[m]) missing.push(`${lang}.${m}`);
    }
    expect(missing).toEqual([]);
  });

  it("falls back to the localized generic set for an untranslated language", () => {
    // A page must never show two localized questions and one English one. The language is picked
    // from the data rather than hard-coded, so this keeps testing the fallback as translations land
    // — and skips once every language is covered, which is the point at which it has nothing to say.
    const untranslated = TRANSLATION_LANGS.find((l) => !NEWS_FAQ_LOCALES[l]?.dust);
    if (!untranslated) return;
    expect(newsFaq("dust", untranslated, { topic: "Iran" }, generic).map((f) => f.a)).toEqual(["generic a1", "generic a2", "generic a3"]);
  });

  it("serves the translated set once a language has one", () => {
    const translated = TRANSLATION_LANGS.find((l) => NEWS_FAQ_LOCALES[l]?.dust);
    if (!translated) return;
    const out = newsFaq("dust", translated, { topic: "Iran" }, generic);
    expect(out[0].q).toContain("Iran");
    expect(out.map((f) => f.a)).not.toContain("generic a1");
    // and it must be the language's own text, not English falling through
    expect(out[0].a).not.toEqual(NEWS_FAQ_EN.dust.a1);
  });

  it("leaves an unknown placeholder untouched rather than emitting an empty gap", () => {
    const out = newsFaq("heat", "en", { topic: "Spain" }, generic);
    expect(out.every((f) => !/\{\w+\}/.test(f.q) && !/\{\w+\}/.test(f.a))).toBe(true);
  });
});
