import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { SEO_NATIVE, SEO_NATIVE_HUB_ONLY } from "@/proxy";

// climate, weather-history and weather-compare used to be "hub-only" (localized bare hub, English
// per-place sub-pages). The localization campaign added localized per-place [slug] twins under
// app/(intl)/[lang] for all of them, so they are now FULL native SEO views and SEO_NATIVE_HUB_ONLY is
// empty. These tests keep that wiring honest: because the proxy no longer consolidates their
// sub-paths to English, the localized [slug] twins MUST exist (else /<lang>/<view>/<slug> 404s).
const read = (rel: string) => readFileSync(resolve(process.cwd(), rel), "utf8");

const FULL_NATIVE = [
  { view: "climate", twin: "src/app/(intl)/[lang]/climate/[slug]/page.tsx", renders: /ClimateCityView/ },
  { view: "weather-history", twin: "src/app/(intl)/[lang]/weather-history/[...slug]/page.tsx", renders: /HistoryCityView|HistoryDateView/ },
  { view: "weather-compare", twin: "src/app/(intl)/[lang]/weather-compare/[slug]/page.tsx", renders: /CompareDetailView/ },
];

describe("hub-only / full-native views", () => {
  it("every hub-only view (if any) is also a full SEO_NATIVE entry", () => {
    for (const v of SEO_NATIVE_HUB_ONLY) expect(SEO_NATIVE.has(v), v).toBe(true);
  });

  it("climate/weather-history/weather-compare are no longer hub-only", () => {
    for (const { view } of FULL_NATIVE) expect(SEO_NATIVE_HUB_ONLY.has(view), view).toBe(false);
  });

  it("each ships a localized bare-hub twin AND a localized [slug] twin", () => {
    for (const { view, twin, renders } of FULL_NATIVE) {
      expect(() => read(`src/app/(intl)/[lang]/${view}/page.tsx`), `${view} hub twin`).not.toThrow();
      expect(() => read(twin), `${view} sub-page twin`).not.toThrow();
      expect(read(twin), `${view} sub-page twin renders the localized view`).toMatch(renders);
    }
  });

  it("the hub twins carry localized metadata", () => {
    expect(read("src/app/(intl)/[lang]/climate/page.tsx")).toMatch(/localizedViewMetadata/);
    expect(read("src/app/(intl)/[lang]/weather-history/page.tsx")).toMatch(/localizedViewMetadata/);
    expect(read("src/app/(intl)/[lang]/weather-compare/page.tsx")).toMatch(/compareHubMetadata\(lang\)/);
    expect(read("src/components/seo/CompareHubView.tsx")).toMatch(/lang \?\? loc\.code/);
  });
});
