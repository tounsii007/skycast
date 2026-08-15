// @vitest-environment jsdom
//
// Accessibility net for the SSR forecast tables shipped as the no-JS / crawlable fallback
// to the interactive charts + WebGL map (AccessibleForecastTable, MajorCitiesTable). These
// are the accessible alternative, so proper table semantics (caption, column + row headers
// with scope) are the whole point — exactly what axe verifies.
import { afterAll, describe, expect, it, vi } from "vitest";
import { render, cleanup } from "@testing-library/react";
import axe from "axe-core";
import { AccessibleForecastTable } from "./AccessibleForecastTable";
import { MajorCitiesTable } from "./MajorCitiesTable";
import type { HourRow, DailyRow } from "@/lib/weather/table-rows";

// MajorCitiesTable's temperature figures read the active unit system via useLocation();
// rendered here without a LocationProvider, so stub it (metric) like the dashboard tests do.
vi.mock("@/lib/location-context", () => ({ useLocation: () => ({ units: "metric" }) }));

const JSDOM_BLIND_RULES = {
  "color-contrast": { enabled: false },
  region: { enabled: false },
  "landmark-one-main": { enabled: false },
  "page-has-heading-one": { enabled: false },
} as const;

async function violations(ui: React.ReactElement) {
  const { container } = render(ui);
  const results = await axe.run(container, { rules: JSDOM_BLIND_RULES, elementRef: false });
  return results.violations.map((v) => ({ id: v.id, impact: v.impact, help: v.help }));
}

const hourRows: HourRow[] = [
  { time: "12:00", temp: 21, precipProb: 40, precip: 0.4, wind: 13 },
  { time: "13:00", temp: 22, precipProb: 20, precip: 0, wind: 15 },
];
const dayRows: DailyRow[] = [
  { date: "2026-07-14", tempMax: 26, tempMin: 14, precipProb: 31, wind: 23 },
  { date: "2026-07-15", tempMax: 28, tempMin: 16, precipProb: 10, wind: 18 },
];

afterAll(cleanup);

describe("a11y (axe) — accessible forecast tables", () => {
  it("hourly figure table has no semantic violations", async () => {
    const v = await violations(<AccessibleForecastTable kind="hourly" rows={hourRows} lang="en" caption="Hourly example" summary="next hours" />);
    expect(v, JSON.stringify(v, null, 2)).toEqual([]);
  });

  it("daily collapsible table has no semantic violations", async () => {
    const v = await violations(<AccessibleForecastTable kind="daily" rows={dayRows} lang="en" caption="Show as table" collapsible />);
    expect(v, JSON.stringify(v, null, 2)).toEqual([]);
  });

  it("MajorCitiesTable has no semantic violations", async () => {
    const rows = [
      { name: "London", country: "United Kingdom", countryCode: "GB", href: "/weather/united-kingdom/london", temp: 18, high: 21, low: 12, code: 2, isDay: true, condition: "Partly cloudy" },
      { name: "Tokyo", country: "Japan", countryCode: "JP", href: "/weather/japan/tokyo", temp: 29, high: 31, low: 24, code: 0, isDay: true, condition: "Clear sky" },
    ];
    const v = await violations(<MajorCitiesTable rows={rows} lang="en" />);
    expect(v, JSON.stringify(v, null, 2)).toEqual([]);
  });

  it("renders real column headers with scope + a caption", () => {
    const { container } = render(<AccessibleForecastTable kind="hourly" rows={hourRows} lang="en" caption="Hourly example" />);
    expect(container.querySelector("caption")?.textContent).toContain("Hourly example");
    const colHeaders = Array.from(container.querySelectorAll('th[scope="col"]'));
    expect(colHeaders.length).toBe(5);
    expect(container.querySelectorAll('th[scope="row"]').length).toBe(hourRows.length);
  });

  it("renders nothing for empty rows", () => {
    const { container } = render(<AccessibleForecastTable kind="hourly" rows={[]} lang="en" caption="x" />);
    expect(container.querySelector("table")).toBeNull();
  });

  it("localizes headers for German", () => {
    const { container } = render(<AccessibleForecastTable kind="daily" rows={dayRows} lang="de" caption="Tabelle" />);
    expect(container.textContent).toContain("Datum");
    expect(container.textContent).toContain("Max (°C)");
  });
});
