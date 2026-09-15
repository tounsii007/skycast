import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { ForecastConfidenceCard } from "./ForecastConfidenceCard";
import type { ForecastConsensus } from "@/lib/weather/model-consensus";

// The card's copy is native in en + de only; the other languages used to get it in English on
// every city page (15.09.2026).
const consensus = { level: "high", overallScore: 82, metrics: [], availableModels: [] } as unknown as ForecastConsensus;

describe("ForecastConfidenceCard", () => {
  it("renders in the languages with native copy", () => {
    expect(renderToStaticMarkup(<ForecastConfidenceCard consensus={consensus} lang="de" />)).toContain("Prognosesicherheit");
    expect(renderToStaticMarkup(<ForecastConfidenceCard consensus={consensus} lang="en" />)).toContain("Forecast confidence");
  });

  it("stays off where it could only show English", () => {
    for (const lang of ["ar", "fr", "ja", "fa"]) {
      expect(renderToStaticMarkup(<ForecastConfidenceCard consensus={consensus} lang={lang} />), lang).toBe("");
    }
  });
});
