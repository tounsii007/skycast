import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { NearbyAirports } from "./NearbyAirports";

/**
 * lib/seo/city-airports.test.ts pins WHICH airports the city page offers. This renders the block
 * for real and reads the markup, because everything between the list and the screen can still go
 * wrong on its own: the heading could resolve to the key instead of the text, the localized
 * prefix could be dropped so a German page links the English airport page, or the distance —
 * the whole reason a 120 km radius is honest — could silently render as an empty span.
 */

const LONDON = { lat: 51.51, lon: -0.13 };
const MID_PACIFIC = { lat: 0, lon: -160 };

const html = (props: Parameters<typeof NearbyAirports>[0]) => renderToStaticMarkup(<NearbyAirports {...props} />);

describe("<NearbyAirports>", () => {
  it("renders the heading, the airports and their IATA codes", () => {
    const out = html({ ...LONDON, lang: "en" });
    expect(out).toContain("Nearby airports");
    expect(out).toContain("(LHR)");
    expect(out).toContain("(LGW)");
    expect(out).toContain("(STN)");
  });

  it("links the airport pages", () => {
    const out = html({ ...LONDON, lang: "en" });
    expect(out).toContain('href="/airport-weather/lhr"');
    expect(out).toContain('href="/airport-weather/lgw"');
  });

  it("keeps a localized page in its own language tree", () => {
    // Without the prefix a German city page would hand the visitor the English airport page —
    // the cross-language link the "More for <city>" cluster gates so carefully against.
    const out = html({ ...LONDON, lang: "de", prefix: "/de" });
    expect(out).toContain("Flughäfen in der Nähe");
    expect(out).toContain('href="/de/airport-weather/lhr"');
    expect(out).not.toContain('href="/airport-weather/lhr"');
  });

  it("renders the distance on every chip — the number that makes 120 km honest", () => {
    const out = html({ ...LONDON, lang: "en" });
    const kms = out.match(/(\d+)\s?km/g) ?? [];
    expect(kms).toHaveLength(3);
    // Heathrow is 23 km from the London coordinate, Stansted 49 — plausible, not degrees.
    expect(out).toMatch(/2[0-9]\s?km/);
  });

  it("renders NOTHING where the city has no airport, instead of an empty section", () => {
    expect(html({ ...MID_PACIFIC, lang: "en" })).toBe("");
  });

  it("shows a metropolis more than three, and a smaller place three", () => {
    // The population reaches the component as a prop; without it London is capped at three and
    // Luton never appears, which is what the page said before.
    const metro = html({ ...LONDON, pop: 8_961_989, lang: "en" });
    const plain = html({ ...LONDON, lang: "en" });
    expect((metro.match(/chip-icon/g) ?? []).length).toBeGreaterThan(3);
    expect((plain.match(/chip-icon/g) ?? []).length).toBe(3);
    expect(metro).toContain("(LTN)");
    expect(plain).not.toContain("(LTN)");
  });

  it("labels the section for assistive tech with the same words as the heading", () => {
    const out = html({ ...LONDON, lang: "de", prefix: "/de" });
    expect(out).toContain('aria-labelledby="nearby-airports-heading"');
    expect(out).toMatch(/<h2 id="nearby-airports-heading"[^>]*>Flughäfen in der Nähe</);
  });

  it("localizes the heading in an RTL language and still renders the distances", () => {
    const out = html({ ...LONDON, lang: "ar", prefix: "/ar" });
    expect(out).toContain("مطارات قريبة");
    expect(out).toContain("km");
    expect(out).toContain('href="/ar/airport-weather/lhr"');
  });
});
