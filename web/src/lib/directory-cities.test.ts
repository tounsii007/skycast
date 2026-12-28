import { describe, expect, it } from "vitest";
import { uniqueCityTargets } from "./directory-cities";
import { documentLocaleForPath } from "./seo-url";

describe("directory identity and route language", () => {
  it("removes duplicate targets while preserving real same-name places", () => {
    const first = { name: "Szczecin", path: "/weather/poland/szczecin" };
    const same = { name: "Stettin", path: "/weather/poland/szczecin/" };
    const other = { name: "Szczecin", path: "/weather/poland/another-region/szczecin" };
    expect(uniqueCityTargets([first, same, other])).toEqual([first, other]);
  });
  it("keeps the URL language authoritative on server-rendered detail pages", () => {
    expect(documentLocaleForPath("/weather/china/shanghai", "de")).toBe("en");
    expect(documentLocaleForPath("/airport-weather/ber", "ar")).toBe("en");
    expect(documentLocaleForPath("/de/weather/china/shanghai", "en")).toBe("de");
    expect(documentLocaleForPath("/weather-widget", "de")).toBe("en");
  });
  it("keeps client-localized maps and app views in the preferred language", () => {
    expect(documentLocaleForPath("/weather-map-forecast/de/tomorrow", "ar")).toBe("ar");
    expect(documentLocaleForPath("/weather-maps/rain", "de")).toBe("de");
    expect(documentLocaleForPath("/weather-cities", "de")).toBe("de");
    expect(documentLocaleForPath("/en-US/weather-copilot", "de")).toBe("en-US");
  });
});
