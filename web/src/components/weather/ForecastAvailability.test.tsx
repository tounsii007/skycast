import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { REVIEW_LOCALES, reviewCopy } from "@/lib/review-copy";
import type { Forecast } from "@/lib/types";
import { ForecastCacheNotice } from "./ForecastAvailability";

const forecast = {
  timezone: "Europe/Athens",
  current: { time: "2026-09-10T10:00Z" } as Forecast["current"],
};

it("server-renders a localized notice and the original timestamp in the location's clock", () => {
  const html = renderToStaticMarkup(<ForecastCacheNotice forecast={{ ...forecast, cacheFallback: true }} lang="ro-RO" />);
  expect(html).toContain("Este afișată ultima prognoză meteo disponibilă.");
  expect(html).toContain('<time dateTime="2026-09-10T10:00Z">');
  expect(html).toContain("13:00");
});

it("omits the notice for a fresh forecast", () => {
  expect(renderToStaticMarkup(<ForecastCacheNotice forecast={forecast} lang="ro" />)).toBe("");
});

it("provides a forecast notice in each supported locale", () => {
  expect(REVIEW_LOCALES).toHaveLength(34);
  for (const locale of REVIEW_LOCALES) expect(reviewCopy(locale).forecastCached.trim()).not.toBe("");
});
