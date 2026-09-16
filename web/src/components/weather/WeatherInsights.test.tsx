import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { WeatherInsights } from "./WeatherInsights";
import { insightCopy } from "@/lib/weather/insights/messages";
import { SEO_LANGS } from "@/lib/seo/i18n-seo";
import type { WeatherInsight } from "@/lib/weather/insights/types";

// Until 15.09.2026 the insight copy was native in en + de only and every other language fell back
// to English, which put an English block on the Arabic, French, Japanese … city pages, so the
// section was switched off there. Every page language now carries its own copy: the block is back
// on all of them — and stays off for anything that would still only get English.
const insight = {
  id: "feels",
  category: "temperature",
  priority: 1,
  confidence: "high",
  messageKey: "insight.feelsWarmer",
  values: { delta: 4, feels: 24, temp: 20 },
  sourceModels: [],
  sourceTimestamp: "2026-09-15T12:00",
  visible: true,
} as unknown as WeatherInsight;

const render = (lang: string) => renderToStaticMarkup(<WeatherInsights insights={[insight]} lang={lang} />);
// renderToStaticMarkup escapes text content; compare against the escaped form.
const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#x27;");

describe("WeatherInsights", () => {
  it("renders in English and German", () => {
    expect(render("de")).toContain("Was heute beim Wetter auffällt");
    expect(render("en")).toContain("What stands out in today");
  });

  it("renders in every page language, in that language's own words", () => {
    const english = insightCopy("en", "insight.section", {})!.title;
    for (const lang of SEO_LANGS) {
      const own = insightCopy(lang, "insight.section", {})!;
      const card = insightCopy(lang, insight.messageKey, insight.values)!;
      expect(own.title, lang).not.toBe(english);
      const html = render(lang);
      expect(html, lang).toContain(esc(own.title));
      expect(html, lang).toContain(esc(card.body));
      expect(html, lang).not.toContain("What stands out in today");
    }
  });

  it("marks the category stripe important — .glass sets the border shorthand and won without it", () => {
    const html = render("de");
    expect(html).toContain("!border-s-4");
    expect(html).toContain("!border-s-rose-400/70"); // the fixture's category: temperature
    expect(html).not.toMatch(/[" ]border-s-4[" ]/);
  });

  it("stays off for a language without native copy", () => {
    expect(render("xx")).toBe("");
  });
});
