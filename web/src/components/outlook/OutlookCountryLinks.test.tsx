// @vitest-environment jsdom
import { render, screen, cleanup } from "@testing-library/react";
import { afterEach, describe, it, expect } from "vitest";
import { OutlookCountryLinks } from "./OutlookCountryLinks";
import { COUNTRY_CODES } from "@/lib/country-geo";

// This component IS the discovery path for the ~220 country outlooks. The UX now leads with curated
// top-country flag chips grouped by continent, but the FULL A–Z list is kept (collapsed in a
// <details>) so every /weather-map-forecast/<cc> page still has a crawlable internal link. The
// tests pin that SEO guarantee — one link per country in the full list — plus the prefix / current /
// heading behaviour.
afterEach(cleanup);

const allHrefs = () => [...document.querySelectorAll("a")].map((a) => a.getAttribute("href"));
const fullList = () => [...document.querySelectorAll("details a")];
const fullListHrefs = () => fullList().map((a) => a.getAttribute("href"));
const outsideDetails = () => [...document.querySelectorAll("a")].filter((a) => !a.closest("details")).map((a) => a.getAttribute("href"));

describe("OutlookCountryLinks", () => {
  it("keeps a crawlable link for every renderable country (in the full list)", () => {
    render(<OutlookCountryLinks />);
    expect(fullListHrefs()).toHaveLength(COUNTRY_CODES.length);
    for (const cc of COUNTRY_CODES) {
      expect(fullListHrefs()).toContain(`/weather-map-forecast/${cc.toLowerCase()}`);
    }
  });

  it("prefixes the language on a localized page so every link keeps the reader's language", () => {
    render(<OutlookCountryLinks lang="de" />);
    for (const h of allHrefs()) expect(h).toMatch(/^\/de\/weather-map-forecast\/[a-z]{2}$/);
  });

  it("omits the page's own country so a page never links to itself", () => {
    render(<OutlookCountryLinks current="de" />);
    expect(allHrefs()).not.toContain("/weather-map-forecast/de");
    expect(fullListHrefs()).toHaveLength(COUNTRY_CODES.length - 1);
  });

  it("sorts the full A–Z list by the LOCALIZED name, not the country code", () => {
    render(<OutlookCountryLinks lang="de" />);
    const names = fullList().map((a) => a.textContent || "");
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, "de")));
  });

  it("leads with top-country flag chips (extra links beyond the collapsed full list)", () => {
    render(<OutlookCountryLinks />);
    expect(allHrefs().length).toBeGreaterThan(fullListHrefs().length);
    // a major country renders as a top chip (a link OUTSIDE the <details>)
    expect(outsideDetails()).toContain("/weather-map-forecast/de");
  });

  it("keeps the full-list summary on an existing key (no new i18n)", () => {
    render(<OutlookCountryLinks />);
    expect(screen.getByText(/All countries/)).toBeTruthy();
    cleanup();
    render(<OutlookCountryLinks lang="de" />);
    expect(screen.getByText(/Alle Länder/)).toBeTruthy();
  });
});
