import { describe, it, expect } from "vitest";
import { ogCityImage, ogEyebrow } from "./og-url";
import { SITE_URL } from "@/lib/site";

describe("ogCityImage", () => {
  it("builds an absolute 1200x630 card URL with the city + country", () => {
    const [img] = ogCityImage("Los Angeles", "United States");
    expect(img.url).toBe(`${SITE_URL}/og/city?c=Los+Angeles&co=United+States`);
    expect(img.width).toBe(1200);
    expect(img.height).toBe(630);
    expect(img.alt).toContain("Los Angeles");
  });

  it("omits lang for the EN default but includes it for localized cards", () => {
    expect(ogCityImage("Munich", "Germany", "en")[0].url).not.toContain("lang=");
    expect(ogCityImage("München", "Germany", "de")[0].url).toContain("lang=de");
  });

  it("URL-encodes non-ASCII place names (CJK, diacritics)", () => {
    const [img] = ogCityImage("東京", "Japan", "ja");
    expect(img.url).toContain("c=%E6%9D%B1%E4%BA%AC");
    expect(img.url).toContain("lang=ja");
  });

  it("drops an empty country rather than emitting a blank param", () => {
    expect(ogCityImage("Weathervio", "")[0].url).not.toContain("co=");
  });

  it("puts a free-text eyebrow in `e` (airport/faq), NOT in the variant `v`", () => {
    // Regression guard: airport/faq cards used to pass "Aviation"/"FAQ" as the variant
    // `v`, which the renderer ignored (→ generic eyebrow). They must use `e` instead.
    const url = ogCityImage("London (LHR)", "United Kingdom", "en", undefined, { eyebrow: "Aviation" })[0].url;
    expect(url).toContain("e=Aviation");
    expect(url).not.toContain("v=Aviation");
  });

  it("carries the page KIND so the card is not a generic city card", () => {
    // The whole point of `k`: a rain-nowcast share must not preview as "current conditions".
    expect(ogCityImage("Nampula", "Mozambique", "en", undefined, { kind: "nowcast" })[0].url).toContain("k=nowcast");
    // The default kind IS the generic card — no need to spend a query param on it.
    expect(ogCityImage("Nampula", "Mozambique", "en", undefined, { kind: "weather" })[0].url).not.toContain("k=");
    expect(ogCityImage("Nampula", "Mozambique")[0].url).not.toContain("k=");
  });

  it("normalises the country code for the flag", () => {
    const url = ogCityImage("Nampula", "Mozambique", "en", undefined, { kind: "nowcast", cc: "MZ" })[0].url;
    expect(url).toContain("cc=mz");
    expect(ogCityImage("Nampula", "Mozambique")[0].url).not.toContain("cc=");
  });
});

describe("ogEyebrow — the /og/city card eyebrow decision", () => {
  it("uses the localized window label for a real forecast variant", () => {
    // A known variant resolves to its nav label (not the generic default).
    expect(ogEyebrow("tomorrow", "", "en")).not.toBe(ogEyebrow("", "", "en"));
  });
  it("honors a free-text eyebrow when v is not a forecast variant", () => {
    expect(ogEyebrow("", "Aviation", "en")).toBe("Aviation");
    expect(ogEyebrow("", "FAQ", "en")).toBe("FAQ");
  });
  it("ignores a non-variant passed as v and falls back to the default", () => {
    // This is exactly the old airport bug: "Aviation" as `v` → default, NOT "Aviation".
    expect(ogEyebrow("Aviation", "", "en")).toBe(ogEyebrow("", "", "en"));
  });
  it("prefers a real variant over a free-text eyebrow if both are present", () => {
    expect(ogEyebrow("tomorrow", "Aviation", "en")).not.toBe("Aviation");
  });
  it("falls back to the page kind's label before the generic default", () => {
    // The route passes the KIND label as `fallback`; it must win over "current conditions"
    // but still lose to a real variant and to an explicit eyebrow.
    expect(ogEyebrow("", "", "en", "Rain nowcast")).toBe("Rain nowcast");
    expect(ogEyebrow("", "FAQ", "en", "Rain nowcast")).toBe("FAQ");
    expect(ogEyebrow("tomorrow", "", "en", "Rain nowcast")).not.toBe("Rain nowcast");
    expect(ogEyebrow("", "", "en", "")).toBe(ogEyebrow("", "", "en"));
  });
});
