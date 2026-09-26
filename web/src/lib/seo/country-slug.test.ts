import { describe, it, expect } from "vitest";
import { countryCcFromSlug, countryCcsFromSlug } from "./country-slug";
import { countrySlugFromCode } from "@/lib/slug";
import { ISO_A2_TO_NUM } from "@/lib/geo/iso-a2-to-num";
import { countryName } from "./place-format";

// The app builds /weather/<country>/… and /country/<country> links from Intl.DisplayNames('en').
// The Java tier indexes several countries under a different English name, so its slug lookups miss
// the Intl slug and those pages 404'd. This reverse map recovers the ISO code from the SAME source.
describe("country-slug reverse map", () => {
  it("recovers the ISO code for Intl slugs the Java tier indexes differently", () => {
    expect(countryCcFromSlug("congo-kinshasa")).toBe("CD");
    expect(countryCcFromSlug("congo-brazzaville")).toBe("CG");
    expect(countryCcFromSlug("cote-divoire")).toBe("CI");
    expect(countryCcFromSlug("netherlands")).toBe("NL");
    expect(countryCcFromSlug("turkiye")).toBe("TR");
  });

  it("prefers the canonical code over a deprecated alias that shares the slug (CD over ZR)", () => {
    const ccs = countryCcsFromSlug("congo-kinshasa");
    expect(ccs[0]).toBe("CD"); // canonical first
    // Myanmar shares "myanmar-burma" with the deprecated BU; the array must include MM.
    expect(countryCcsFromSlug("myanmar-burma")).toContain("MM");
    // Regression: East Germany's deprecated DD sorts before DE but must never shadow it — this 404'd
    // the German region hubs (/event-weather/country/germany etc.).
    expect(countryCcFromSlug("germany")).toBe("DE");
    expect(countryCcsFromSlug("germany")).toContain("DD");
  });

  /**
   * ── Exhaustive, and on [0] rather than on membership ──────────────────────────────────────────
   *
   * This test used to walk ten hand-picked codes and assert `toContain(cc)`. Both halves of that
   * let a real bug through, and on 26.09.2026 it had: three slugs resolved to a DEPRECATED code
   * because `DEPRECATED_CCS` was a hand-written list missing exactly the three retired codes that
   * sort before their live counterpart — VD before VN, NH before VU, RH before ZW.
   *
   *   /beach-weather/country/vietnam   200 + noindex, "country not found", h1=0   (24 beaches exist)
   *   /beach-weather/country/vanuatu   likewise                                   (10 beaches exist)
   *   /event-weather/country/vietnam   likewise                                   (8 events exist)
   *
   * all three internally LINKED, because the hub builds its links with countrySlugFromCode(VN)
   * while the route resolves them with countryCcFromSlug("vietnam"). `toContain` could not see it
   * (VN was in the array, second), and a ten-code sample was never going to include Vanuatu.
   *
   * So: every officially assigned alpha-2 code, and the canonical one must be FIRST — that is the
   * element every caller actually reads.
   */
  it("round-trips every assigned country, canonical code first", () => {
    const broken: string[] = [];
    let checked = 0;
    for (const cc of Object.keys(ISO_A2_TO_NUM)) {
      const name = countryName(cc);
      if (!name || name === cc) continue; // Intl knows no English name → no slug is built from it
      checked++;
      const slug = countrySlugFromCode(cc);
      const back = countryCcFromSlug(slug);
      if (back !== cc) broken.push(`${cc} "${name}" → "${slug}" → ${String(back)}`);
    }
    expect(broken).toEqual([]);
    // Not a vacuum: ISO_A2_TO_NUM holds 249 assigned codes and Intl names essentially all of them.
    expect(checked).toBeGreaterThan(240);
  });

  it("the three that were broken resolve to the live country, not the retired code", () => {
    expect(countryCcFromSlug("vietnam")).toBe("VN"); // not VD, North Vietnam
    expect(countryCcFromSlug("vanuatu")).toBe("VU"); // not NH, New Hebrides
    expect(countryCcFromSlug("zimbabwe")).toBe("ZW"); // not RH, Rhodesia
    // The retired codes are still REACHABLE — an old indexed URL must not start 404ing — just not first.
    expect(countryCcsFromSlug("vietnam")).toContain("VD");
  });

  it("no assigned code is ever ordered behind a retired one", () => {
    const wrong: string[] = [];
    for (const cc of Object.keys(ISO_A2_TO_NUM)) {
      const name = countryName(cc);
      if (!name || name === cc) continue;
      const ccs = countryCcsFromSlug(countrySlugFromCode(cc));
      const firstUnassigned = ccs.findIndex((c) => !(c in ISO_A2_TO_NUM));
      const lastAssigned = ccs.reduce((acc, c, i) => (c in ISO_A2_TO_NUM ? i : acc), -1);
      if (firstUnassigned !== -1 && firstUnassigned < lastAssigned) wrong.push(`${cc}: ${ccs.join(",")}`);
    }
    expect(wrong).toEqual([]);
  });

  it("returns null / empty for a non-country slug", () => {
    expect(countryCcFromSlug("not-a-country-xyz")).toBeNull();
    expect(countryCcsFromSlug("not-a-country-xyz")).toEqual([]);
  });
});
