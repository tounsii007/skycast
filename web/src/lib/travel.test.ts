import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import {
  comfortScore,
  comfortScoreWith,
  beachScore,
  beachScoreWith,
  skiScore,
  skiScoreWith,
  skiSeasonActive,
  destinationId,
  scoreLabel,
  distanceKm,
  nearestDestinations,
  briefWarning,
  warningScore,
  worldCupYears,
  worldCupEditions,
  inRegion,
  continentOf,
  TRAVEL_ID_BASE,
} from "@/lib/travel";
import type { CurrentBrief } from "@/lib/open-meteo";
import {
  AFRICA,
  ASIA,
  BEACHES,
  CITIES,
  COLDEST,
  HISTORIC,
  HOTTEST,
  INDUSTRIAL,
  ISLANDS,
  LAKE,
  MIDDLE_EAST,
  MOUNTAINS,
  PARTY,
  SKI,
  TOWNS,
  WORLDCUP,
  type Destination,
} from "@/lib/travel-data";

const brief = (over: Partial<CurrentBrief> = {}): CurrentBrief => ({
  temperature: 22,
  apparentTemperature: 22,
  weatherCode: 0, // clear
  isDay: true,
  windSpeed: 5,
  humidity: 50,
  cloudCover: 50,
  uvIndexMax: 5,
  precipProbMax: 0,
  tempMax: 24,
  tempMin: 14,
  timezone: "UTC",
  ...over,
});

describe("comfortScore", () => {
  it("peaks for a clear, dry, ~22°C, low-wind day", () => {
    const s = comfortScore(brief({ apparentTemperature: 22, weatherCode: 0, precipProbMax: 0, windSpeed: 3 }));
    expect(s).toBeGreaterThanOrEqual(95);
    expect(s).toBeLessThanOrEqual(100);
  });

  it("is penalized hard by thunderstorms vs lighter rain", () => {
    const storm = comfortScore(brief({ weatherCode: 95 })); // thunder -30
    const rain = comfortScore(brief({ weatherCode: 61 })); // rain -18
    expect(storm).toBeLessThan(rain);
  });

  it("drops with extreme apparent temperature and high precip probability", () => {
    const hot = comfortScore(brief({ apparentTemperature: 42, precipProbMax: 90 }));
    expect(hot).toBeLessThan(50);
  });

  it("clamps into [0,100]", () => {
    const s = comfortScore(brief({ apparentTemperature: -30, weatherCode: 95, precipProbMax: 100, windSpeed: 80 }));
    expect(s).toBeGreaterThanOrEqual(0);
    expect(s).toBeLessThanOrEqual(100);
  });

  it("surfaces the strongest factors, strongest first", () => {
    const { factors } = comfortScoreWith(brief({ apparentTemperature: 22, weatherCode: 0, precipProbMax: 0, windSpeed: 2 }));
    expect(factors.length).toBeLessThanOrEqual(3);
    expect(factors[0]).toBe("factor.warm"); // 22°C → warm, highest weight
    expect(factors).toContain("factor.dry");
  });
});

describe("beachScore", () => {
  it("rewards a hot, sunny, dry, calm day", () => {
    const s = beachScore(brief({ tempMax: 30, weatherCode: 0, precipProbMax: 0, windSpeed: 5 }));
    expect(s).toBe(100);
  });

  it("penalizes cold water-weather and rain heavily", () => {
    const cold = beachScore(brief({ tempMax: 12 }));
    const rain = beachScore(brief({ tempMax: 30, weatherCode: 61 }));
    expect(cold).toBeLessThan(80);
    expect(rain).toBeLessThan(80);
  });

  it("labels very hot days with the 'hot' factor", () => {
    const { factors } = beachScoreWith(brief({ tempMax: 36, weatherCode: 0 }));
    expect(factors).toContain("factor.hot");
  });

  it("labels clear skies as sunny", () => {
    const { factors } = beachScoreWith(brief({ tempMax: 28, weatherCode: 0 }));
    expect(factors).toContain("factor.sunny");
  });
});

describe("skiScore", () => {
  it("rewards cold temps with fresh snow", () => {
    const s = skiScore(brief({ tempMax: -2, weatherCode: 73 })); // snow
    expect(s).toBeGreaterThanOrEqual(90);
  });

  it("penalizes warm rain", () => {
    const s = skiScore(brief({ tempMax: 12, weatherCode: 61 }));
    expect(s).toBeLessThan(50);
  });

  it("surfaces the fresh-snow factor only when it is actually snowing", () => {
    const snowy = skiScoreWith(brief({ tempMax: -1, weatherCode: 75 }));
    expect(snowy.factors).toContain("factor.freshSnow");
    const clear = skiScoreWith(brief({ tempMax: -1, weatherCode: 0 }));
    expect(clear.factors).not.toContain("factor.freshSnow");
  });
});

describe("skiSeasonActive", () => {
  // Northern hemisphere (lat >= 0): season Nov–Apr (months 11,12,1,2,3,4).
  it("is active in the Northern winter window (Nov–Apr) for a Northern resort", () => {
    const northLat = 46; // Alps
    for (const m of [11, 12, 1, 2, 3, 4]) {
      expect(skiSeasonActive(m, northLat), `month ${m}`).toBe(true);
    }
  });

  it("is inactive in the Northern off-season (May–Oct) for a Northern resort", () => {
    const northLat = 46;
    for (const m of [5, 6, 7, 8, 9, 10]) {
      expect(skiSeasonActive(m, northLat), `month ${m}`).toBe(false);
    }
  });

  // Southern hemisphere (lat < 0): season Jun–Oct (months 6,7,8,9,10).
  it("is active in the Southern winter window (Jun–Oct) for a Southern resort", () => {
    const southLat = -41; // Patagonia / NZ
    for (const m of [6, 7, 8, 9, 10]) {
      expect(skiSeasonActive(m, southLat), `month ${m}`).toBe(true);
    }
  });

  it("is inactive outside the Southern window for a Southern resort", () => {
    const southLat = -41;
    for (const m of [1, 2, 3, 4, 5, 11, 12]) {
      expect(skiSeasonActive(m, southLat), `month ${m}`).toBe(false);
    }
  });

  it("treats the equator (lat 0) as Northern", () => {
    expect(skiSeasonActive(1, 0)).toBe(true); // Jan → Northern winter
    expect(skiSeasonActive(7, 0)).toBe(false); // Jul → Northern off-season
  });
});

describe("destinationId", () => {
  it("lands in the reserved high id range, clear of GeoNames ids", () => {
    const id = destinationId("Vienna", 48.2082, 16.3738);
    expect(id).toBeGreaterThanOrEqual(TRAVEL_ID_BASE);
    expect(Number.isSafeInteger(id)).toBe(true);
  });

  it("is deterministic for the same name+coords", () => {
    expect(destinationId("Oslo", 59.9139, 10.7522)).toBe(destinationId("Oslo", 59.9139, 10.7522));
  });

  it("differs for different places (collision resistance)", () => {
    const a = destinationId("Paris", 48.8566, 2.3522);
    const b = destinationId("Berlin", 52.52, 13.405);
    expect(a).not.toBe(b);
  });

  it("rounds coordinates to 4dp, so sub-0.0001 jitter keys identically", () => {
    expect(destinationId("Rome", 41.90280, 12.49640)).toBe(destinationId("Rome", 41.902803, 12.496401));
  });
});

describe("scoreLabel", () => {
  it("maps score bands to stable i18n keys at the boundaries", () => {
    expect(scoreLabel(80).label).toBe("score.excellent");
    expect(scoreLabel(79).label).toBe("score.great");
    expect(scoreLabel(65).label).toBe("score.great");
    expect(scoreLabel(64).label).toBe("score.good");
    expect(scoreLabel(50).label).toBe("score.good");
    expect(scoreLabel(49).label).toBe("score.fair");
    expect(scoreLabel(35).label).toBe("score.fair");
    expect(scoreLabel(34).label).toBe("score.poor");
    expect(scoreLabel(0).label).toBe("score.poor");
  });
});

const dest = (name: string, lat: number, lon: number): Destination => ({
  name,
  country: "X",
  countryCode: "XX",
  lat,
  lon,
});

describe("distanceKm", () => {
  it("is ~0 for the same point", () => {
    expect(distanceKm(52.52, 13.405, 52.52, 13.405)).toBeCloseTo(0, 5);
  });

  it("matches a known great-circle distance (Berlin↔Munich ≈ 504 km)", () => {
    const d = distanceKm(52.52, 13.405, 48.1351, 11.582);
    expect(d).toBeGreaterThan(495);
    expect(d).toBeLessThan(515);
  });

  it("is symmetric", () => {
    const a = distanceKm(40.4168, -3.7038, 41.3874, 2.1686);
    const b = distanceKm(41.3874, 2.1686, 40.4168, -3.7038);
    expect(a).toBeCloseTo(b, 6);
  });
});

describe("nearestDestinations", () => {
  const pool = [
    dest("Here", 52.5, 13.4), // 0 km
    dest("Munich", 48.1, 11.6), // ~500 km
    dest("Here", 52.5, 13.4), // duplicate name
    dest("Madrid", 40.4, -3.7), // ~1800 km
  ];

  it("returns only destinations within the radius, de-duplicated by name, nearest first", () => {
    const near = nearestDestinations(pool, 52.5, 13.4, { radiusKm: 600, min: 2, max: 5 });
    expect(near.map((d) => d.name)).toEqual(["Here", "Munich"]); // Madrid excluded, dup dropped
  });

  it("widens to the nearest `min` when too few fall inside the radius (never empty)", () => {
    const near = nearestDestinations(pool, 52.5, 13.4, { radiusKm: 1, min: 2, max: 5 });
    expect(near.map((d) => d.name)).toEqual(["Here", "Munich"]);
  });

  it("caps the result at `max`", () => {
    const big = Array.from({ length: 20 }, (_, i) => dest(`C${i}`, 52.5 + i * 0.01, 13.4));
    expect(nearestDestinations(big, 52.5, 13.4, { radiusKm: 9000, max: 5 })).toHaveLength(5);
  });

  it("excludeSelf drops the city you are already in (≈0 km), keeping the rest", () => {
    const near = nearestDestinations(pool, 52.5, 13.4, { radiusKm: 9000, min: 2, max: 5, excludeSelf: true });
    expect(near.map((d) => d.name)).not.toContain("Here"); // your own location
    expect(near[0].name).toBe("Munich"); // nearest OTHER place is now first
  });
});

describe("briefWarning", () => {
  it("flags SEVERE (sev 2) for storms, gales and temperature extremes", () => {
    expect(briefWarning(brief({ weatherCode: 95 }))).toEqual({ sev: 2, reason: "storm" }); // thunderstorm
    expect(briefWarning(brief({ windSpeed: 65 }))).toEqual({ sev: 2, reason: "wind" }); // gale
    expect(briefWarning(brief({ tempMax: 40 }))).toEqual({ sev: 2, reason: "heat" }); // extreme heat
    expect(briefWarning(brief({ apparentTemperature: -18 }))).toEqual({ sev: 2, reason: "cold" }); // extreme cold
  });

  it("flags NOTABLE (sev 1) for heavy precip, strong wind and hot/cold", () => {
    expect(briefWarning(brief({ weatherCode: 65, precipProbMax: 80 }))).toEqual({ sev: 1, reason: "precip" }); // heavy rain
    expect(briefWarning(brief({ windSpeed: 45 }))).toEqual({ sev: 1, reason: "wind" }); // strong wind
    expect(briefWarning(brief({ tempMax: 35 }))).toEqual({ sev: 1, reason: "heat" }); // hot
    expect(briefWarning(brief({ apparentTemperature: -10 }))).toEqual({ sev: 1, reason: "cold" }); // cold
  });

  it("returns null for a calm, mild day", () => {
    expect(briefWarning(brief())).toBeNull();
    expect(briefWarning(brief({ weatherCode: 1, windSpeed: 12, tempMax: 26 }))).toBeNull();
  });
});

describe("worldCupYears / worldCupEditions", () => {
  it("extracts a single year from a blurb", () => {
    expect(worldCupYears("2026 final venue")).toEqual([2026]);
    expect(worldCupYears("1990 final (Olimpico)")).toEqual([1990]);
    expect(worldCupYears("1930 first final (Centenario)")).toEqual([1930]);
  });

  it("extracts multiple years and de-duplicates", () => {
    expect(worldCupYears("1994 & 2026")).toEqual([1994, 2026]);
    expect(worldCupYears("1970 & 1986 host")).toEqual([1970, 1986]);
    expect(worldCupYears("2002 2002 dome")).toEqual([2002]);
  });

  it("returns [] when no year is present", () => {
    expect(worldCupYears("just a stadium")).toEqual([]);
    expect(worldCupYears("")).toEqual([]);
  });

  it("ignores stray 4-digit numbers that aren't World-Cup years", () => {
    expect(worldCupYears("stadium opened 2008")).toEqual([]);
    expect(worldCupYears("2026 venue, renovated 2019")).toEqual([2026]);
  });

  it("collects all distinct editions across a list, newest first", () => {
    const list = [
      { name: "A", country: "x", countryCode: "XX", lat: 0, lon: 0, blurb: "2026 host" },
      { name: "B", country: "x", countryCode: "XX", lat: 0, lon: 0, blurb: "1994 & 2026" },
      { name: "C", country: "x", countryCode: "XX", lat: 0, lon: 0, blurb: "1966 final" },
      { name: "D", country: "x", countryCode: "XX", lat: 0, lon: 0, blurb: "no year" },
    ];
    expect(worldCupEditions(list)).toEqual([2026, 1994, 1966]);
  });
});

describe("regions", () => {
  const ALL_LISTS: Destination[] = [
    ...CITIES, ...TOWNS, ...MIDDLE_EAST, ...AFRICA, ...ASIA, ...HOTTEST, ...COLDEST, ...PARTY,
    ...BEACHES, ...ISLANDS, ...SKI, ...MOUNTAINS, ...HISTORIC, ...LAKE, ...WORLDCUP, ...INDUSTRIAL,
  ];

  it("maps every destination's country to a known continent", () => {
    // The region filter shows a count per continent; an unmapped country would
    // silently vanish from every continent pill. Guard against that for the
    // whole catalogue (and any future additions).
    const unmapped = [...new Set(ALL_LISTS.filter((d) => continentOf(d.countryCode) === null).map((d) => d.countryCode))];
    expect(unmapped).toEqual([]);
  });

  it("keeps Israel (IL) in the beach catalogue only, out of the nearby pool, and maps it to Asia (not Arab)", () => {
    // This used to assert IL was absent from EVERY curated list. That was the policy when the
    // assertion was written (2026-06-18); a26836d then deliberately added Israel to BEACHES as a
    // new country (2026-08-04, "+22 Tunisia & Israel"), so the test had been failing ever since.
    // The narrower exclusion that DOES still hold is the nearby pool — nearby.ts filters IL out —
    // and that is what this now pins, alongside the (independent) geography.
    const il = ALL_LISTS.filter((d) => d.countryCode === "IL");
    expect(il.length).toBeGreaterThan(0);
    expect(BEACHES.filter((d) => d.countryCode === "IL").length).toBe(il.length); // beaches only
    expect(readFileSync(new URL("./nearby.ts", import.meta.url), "utf8")).toContain('countryCode !== "IL"');
    // The country-geo classifier is independent of the catalogue: factual geography either way.
    expect(continentOf("IL")).toBe("AS");
    expect(inRegion("IL", "asia")).toBe(true);
    expect(inRegion("IL", "arab")).toBe(false);
  });

  it("'worldwide' matches every country", () => {
    expect(inRegion("DE", "worldwide")).toBe(true);
    expect(inRegion("ZZ", "worldwide")).toBe(true);
  });

  it("continents partition: a country matches exactly one continent region", () => {
    const continents = ["europe", "asia", "africa", "americas", "oceania"] as const;
    for (const cc of ["DE", "JP", "EG", "US", "AU", "BR", "RU", "TR"]) {
      const hits = continents.filter((r) => inRegion(cc, r));
      expect(hits).toHaveLength(1);
    }
  });

  it("places transcontinental countries by tourism convention", () => {
    expect(inRegion("RU", "europe")).toBe(true); // Russia → Europe
    expect(inRegion("TR", "europe")).toBe(true); // Turkey → Europe
    expect(inRegion("KZ", "asia")).toBe(true); // Kazakhstan → Asia
    expect(inRegion("EG", "africa")).toBe(true); // Egypt → Africa
    expect(inRegion("GL", "americas")).toBe(true); // Greenland → Americas
  });

  it("'arab' is a cross-continent overlay (Gulf + North Africa, not Iran/Turkey/Israel)", () => {
    expect(inRegion("SA", "arab")).toBe(true); // Saudi Arabia (also Asia)
    expect(inRegion("SA", "asia")).toBe(true);
    expect(inRegion("EG", "arab")).toBe(true); // Egypt (also Africa)
    expect(inRegion("MA", "arab")).toBe(true); // Morocco
    expect(inRegion("IR", "arab")).toBe(false); // Iran is Persian, not Arab
    expect(inRegion("TR", "arab")).toBe(false); // Turkey is not Arab
    expect(inRegion("IL", "arab")).toBe(false);
  });

  it("is case-insensitive on the country code", () => {
    expect(inRegion("de", "europe")).toBe(true);
    expect(continentOf("jp")).toBe("AS");
  });
});

describe("warningScore", () => {
  it("is 0 when there is nothing to warn about", () => {
    expect(warningScore(brief({ weatherCode: 0, windSpeed: 5, tempMax: 22, precipProbMax: 0 }))).toBe(0);
  });

  it("ranks a severe (sev 2) warning above a notable (sev 1) one", () => {
    const severe = warningScore(brief({ weatherCode: 95 })); // thunderstorm → sev 2
    const notable = warningScore(brief({ weatherCode: 0, windSpeed: 42 })); // strong wind → sev 1
    expect(severe).toBeGreaterThan(notable);
    expect(notable).toBeGreaterThan(0);
  });

  it("boosts thunderstorms above an equally-severe non-storm extreme", () => {
    const thunder = warningScore(brief({ weatherCode: 95, windSpeed: 10, tempMax: 25 })); // sev 2 storm
    const heat = warningScore(brief({ weatherCode: 0, tempMax: 39, windSpeed: 10 })); // sev 2 extreme heat
    expect(thunder).toBeGreaterThan(heat);
  });
});
