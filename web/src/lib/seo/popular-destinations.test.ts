import { describe, it, expect } from "vitest";
import { isPopularPick } from "./travel-destinations";

// Operator decision 13.09.2026: the "popular destinations worldwide" strip on a per-place
// best-time page shows Western Europe, the USA, Canada, Australia and Japan — plus exactly five
// named cities elsewhere. The screenshot that prompted it showed Lahore, Guangzhou and Shanghai.
describe("isPopularPick", () => {
  it("keeps the allowed regions", () => {
    for (const [name, cc] of [
      ["Paris", "FR"], ["London", "GB"], ["Dublin", "IE"], ["Amsterdam", "NL"], ["Munich", "DE"],
      ["Vienna", "AT"], ["Zurich", "CH"], ["Barcelona", "ES"], ["Lisbon", "PT"], ["Rome", "IT"],
      ["New York", "US"], ["Toronto", "CA"], ["Sydney", "AU"], ["Tokyo", "JP"],
    ]) expect(isPopularPick(name, cc), `${name} (${cc})`).toBe(true);
  });

  it("keeps the five named cities — and only in their own country", () => {
    for (const [name, cc] of [["Rio de Janeiro", "BR"], ["Casablanca", "MA"], ["Dubai", "AE"], ["Istanbul", "TR"], ["Tunis", "TN"]]) {
      expect(isPopularPick(name, cc), `${name} (${cc})`).toBe(true);
    }
    // A namesake elsewhere must not ride on the name.
    expect(isPopularPick("Dubai", "IN")).toBe(false);
  });

  it("drops everything else, including the cities from the screenshot", () => {
    for (const [name, cc] of [
      ["Lahore", "PK"], ["Guangzhou", "CN"], ["Shanghai", "CN"], ["Marrakesh", "MA"], ["Alexandria", "EG"],
      ["Antalya", "TR"], ["Bangkok", "TH"], ["Mumbai", "IN"], ["Sao Paulo", "BR"], ["Abu Dhabi", "AE"],
    ]) expect(isPopularPick(name, cc), `${name} (${cc})`).toBe(false);
  });
});
