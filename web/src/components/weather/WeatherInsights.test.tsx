import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { WeatherInsights } from "./WeatherInsights";
import type { WeatherInsight } from "@/lib/weather/insights/types";

// The insight copy is native in en + de only; the other languages used to fall back to English,
// which put an English block on every Arabic, French, Japanese … city page (15.09.2026).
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

describe("WeatherInsights", () => {
  it("renders in the languages with native copy", () => {
    expect(renderToStaticMarkup(<WeatherInsights insights={[insight]} lang="de" />)).toContain("Was heute beim Wetter auffällt");
    expect(renderToStaticMarkup(<WeatherInsights insights={[insight]} lang="en" />)).toContain("What stands out in today");
  });

  it("stays off where it could only show English", () => {
    for (const lang of ["ar", "fr", "ja", "fa"]) {
      expect(renderToStaticMarkup(<WeatherInsights insights={[insight]} lang={lang} />), lang).toBe("");
    }
  });
});
