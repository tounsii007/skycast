import { describe, it, expect, vi } from "vitest";
import { reverseLocalizePlace } from "@/lib/geo-relocalize";
import type { GeoPlace } from "@/lib/types";

// A place stored in Greek (as happens after browsing in el) — the case the
// forward-geocode approach could not re-localize.
const greekSF: GeoPlace = {
  id: 1,
  name: "Σαν Φρανσίσκο",
  latitude: 37.7749,
  longitude: -122.4194,
  country: "Ηνωμένες Πολιτείες",
  countryCode: "US",
  admin1: "Καλιφόρνια",
  timezone: "America/Los_Angeles",
};

const okFetch = (json: unknown) =>
  vi.fn().mockResolvedValue({ ok: true, json: async () => json });

describe("reverseLocalizePlace", () => {
  it("re-localizes name / region / country from the reverse-geocode response", async () => {
    const f = okFetch({
      city: "San Francisco",
      principalSubdivision: "Californie",
      countryName: "États-Unis",
      countryCode: "US",
    });
    const out = await reverseLocalizePlace(greekSF, "fr", undefined, f);
    expect(out.name).toBe("San Francisco");
    expect(out.admin1).toBe("Californie");
    expect(out.country).toBe("États-Unis");
  });

  it("preserves id, coordinates and timezone (forecast identity unchanged)", async () => {
    const f = okFetch({ city: "San Francisco", countryName: "États-Unis" });
    const out = await reverseLocalizePlace(greekSF, "fr", undefined, f);
    expect(out.id).toBe(greekSF.id);
    expect(out.latitude).toBe(greekSF.latitude);
    expect(out.longitude).toBe(greekSF.longitude);
    expect(out.timezone).toBe(greekSF.timezone);
  });

  it("requests the active language via the SAME-ORIGIN route with coords coarsened to ~3 decimals", async () => {
    const f = okFetch({ city: "San Francisco" });
    await reverseLocalizePlace(greekSF, "it", undefined, f);
    const url = String(f.mock.calls[0][0]);
    // The browser must talk only to our own /api/revgeo route, never the
    // third-party reverse-geocoder directly.
    expect(url.startsWith("/api/revgeo")).toBe(true);
    expect(url).not.toContain("bigdatacloud");
    expect(url).toContain("lang=it");
    // The REQUEST is coarsened (street-block precision) to limit what we leak to
    // the (server-side) geocoder; the place keeps full-precision lat/lon.
    expect(url).toContain("lat=37.775");
    expect(url).toContain("lon=-122.419");
  });

  it("falls back to existing fields when the API omits them", async () => {
    const koln: GeoPlace = { ...greekSF, name: "Köln", admin1: "NRW", countryCode: "DE" };
    const f = okFetch({ countryName: "Deutschland" }); // no city/subdivision
    const out = await reverseLocalizePlace(koln, "de", undefined, f);
    expect(out.name).toBe("Köln");
    expect(out.admin1).toBe("NRW");
    expect(out.country).toBe("Deutschland");
  });

  it("returns the original place on network failure", async () => {
    const f = vi.fn().mockRejectedValue(new Error("offline"));
    const out = await reverseLocalizePlace(greekSF, "fr", undefined, f);
    expect(out).toBe(greekSF);
  });

  it("returns the original place on a non-ok response", async () => {
    const f = vi.fn().mockResolvedValue({ ok: false });
    const out = await reverseLocalizePlace(greekSF, "de", undefined, f);
    expect(out).toEqual(greekSF);
  });
});
