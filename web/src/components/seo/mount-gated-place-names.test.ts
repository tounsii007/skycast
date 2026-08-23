import { describe, it, expect } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

// Several hubs held their localized place names back until a mount effect, to hide the handful
// of regions whose Intl.DisplayNames spelling differs between Node and the browser. The cost was
// that the ENGLISH name went into the SERVED HTML: /de/weather-cities shipped "Germany" and "The
// Netherlands", /de/event-weather listed "Turkey" under German copy. That is what crawlers index,
// what a no-JS visitor keeps, and what every visitor sees until hydration lands — and on a page
// where the effect never runs (a background tab throttling rAF, for instance) it is permanent.
//
// Every one of these components has the ROUTE language available (a `lang` prop, or
// `lang ?? loc.code`), so the server can resolve the name correctly; the ICU difference is
// handled with suppressHydrationWarning at the render site instead. This test keeps the pattern
// from coming back.
const SEO_DIR = join(__dirname);
const GATE = /mounted\s*\?\s*localized(?:Country|City)\s*\(/;

function seoComponents(): string[] {
  return readdirSync(SEO_DIR).filter((f) => f.endsWith(".tsx") && !f.includes(".test."));
}

describe("place names are localized on the server, not behind a mount gate", () => {
  it("finds the SEO components to scan", () => {
    expect(seoComponents().length).toBeGreaterThan(20);
  });

  it("no SEO component gates localizedCountry/localizedCity on `mounted`", () => {
    const offenders = seoComponents().filter((f) => GATE.test(readFileSync(join(SEO_DIR, f), "utf8")));
    expect(
      offenders,
      `these render an English place name into the served HTML: ${offenders.join(", ")}`,
    ).toEqual([]);
  });

  it("the components that were fixed still localize, and mark the text as server-authoritative", () => {
    // Guards the fix itself: the call must survive, and the render site must carry
    // suppressHydrationWarning so React leaves the served text alone instead of repainting it.
    for (const f of [
      "BeachRegionHub.tsx", "BestTimeRegionHub.tsx", "MountainRegionHub.tsx",
      "SkiRegionHub.tsx", "SurfSpotSearch.tsx", "EventsHubView.tsx",
      "CitiesDirectory.tsx", "CountriesExplorer.tsx",
      // BeachHubView was missing from this list and was the one hub that actually threw:
      // measured live on 2026-08-23, /vi/beach-weather logged React #418 on its country chips.
      // It localizes on the server like the others; it just never marked the text.
      "BeachHubView.tsx",
    ]) {
      const src = readFileSync(join(SEO_DIR, f), "utf8");
      expect(src, `${f} no longer localizes country names`).toMatch(/localizedCountry\(/);
      expect(src, `${f} has no suppressHydrationWarning at a place-name render site`).toMatch(
        /suppressHydrationWarning/,
      );
    }
  });
});
