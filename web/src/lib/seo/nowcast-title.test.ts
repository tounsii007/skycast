import { describe, it, expect } from "vitest";
import { nowcastRadarProvider, nowcastTitle, nowcastTitleKey } from "./nowcast-title";
import { ps } from "./i18n-seo-pages";
import { SEO_LANGS } from "./i18n-seo";

const BERLIN = { lat: 52.52, lon: 13.405, countryCode: "DE" };
const CHICAGO = { lat: 41.878, lon: -87.63, countryCode: "US" };
const HELSINKI = { lat: 60.17, lon: 24.938, countryCode: "FI" };
const PARIS = { lat: 48.857, lon: 2.352, countryCode: "FR" };

const title = (lang: "en" | "de" | "fi", city: typeof BERLIN, name: string) =>
  nowcastTitle(lang, "metaTitle", nowcastRadarProvider(city) != null, { city: name });
const h1 = (lang: "en" | "de" | "fi", city: typeof BERLIN, name: string, country: string) =>
  nowcastTitle(lang, "h1", nowcastRadarProvider(city) != null, { city: name, country });

describe("rain-nowcast titles promise a radar only where one is shown", () => {
  it("en", () => {
    expect(title("en", BERLIN, "Berlin")).toMatch(/^Berlin Rain Radar — /);
    expect(title("en", CHICAGO, "Chicago")).toMatch(/^Chicago Rain Radar — /);
    expect(title("en", PARIS, "Paris")).toMatch(/^Paris Rain Nowcast — /);
    expect(h1("en", PARIS, "Paris", "France")).toBe("Rain Nowcast for Paris, France");
    expect(h1("en", CHICAGO, "Chicago", "United States")).toBe("Rain Radar for Chicago, United States");
  });
  it("de", () => {
    expect(title("de", BERLIN, "Berlin")).toMatch(/^Regenradar Berlin – /);
    expect(title("de", PARIS, "Paris")).toMatch(/^Regen-Nowcast Paris – /);
    expect(h1("de", BERLIN, "Berlin", "Deutschland")).toBe("Regenradar für Berlin, Deutschland");
    expect(h1("de", PARIS, "Paris", "Frankreich")).toBe("Regen-Nowcast für Paris, Frankreich");
  });
  it("fi", () => {
    expect(title("fi", HELSINKI, "Helsinki")).toMatch(/^Sadetutka – Helsinki/);
    expect(title("fi", PARIS, "Pariisi")).toMatch(/^Pariisi: sadeennuste/); // no radar shown, so no "sadetutka" promise
    expect(h1("fi", HELSINKI, "Helsinki", "Suomi")).toBe("Sadetutka – Helsinki, Suomi");
    expect(h1("fi", PARIS, "Pariisi", "Ranska")).toBe("Sadeennuste – Pariisi, Ranska");
  });
  it("never promises a radar (tutka) in a title without one, in Finnish", () => {
    expect(title("fi", PARIS, "Pariisi").toLowerCase()).not.toContain("tutka");
  });

  it("uses the clamp-recognised key suffix for the non-radar variants", () => {
    expect(nowcastTitleKey("metaTitle", true)).toBe("nowcast.metaTitle");
    expect(nowcastTitleKey("metaTitle", false)).toBe("nowcast.metaTitle_noradar");
    expect(nowcastTitleKey("metaDesc", false)).toBe("nowcast.metaDesc_noradar");
  });
  it("every language carries both variants, and they differ", () => {
    for (const lang of ["en", ...SEO_LANGS] as const) {
      for (const f of ["metaTitle", "metaDesc", "h1"] as const) {
        const radar = ps(lang, `nowcast.${f}`, { city: "X", country: "Y" });
        const plain = ps(lang, `nowcast.${f}_noradar`, { city: "X", country: "Y" });
        expect(plain, `${lang} ${f}`).not.toBe(`nowcast.${f}_noradar`);
        expect(plain, `${lang} ${f}`).not.toBe(radar);
        expect(plain, `${lang} ${f}`).toContain("X");
      }
    }
  });
  it("keeps the breadcrumb / chip label neutral (no radar promise for every city)", () => {
    expect(ps("en", "nowcast.breadcrumb")).toBe("Rain nowcast");
    expect(ps("de", "nowcast.breadcrumb")).toBe("Regen-Nowcast");
    expect(ps("fi", "nowcast.breadcrumb")).toBe("Sadeennuste");
  });
});
