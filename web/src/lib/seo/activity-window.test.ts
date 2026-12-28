import { expect, it } from "vitest";
import { activityWindow, activityWindowLabel, type ActivityForecast } from "./activity-window";

const fixture = (): ActivityForecast => ({ now: "2026-10-15T10:15", timezone: "Asia/Tokyo", hours:
  Array.from({ length: 72 }, (_, i) => ({ time: new Date(Date.UTC(2026, 9, 15, i)).toISOString().slice(0, 16),
    temp: i % 24 < 8 ? 4 : 23, windSpeed: 5, precipProb: i % 24 === 2 ? 90 : 0,
    cloudCover: 10, weatherCode: 1, isDay: i % 24 >= 8 && i % 24 < 18 })) });

it("scores the upcoming camping night including cold and rain after midnight", () => {
  const result = activityWindow("camping", fixture())!;
  expect(result.start).toBe("2026-10-15T20:00");
  expect(result.end).toBe("2026-10-16T07:00");
  expect(result.temp).toBe(4);
  expect(result.precip).toBe(90);
  expect(result.score).toBeLessThan(50);
});
it("uses evening hours for grilling, not the rain maximum from the night", () => {
  const result = activityWindow("grilling", fixture())!;
  expect(result.start).toBe("2026-10-15T18:00");
  expect(result.end).toBe("2026-10-15T22:00");
  expect(result.precip).toBe(0);
});
it("moves a completed evening to tomorrow and rejects gaps and missing values", () => {
  const forecast = fixture(); forecast.now = "2026-10-15T23:00";
  expect(activityWindow("grilling", forecast)?.start).toBe("2026-10-16T18:00");
  forecast.hours[42].temp = NaN;
  expect(activityWindow("grilling", forecast)).toBeNull();
  const gap = fixture(); gap.hours.splice(21, 1);
  expect(activityWindow("camping", gap)).toBeNull();
});
it("starts daytime activities at the next forecast hour and labels local dates without host timezone shifts", () => {
  const result = activityWindow("running", fixture())!;
  expect(result.start).toBe("2026-10-15T11:00");
  expect(activityWindowLabel(result.start, result.end, result.timezone, "de")).toContain("11:00");
  expect(activityWindowLabel(result.start, result.end, result.timezone, "de")).toContain("Asia/Tokyo");
});
