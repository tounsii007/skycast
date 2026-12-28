// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import type { Forecast } from "@/lib/types";

let forecast: Forecast | null = null;
vi.mock("@/lib/forecast-context", () => ({ useForecastData: () => ({ forecast }) }));
vi.mock("next/dynamic", () => ({ default: () => () => <div data-testid="radar">Radar</div> }));
import { OverviewRadar } from "./OverviewRadar";

afterEach(() => { cleanup(); forecast = null; });
describe("OverviewRadar", () => {
  it("keeps radar absent without a forecast or in dry weather", () => {
    const { rerender } = render(<OverviewRadar />);
    expect(screen.queryByTestId("radar")).toBeNull();
    forecast = { current: { time: "2026-12-01T10:00", weatherCode: 0 }, hourly: [] } as unknown as Forecast;
    rerender(<OverviewRadar />);
    expect(screen.queryByTestId("radar")).toBeNull();
  });
  it("provides radar context when it is raining", () => {
    forecast = { current: { time: "2026-12-01T10:00", weatherCode: 61 }, hourly: [] } as unknown as Forecast;
    render(<OverviewRadar />);
    expect(screen.getByTestId("radar")).toBeInTheDocument();
  });
});
