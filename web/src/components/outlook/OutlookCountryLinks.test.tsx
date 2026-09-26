// @vitest-environment jsdom
import { render, cleanup } from "@testing-library/react";
import { afterEach, describe, it, expect } from "vitest";
import { OutlookCountryLinks } from "./OutlookCountryLinks";

// The outlook view shows curated top-country flag chips grouped by continent. The collapsed A–Z
// list of every country was removed on request (11.09.2026) — the country outlooks stay in the
// sitemap (sitemap-source.test.ts pins that). These tests pin the chips: prefix, current, no list.
afterEach(cleanup);

const allHrefs = () => [...document.querySelectorAll("a")].map((a) => a.getAttribute("href"));

describe("OutlookCountryLinks", () => {
  it("renders the top-country chips", () => {
    render(<OutlookCountryLinks />);
    expect(allHrefs()).toContain("/weather-map-forecast/de");
    expect(allHrefs()).toContain("/weather-map-forecast/us");
  });

  it("no longer renders the collapsed full A–Z list", () => {
    render(<OutlookCountryLinks />);
    expect(document.querySelector("details")).toBeNull();
    expect(allHrefs().length).toBeLessThan(60);
  });

  it("prefixes the language on a localized page so every link keeps the reader's language", () => {
    render(<OutlookCountryLinks lang="de" />);
    for (const h of allHrefs()) expect(h).toMatch(/^\/de\/weather-map-forecast\/[a-z]{2}$/);
  });

  // Der Betreiberzuschnitt (26.09.2026): Westeuropa, GB, USA, Kanada, Japan — und
  // ausdruecklich keine chinesischen Vorschlaege. Ohne diese Probe holt ein spaeterer Zusatz
  // zur TOP-Liste die Laender still zurueck.
  it("zeigt nur Laender aus dem Betreiberzuschnitt", () => {
    render(<OutlookCountryLinks />);
    const hrefs = allHrefs();
    expect(hrefs).toContain("/weather-map-forecast/jp");
    for (const cc of ["cn", "in", "br", "za", "au", "tr", "th"]) {
      expect(hrefs, cc).not.toContain(`/weather-map-forecast/${cc}`);
    }
  });

  it("omits the page's own country so a page never links to itself", () => {
    render(<OutlookCountryLinks current="de" />);
    expect(allHrefs()).not.toContain("/weather-map-forecast/de");
  });
});
