import { describe, it, expect } from "vitest";
import { cityVerticalLinks } from "./city-vertical-links";
import { SECONDARY_CITY_MIN_POP, MICRO_NICHE_MIN_POP } from "./robots";
import type { City } from "@/lib/world-cities";

// Marburg an der Lahn — the case that exposed the gap: a real 77k Kreisstadt whose
// /heat-stress, /fire-weather and /soaring-weather pages all render full data but were
// linked from nowhere in the UI.
const marburg: City = {
  name: "Marburg an der Lahn",
  countryCode: "DE",
  lat: 50.81,
  lon: 8.77,
  pop: 77_000,
  slug: "marburg-an-der-lahn",
};

const metro: City = { ...marburg, name: "Berlin", slug: "berlin", pop: 3_600_000 };
const village: City = { ...marburg, name: "Wetter", slug: "wetter", pop: 8_000, featureCode: "PPL" };

describe("cityVerticalLinks", () => {
  it("links the secondary verticals for a city above the 50k gate", () => {
    const views = cityVerticalLinks(marburg, "de").map((v) => v.view);
    expect(views).toEqual(["uv", "heatstress", "nowcast", "fire", "mountain", "solar", "farming", "windenergy"]);
  });

  it("adds the micro-niche verticals only above the 300k gate", () => {
    const views = cityVerticalLinks(metro, "de").map((v) => v.view);
    expect(views).toContain("soaring");
    expect(views).toContain("confidence");
    expect(cityVerticalLinks(marburg, "de").map((v) => v.view)).not.toContain("soaring");
    expect(marburg.pop).toBeLessThan(MICRO_NICHE_MIN_POP);
    expect(marburg.pop).toBeGreaterThan(SECONDARY_CITY_MIN_POP);
  });

  it("emits nothing for a place below the secondary gate — never links a noindex page", () => {
    expect(cityVerticalLinks(village, "de")).toEqual([]);
  });

  it("targets the vertical route, not /weather, and keeps the language prefix", () => {
    const heat = cityVerticalLinks(marburg, "de").find((v) => v.view === "heatstress");
    expect(heat?.href).toBe("/de/heat-stress/germany/marburg-an-der-lahn");
    const heatEn = cityVerticalLinks(marburg, "en").find((v) => v.view === "heatstress");
    expect(heatEn?.href).toBe("/heat-stress/germany/marburg-an-der-lahn");
  });

  it("labels natively — a German page must never show an English chip", () => {
    const byView = Object.fromEntries(cityVerticalLinks(marburg, "de").map((v) => [v.view, v.label]));
    expect(byView.heatstress).toBe("Hitzestress");
    expect(byView.fire).toBe("Waldbrandwetter");
    expect(byView.nowcast).toBe("Regen-Nowcast");
  });

  it("never emits a raw i18n key as a label, in any SEO language", () => {
    for (const lang of ["en", "de", "fr", "ja", "ar", "vi"] as const) {
      for (const v of cityVerticalLinks(metro, lang)) {
        expect(v.label).not.toContain(".breadcrumb");
        expect(v.label.length).toBeGreaterThan(1);
      }
    }
  });
});
