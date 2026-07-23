import { describe, it, expect } from "vitest";
import { outlookCc, isServableOutlookSlug, DAY_SLUGS } from "./outlook-route";
import { COUNTRY_CODES } from "@/lib/country-geo";

// The optional catch-all answered ANY slug with the hub, 200 and index,follow — an unbounded
// soft-404 surface. These tests pin the gate that closed it, and the narrower country rule:
// the map can only draw COUNTRY_CODES, so a code outside that set is not a page.
describe("outlookCc", () => {
  it("accepts a renderable country code, either case", () => {
    const cc = COUNTRY_CODES[0];
    expect(outlookCc([cc.toLowerCase()])).toBe(cc);
    expect(outlookCc([cc])).toBe(cc);
  });

  it("rejects a country the map cannot draw, even though the name is known", () => {
    // Monaco is a real ISO code with a real name, but has no silhouette → NO_SILHOUETTE.
    expect(COUNTRY_CODES).not.toContain("MC");
    expect(outlookCc(["mc"])).toBe("");
  });

  it("returns empty for the bare hub and for junk", () => {
    expect(outlookCc(undefined)).toBe("");
    expect(outlookCc([])).toBe("");
    expect(outlookCc(["xyz123"])).toBe("");
    expect(outlookCc(["zz"])).toBe("");
  });
});

describe("isServableOutlookSlug", () => {
  const cc = () => COUNTRY_CODES[0].toLowerCase();

  it("serves the bare hub", () => {
    expect(isServableOutlookSlug(undefined)).toBe(true);
    expect(isServableOutlookSlug([])).toBe(true);
  });

  it("serves a country, with or without a valid day", () => {
    expect(isServableOutlookSlug([cc()])).toBe(true);
    for (const d of DAY_SLUGS) expect(isServableOutlookSlug([cc(), d])).toBe(true);
  });

  it("404s an unknown country, an unknown day and an over-long path", () => {
    expect(isServableOutlookSlug(["xyz123"])).toBe(false);
    expect(isServableOutlookSlug([cc(), "yesterday"])).toBe(false);
    expect(isServableOutlookSlug([cc(), DAY_SLUGS[0], "extra"])).toBe(false);
  });
});
