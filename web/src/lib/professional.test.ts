import { describe, it, expect, vi, afterEach } from "vitest";
import { getProfessional, BAND, type FlightCategory } from "@/lib/professional";

/**
 * getProfessional fetches /api/pro (the Raw forecast) and, in parallel, marine
 * from /api/marine via getMarine. We stub fetch to route by URL: the pro payload
 * is the test's `raw`, marine returns "unavailable" so it never interferes with
 * the band assertions under test.
 */

const jsonRes = (body: unknown, ok = true, status = 200) =>
  ({ ok, status, headers: new Headers(), json: async () => body } as unknown as Response);

type RawShape = {
  current: Record<string, number | string>;
  hourly: Record<string, (number | string)[]>;
  daily: Record<string, (number | string)[]>;
};

/** Build a Raw payload with sensible benign defaults; override per test. */
function raw(over: {
  current?: Record<string, number | string>;
  hourly?: Record<string, (number | string)[]>;
  daily?: Record<string, (number | string)[]>;
} = {}): RawShape {
  const hours = Array.from({ length: 24 }, (_, i) => `2026-06-14T${String(i).padStart(2, "0")}:00`);
  const flat = (v: number) => Array.from({ length: 24 }, () => v);
  return {
    current: {
      time: "2026-06-14T00:00",
      temperature_2m: 15,
      wind_speed_10m: 5,
      wind_direction_10m: 180,
      wind_gusts_10m: 10,
      cloud_cover: 0,
      ...over.current,
    },
    hourly: {
      time: hours,
      temperature_2m: flat(15),
      relative_humidity_2m: flat(50),
      dew_point_2m: flat(5),
      vapour_pressure_deficit: flat(1.0),
      uv_index: flat(0),
      cape: flat(0),
      precipitation_probability: flat(0),
      precipitation: flat(0),
      wind_gusts_10m: flat(10),
      wind_speed_120m: flat(0),
      shortwave_radiation: flat(0),
      visibility: flat(20000),
      is_day: flat(1),
      soil_moisture_3_to_9cm: flat(0.25),
      soil_temperature_6cm: flat(12),
      ...over.hourly,
    },
    daily: {
      time: ["2026-06-14", "2026-06-15", "2026-06-16"],
      temperature_2m_min: [10, 10, 10],
      temperature_2m_max: [20, 20, 20],
      uv_index_max: [0, 0, 0],
      precipitation_sum: [5, 5, 5],
      shortwave_radiation_sum: [10, 10, 10],
      et0_fao_evapotranspiration: [3, 3, 3],
      ...over.daily,
    },
  };
}

function stubFetch(proPayload: RawShape, marineAvailable = false) {
  const fetchMock = vi.fn((input: unknown) => {
    const url = String(input);
    if (url.includes("/api/marine")) {
      return Promise.resolve(
        jsonRes({ current: marineAvailable ? { wave_height: 1.2, wave_direction: 90, wave_period: 7 } : {} }),
      );
    }
    return Promise.resolve(jsonRes(proPayload));
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("getProfessional — aviation flight category (ceiling + visibility)", () => {
  // The category is the MORE restrictive of the visibility band and an estimated
  // CEILING band. A ceiling only exists with a broken/overcast LOW deck
  // (cloud_cover_low ≥ 50%); its height ≈ 410 ft per °C of temperature−dewpoint
  // spread (the Espy convective cloud-base rule). Total cloud cover is NO LONGER
  // used as a ceiling proxy — high mid/high overcast over a clear low layer stays
  // VFR, which is the whole point of the improvement.
  const build = (o: { visM: number; lowCloud: number; temp: number; dew: number; cloud?: number }) =>
    raw({
      current: { cloud_cover: o.cloud ?? 0, cloud_cover_low: o.lowCloud, temperature_2m: o.temp },
      hourly: {
        visibility: Array.from({ length: 24 }, () => o.visM),
        temperature_2m: Array.from({ length: 24 }, () => o.temp),
        dew_point_2m: Array.from({ length: 24 }, () => o.dew),
      },
    });

  const cases: Array<{ name: string; in: { visM: number; lowCloud: number; temp: number; dew: number; cloud?: number }; expect: FlightCategory }> = [
    // Visibility-driven (no low deck → ceiling unlimited): vis sets the category.
    { name: "clear & unlimited", in: { visM: 20000, lowCloud: 0, temp: 15, dew: 5 }, expect: "VFR" },
    { name: "visibility ~3.7 mi", in: { visM: 6000, lowCloud: 0, temp: 15, dew: 5 }, expect: "MVFR" },
    { name: "visibility ~1.9 mi", in: { visM: 3000, lowCloud: 0, temp: 15, dew: 5 }, expect: "IFR" },
    { name: "visibility ~0.6 mi", in: { visM: 1000, lowCloud: 0, temp: 15, dew: 5 }, expect: "LIFR" },
    // The fix: total overcast (cloud=100) with NO low deck stays VFR.
    { name: "high overcast, no low deck → still VFR", in: { visM: 20000, lowCloud: 0, temp: 15, dew: 5, cloud: 100 }, expect: "VFR" },
    // Ceiling-driven (low overcast present): spread → estimated cloud base.
    { name: "low deck, 0.5° spread → ~205 ft → LIFR", in: { visM: 20000, lowCloud: 90, temp: 15, dew: 14.5 }, expect: "LIFR" },
    { name: "low deck, 1.5° spread → ~615 ft → IFR", in: { visM: 20000, lowCloud: 90, temp: 15, dew: 13.5 }, expect: "IFR" },
    { name: "low deck, 5° spread → ~2050 ft → MVFR", in: { visM: 20000, lowCloud: 90, temp: 15, dew: 10 }, expect: "MVFR" },
    // Worst-of: MVFR visibility but an LIFR ceiling → LIFR.
    { name: "worst-of ceiling vs visibility", in: { visM: 6000, lowCloud: 90, temp: 15, dew: 14.5 }, expect: "LIFR" },
  ];
  for (const c of cases) {
    it(`${c.name} → ${c.expect}`, async () => {
      stubFetch(build(c.in));
      const out = await getProfessional(0, 0);
      expect(out.aviation.category).toBe(c.expect);
    });
  }
});

describe("getProfessional — storm tier by CAPE, gated on precip probability", () => {
  it("classifies severe CAPE with high POP", async () => {
    stubFetch(
      raw({
        hourly: {
          cape: Array.from({ length: 24 }, () => 2600),
          precipitation_probability: Array.from({ length: 24 }, () => 70),
        },
      }),
    );
    const out = await getProfessional(0, 0);
    expect(out.storm.tierKey).toBe("pro.storm.severe");
    expect(out.storm.color).toBe(BAND.extreme);
    expect(out.storm.lightning).toBe(true);
    expect(out.storm.capped).toBe(false);
  });

  it("caps a high CAPE tier down to moderate when POP is low (<40%)", async () => {
    stubFetch(
      raw({
        hourly: {
          cape: Array.from({ length: 24 }, () => 1500), // would be 'high'
          precipitation_probability: Array.from({ length: 24 }, () => 20),
        },
      }),
    );
    const out = await getProfessional(0, 0);
    expect(out.storm.tierKey).toBe("pro.storm.moderate");
    expect(out.storm.capped).toBe(true);
    expect(out.storm.lightning).toBe(false); // needs POP>=50
  });

  it("reports a stable tier for negligible CAPE", async () => {
    stubFetch(raw());
    const out = await getProfessional(0, 0);
    expect(out.storm.tierKey).toBe("pro.storm.stable");
    expect(out.storm.color).toBe(BAND.good);
  });
});

describe("getProfessional — UV WHO bands & SPF advice", () => {
  it("flags extreme UV and bad SPF level by day", async () => {
    stubFetch(raw({ hourly: { uv_index: Array.from({ length: 24 }, () => 11), is_day: Array.from({ length: 24 }, () => 1) } }));
    const out = await getProfessional(0, 0);
    expect(out.uv.bandKey).toBe("pro.uv.extreme");
    expect(out.uv.spfLevel).toBe("bad");
    expect(out.uv.isDay).toBe(true);
  });

  it("zeroes UV and recommends night SPF after dark", async () => {
    stubFetch(raw({ hourly: { uv_index: Array.from({ length: 24 }, () => 9), is_day: Array.from({ length: 24 }, () => 0) } }));
    const out = await getProfessional(0, 0);
    expect(out.uv.now).toBe(0);
    expect(out.uv.spfKey).toBe("pro.uv.spfNight");
    expect(out.uv.spfLevel).toBe("ok");
  });
});

describe("getProfessional — fire weather triangle", () => {
  it("scores extreme fire risk for hot, dry, windy conditions and sets the red flag", async () => {
    stubFetch(
      raw({
        current: { temperature_2m: 38, wind_speed_10m: 40, wind_gusts_10m: 60 },
        hourly: { relative_humidity_2m: Array.from({ length: 24 }, () => 10) },
        daily: { precipitation_sum: [0, 0, 0] }, // dry → 1.15x multiplier
      }),
    );
    const out = await getProfessional(0, 0);
    expect(out.fire.categoryKey).toBe("pro.fire.extreme");
    expect(out.fire.color).toBe(BAND.extreme);
    expect(out.fire.redFlag).toBe(true);
  });

  it("scores low fire risk for cool, humid, calm conditions", async () => {
    stubFetch(
      raw({
        current: { temperature_2m: 10, wind_speed_10m: 2 },
        hourly: { relative_humidity_2m: Array.from({ length: 24 }, () => 85) },
        daily: { precipitation_sum: [10, 10, 10] },
      }),
    );
    const out = await getProfessional(0, 0);
    expect(out.fire.categoryKey).toBe("pro.fire.low");
    expect(out.fire.redFlag).toBe(false);
  });
});

describe("getProfessional — agriculture frost & spray windows", () => {
  it("flags frost risk when the overnight low is at/below 2°C", async () => {
    stubFetch(raw({ daily: { temperature_2m_min: [1, 5, 5] } }));
    const out = await getProfessional(0, 0);
    expect(out.agri.frostRisk).toBe(true);
  });

  it("permits spraying only in calm, dry conditions", async () => {
    stubFetch(raw({ current: { wind_speed_10m: 5 }, hourly: { precipitation: Array.from({ length: 24 }, () => 0) } }));
    const okSpray = await getProfessional(0, 0);
    expect(okSpray.agri.sprayOk).toBe(true);

    stubFetch(raw({ current: { wind_speed_10m: 25 } })); // too windy
    const windy = await getProfessional(0, 0);
    expect(windy.agri.sprayOk).toBe(false);
  });
});

describe("getProfessional — garden decision-support", () => {
  it("says water today when the root zone is dry and no rain is coming", async () => {
    stubFetch(
      raw({
        hourly: { soil_moisture_3_to_9cm: Array.from({ length: 24 }, () => 0.1), precipitation: Array.from({ length: 24 }, () => 0) },
      }),
    );
    const out = await getProfessional(0, 0);
    expect(out.garden.water).toBe("yes");
    expect(out.garden.soilMoistureBandKey).toBe("pro.garden.soilDry");
  });

  it("says no watering needed when meaningful rain is on the way", async () => {
    stubFetch(raw({ hourly: { precipitation: Array.from({ length: 24 }, () => 1 ) } })); // 24 mm total
    const out = await getProfessional(0, 0);
    expect(out.garden.water).toBe("no");
    expect(out.garden.rainNext24h).toBeGreaterThanOrEqual(3);
  });

  it("permits sowing when 6 cm soil is warm enough and there is no frost", async () => {
    stubFetch(raw({ hourly: { soil_temperature_6cm: Array.from({ length: 24 }, () => 12) }, daily: { temperature_2m_min: [8, 8, 8] } }));
    const out = await getProfessional(0, 0);
    expect(out.garden.sowOk).toBe(true);

    stubFetch(raw({ hourly: { soil_temperature_6cm: Array.from({ length: 24 }, () => 4) } })); // too cold
    const cold = await getProfessional(0, 0);
    expect(cold.garden.sowOk).toBe(false);
  });

  it("raises fungal pressure in humid, low-VPD air", async () => {
    stubFetch(
      raw({
        hourly: { relative_humidity_2m: Array.from({ length: 24 }, () => 90), vapour_pressure_deficit: Array.from({ length: 24 }, () => 0.2) },
      }),
    );
    const out = await getProfessional(0, 0);
    expect(out.garden.fungusRisk).toBe("high");
  });
});

describe("getProfessional — degree days heating/cooling mode", () => {
  it("reports heating mode when the daily mean is below 18°C", async () => {
    stubFetch(raw({ daily: { temperature_2m_min: [0, 0, 0], temperature_2m_max: [10, 10, 10] } }));
    const out = await getProfessional(0, 0);
    expect(out.degreeDays.mode).toBe("heating");
    expect(out.degreeDays.hdd).toBeGreaterThan(0);
    expect(out.degreeDays.cdd).toBe(0);
  });

  it("reports cooling mode when the daily mean is above 18°C", async () => {
    stubFetch(raw({ daily: { temperature_2m_min: [22, 22, 22], temperature_2m_max: [30, 30, 30] } }));
    const out = await getProfessional(0, 0);
    expect(out.degreeDays.mode).toBe("cooling");
    expect(out.degreeDays.cdd).toBeGreaterThan(0);
  });
});

describe("getProfessional — marine plumbing", () => {
  it("passes through marine availability from /api/marine", async () => {
    stubFetch(raw(), true);
    const out = await getProfessional(0, 0);
    expect(out.marine.available).toBe(true);
    expect(out.marine.waveHeight).toBe(1.2);
  });

  it("reports marine unavailable when the route has no wave data", async () => {
    stubFetch(raw(), false);
    const out = await getProfessional(0, 0);
    expect(out.marine.available).toBe(false);
  });
});

describe("getProfessional — upstream failure", () => {
  it("throws when /api/pro responds non-OK", async () => {
    const fetchMock = vi.fn((input: unknown) => {
      const url = String(input);
      if (url.includes("/api/marine")) return Promise.resolve(jsonRes({ current: {} }));
      return Promise.resolve(jsonRes({}, false, 500));
    });
    vi.stubGlobal("fetch", fetchMock);
    await expect(getProfessional(0, 0)).rejects.toThrow("forecast failed");
  });
});
