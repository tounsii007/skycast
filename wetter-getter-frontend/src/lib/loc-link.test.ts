import { describe, it, expect } from "vitest";
import { withLoc, CITY_AWARE } from "./loc-link";
import type { ActiveLocation } from "@/components/providers/Settings";

const berlin: ActiveLocation = { name: "Berlin", lat: 52.52, lon: 13.4, cc: "DE" };

describe("withLoc", () => {
  it("returns the href unchanged when there is no active location", () => {
    expect(withLoc("/de/stundenwetter", null)).toBe("/de/stundenwetter");
  });

  it("appends lat/lon/name/cc of the active location", () => {
    const url = new URL("https://x.test" + withLoc("/de/stundenwetter", berlin));
    expect(url.pathname).toBe("/de/stundenwetter");
    expect(url.searchParams.get("lat")).toBe("52.52");
    expect(url.searchParams.get("lon")).toBe("13.4");
    expect(url.searchParams.get("name")).toBe("Berlin");
    expect(url.searchParams.get("cc")).toBe("DE");
  });

  it("omits cc when the location has none", () => {
    const url = new URL("https://x.test" + withLoc("/de/reise", { name: "Foo", lat: 1, lon: 2 }));
    expect(url.searchParams.has("cc")).toBe(false);
  });

  it("encodes names with spaces and special characters", () => {
    const url = new URL("https://x.test" + withLoc("/de/stundenwetter", { ...berlin, name: "Frankfurt am Main" }));
    expect(url.searchParams.get("name")).toBe("Frankfurt am Main");
  });
});

describe("CITY_AWARE", () => {
  // Regression: the hourly view must follow the selected city, not fall back to the default.
  it("includes the hourly section slug", () => {
    expect(CITY_AWARE.has("stundenwetter")).toBe(true);
  });

  it("covers every city-specific section", () => {
    for (const seg of [
      "stundenwetter", "14-tage-wetter", "wetterkarten", "regenradar",
      "luftqualitaet", "pollenflug", "unwetterwarnungen", "sonne-mond", "reise", "widgets",
    ]) {
      expect(CITY_AWARE.has(seg)).toBe(true);
    }
  });

  it("does not mark the location-agnostic pages as city-aware", () => {
    expect(CITY_AWARE.has("orte")).toBe(false);
    expect(CITY_AWARE.has("einstellungen")).toBe(false);
  });
});
