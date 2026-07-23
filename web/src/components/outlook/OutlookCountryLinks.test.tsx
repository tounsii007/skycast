// @vitest-environment jsdom
import { render, screen, cleanup } from "@testing-library/react";
import { afterEach, describe, it, expect } from "vitest";
import { OutlookCountryLinks } from "./OutlookCountryLinks";
import { COUNTRY_CODES } from "@/lib/country-geo";

// This component IS the discovery path for the 221 country outlooks: before it, every one of
// them was indexable, self-canonical and reachable only through a client-side combobox, so no
// crawler ever saw one. The tests therefore pin the two properties that make it work — real
// <a href> elements, one per renderable country — not its appearance.
afterEach(cleanup);

const hrefs = () => [...document.querySelectorAll("a")].map((a) => a.getAttribute("href"));

describe("OutlookCountryLinks", () => {
  it("emits one crawlable link per renderable country", () => {
    render(<OutlookCountryLinks />);
    expect(hrefs()).toHaveLength(COUNTRY_CODES.length);
    for (const cc of COUNTRY_CODES) {
      expect(hrefs()).toContain(`/weather-map-forecast/${cc.toLowerCase()}`);
    }
  });

  it("prefixes the language on a localized page so the link keeps the reader's language", () => {
    render(<OutlookCountryLinks lang="de" />);
    for (const h of hrefs()) expect(h).toMatch(/^\/de\/weather-map-forecast\/[a-z]{2}$/);
  });

  it("omits the page's own country so a page never links to itself", () => {
    render(<OutlookCountryLinks current="de" />);
    expect(hrefs()).not.toContain("/weather-map-forecast/de");
    expect(hrefs()).toHaveLength(COUNTRY_CODES.length - 1);
  });

  it("sorts by the LOCALIZED name, not the country code", () => {
    render(<OutlookCountryLinks lang="de" />);
    const names = [...document.querySelectorAll("a")].map((a) => a.textContent || "");
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, "de")));
  });

  it("carries a heading that exists in every language (no new i18n key)", () => {
    render(<OutlookCountryLinks />);
    expect(screen.getByText("All countries")).toBeTruthy();
    cleanup();
    render(<OutlookCountryLinks lang="de" />);
    expect(screen.getByText("Alle Länder")).toBeTruthy();
  });
});
