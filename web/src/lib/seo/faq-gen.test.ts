import { describe, it, expect } from "vitest";
import { generateCityFaqs, type QA } from "./faq-gen";
import type { Forecast } from "@/lib/types";

type Cur = Partial<Forecast["current"]>;
type Day = Partial<Forecast["daily"][number]>;

/** Minimal Forecast fixture — only the fields generateCityFaqs reads. */
function mk(cur: Cur = {}, daily: Day[] = [{}, {}]): Forecast {
  const current = {
    temperature: 18, apparentTemperature: 17, humidity: 60, windSpeed: 10,
    windDirection: 180, windGusts: 20, weatherCode: 0, cloudCover: 30, uvIndex: 3, ...cur,
  };
  const days = daily.map((d) => ({
    tempMin: 10, tempMax: 20, precipitationProbability: 10, weatherCode: 0, ...d,
  }));
  return { current, daily: days } as unknown as Forecast;
}
const q = (faqs: QA[], sub: string) => faqs.find((f) => f.q.includes(sub));
const hasQ = (faqs: QA[], sub: string) => faqs.some((f) => f.q.includes(sub));

describe("generateCityFaqs — branch selection", () => {
  it("a CLEAR day asks 'Will it rain today', not 'Why is it raining', and no snow Q", () => {
    const f = generateCityFaqs("Berlin", "Germany", mk({ weatherCode: 0 }));
    expect(hasQ(f, "Will it rain in Berlin today?")).toBe(true);
    expect(hasQ(f, "Why is it raining")).toBe(false);
    expect(hasQ(f, "Is it snowing")).toBe(false);
  });
  it("a RAIN day asks 'Why is it raining' and drops the today rain Q", () => {
    const f = generateCityFaqs("Berlin", "Germany", mk({ weatherCode: 61 }));
    expect(hasQ(f, "Why is it raining in Berlin today?")).toBe(true);
    expect(hasQ(f, "Will it rain in Berlin today?")).toBe(false);
  });
  it("a SNOW day adds the snowing Q", () => {
    const f = generateCityFaqs("Oslo", "Norway", mk({ weatherCode: 71, temperature: -2 }));
    const snow = q(f, "Is it snowing in Oslo?");
    expect(snow?.a).toMatch(/snowing in Oslo/);
  });
});

describe("thresholds", () => {
  it("rain-today: >=30% suggests an umbrella; below is 'little to no rain'", () => {
    const wet = q(generateCityFaqs("X", "Y", mk({ weatherCode: 0 }, [{ precipitationProbability: 30 }, {}])), "Will it rain in X today?");
    expect(wet?.a).toMatch(/umbrella/);
    const dry = q(generateCityFaqs("X", "Y", mk({ weatherCode: 0 }, [{ precipitationProbability: 10 }, {}])), "Will it rain in X today?");
    expect(dry?.a).toMatch(/[Ll]ittle to no rain/);
  });
  it("wind: >=30 km/h is 'quite windy' with gusts; below is 'light to moderate'", () => {
    expect(q(generateCityFaqs("X", "Y", mk({ windSpeed: 40, windGusts: 60 })), "Is it windy")?.a).toMatch(/quite windy.*gusts/);
    expect(q(generateCityFaqs("X", "Y", mk({ windSpeed: 8 })), "Is it windy")?.a).toMatch(/light to moderate/);
  });
  it("UV: >=6 recommends sun protection; below says it isn't essential", () => {
    expect(q(generateCityFaqs("X", "Y", mk({ uvIndex: 8 })), "UV index")?.a).toMatch(/recommended/);
    expect(q(generateCityFaqs("X", "Y", mk({ uvIndex: 2 })), "UV index")?.a).toMatch(/not essential/);
  });
});

describe("wear advice temperature bands", () => {
  const wear = (temp: number, precip = 0) =>
    q(generateCityFaqs("X", "Y", mk({ temperature: temp }, [{ precipitationProbability: precip }, {}])), "What should I wear")!.a;
  it("maps each band", () => {
    expect(wear(30)).toMatch(/Light, breathable/);
    expect(wear(22)).toMatch(/Light layers/);
    expect(wear(15)).toMatch(/light jacket|jumper/);
    expect(wear(6)).toMatch(/warm coat/);
    expect(wear(-5)).toMatch(/heavy winter coat/i);
  });
  it("appends an umbrella when precip >= 40%", () => {
    expect(wear(20, 50)).toMatch(/umbrella|waterproof/);
    expect(wear(20, 10)).not.toMatch(/umbrella/);
  });
});

describe("sunrise/sunset + UV peak", () => {
  it("adds a sunrise/sunset question with localized times and daylight length", () => {
    const f = generateCityFaqs("Cairo", "Egypt", mk({}, [{ sunrise: "2026-08-08T06:05", sunset: "2026-08-08T20:45" }, {}]));
    const sun = q(f, "sunrise and sunset in Cairo");
    expect(sun?.a).toMatch(/06:05/);
    expect(sun?.a).toMatch(/20:45/);
    expect(sun?.a).toMatch(/14 hours and 40 minutes/);
  });
  it("omits the sunrise question when the day has no sun times", () => {
    expect(hasQ(generateCityFaqs("X", "Y", mk({}, [{}, {}])), "sunrise and sunset")).toBe(false);
  });
  it("appends the UV peak clause only when the day's max exceeds the current index", () => {
    expect(q(generateCityFaqs("Cairo", "Egypt", mk({ uvIndex: 3 }, [{ uvIndexMax: 9 }, {}])), "UV index")?.a).toMatch(/peaks at around 9/);
    expect(q(generateCityFaqs("Oslo", "Norway", mk({ uvIndex: 3 }, [{ uvIndexMax: 3 }, {}])), "UV index")?.a).not.toMatch(/peaks/);
  });
  it("UV advice reflects the day's peak, not just the current reading", () => {
    // current is low (2) but the day peaks at 8 → still recommend protection
    expect(q(generateCityFaqs("X", "Y", mk({ uvIndex: 2 }, [{ uvIndexMax: 8 }, {}])), "UV index")?.a).toMatch(/recommended/);
  });
});

describe("rain amount detail", () => {
  it("appends the forecast rain amount when >= 1 mm", () => {
    const wet = generateCityFaqs("Bergen", "Norway", mk({ weatherCode: 61 }, [{ precipitationSum: 8 }, {}]));
    expect(q(wet, "Why is it raining in Bergen today?")?.a).toMatch(/8 mm/);
    const tmr = generateCityFaqs("Bergen", "Norway", mk({ weatherCode: 0 }, [{}, { precipitationSum: 5 }]));
    expect(q(tmr, "Will it rain in Bergen tomorrow?")?.a).toMatch(/5 mm/);
  });
  it("omits the rain amount below 1 mm (and when the field is absent)", () => {
    expect(q(generateCityFaqs("X", "Y", mk({ weatherCode: 61 }, [{ precipitationSum: 0 }, {}])), "Why is it raining")?.a).not.toMatch(/mm/);
    expect(q(generateCityFaqs("X", "Y", mk({ weatherCode: 0 }, [{}, {}])), "Will it rain in X tomorrow?")?.a).not.toMatch(/mm/);
  });
});

describe("null-safety + universal invariants", () => {
  it("does not crash and degrades gracefully with NO daily data", () => {
    const f = generateCityFaqs("Reykjavik", "Iceland", mk({}, []));
    expect(f.length).toBeGreaterThanOrEqual(6);
    expect(q(f, "Will it rain in Reykjavik tomorrow?")?.a).toMatch(/city weather page/);
    // today's range clause is omitted when daily[0] is missing
    expect(q(f, "weather like in Reykjavik today")?.a).not.toMatch(/range is/);
  });
  it("every FAQ has a non-empty question (naming the city) and answer", () => {
    for (const f of generateCityFaqs("Paris", "France", mk({ weatherCode: 61 }))) {
      expect(f.q).toContain("Paris");
      expect(f.a.trim().length).toBeGreaterThan(0);
    }
  });
});
