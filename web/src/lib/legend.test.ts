import { describe, it, expect } from "vitest";
import { legendAriaLabel } from "./legend";

describe("legendAriaLabel", () => {
  it("summarizes title + first/last tick + unit", () => {
    expect(legendAriaLabel("Precipitation", ["0.2", "1", "5", "25"], "mm/h")).toBe("Precipitation: 0.2–25 mm/h");
  });

  it("works without a unit", () => {
    expect(legendAriaLabel("Clouds", ["0", "50", "100"])).toBe("Clouds: 0–100");
  });

  it("collapses a single tick to just that value", () => {
    expect(legendAriaLabel("Temp", ["20°"], "°C")).toBe("Temp: 20° °C");
  });

  it("does not show a degenerate range when first and last ticks are equal", () => {
    expect(legendAriaLabel("Temp", ["0", "0"])).toBe("Temp: 0");
  });

  it("falls back to the title alone when there are no ticks", () => {
    expect(legendAriaLabel("Wind", [])).toBe("Wind");
  });
});
