// @vitest-environment jsdom
import { render, cleanup } from "@testing-library/react";
import { afterEach, describe, it, expect } from "vitest";
import { OutlookCountryLinks } from "./OutlookCountryLinks";

// Nach dem Zuschnitt (26.09.2026) ist die Frage nicht mehr "welche Laender", sondern: bleibt der
// Block ueberhaupt ein Verweisblock? Ein Erdteil ohne Eintrag darf keine leere Ueberschrift
// hinterlassen, und die Seite darf nicht auf sich selbst zeigen.
afterEach(cleanup);
const hrefs = () => [...document.querySelectorAll("a")].map((a) => a.getAttribute("href") ?? "");

describe("OutlookCountryLinks nach dem Zuschnitt", () => {
  it("traegt 14 Laender, auf einer Landesseite 13 \u2014 und keine leere Erdteil-Ueberschrift", () => {
    render(<OutlookCountryLinks />);
    expect(hrefs()).toHaveLength(14);
    const headings = [...document.querySelectorAll("section > div > div > div")].length;
    cleanup();

    render(<OutlookCountryLinks current="de" />);
    const onCountry = hrefs();
    expect(onCountry).toHaveLength(13);
    expect(onCountry).not.toContain("/weather-map-forecast/de");
    // Jede Gruppe, die gerendert wird, traegt mindestens einen Chip (leere fallen weg).
    for (const group of document.querySelectorAll("section > div > div")) {
      expect(group.querySelectorAll("a").length).toBeGreaterThan(0);
    }
    expect(headings).toBeGreaterThan(0);
  });
});
