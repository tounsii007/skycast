import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { SunArc } from "./SunArc";

// SunArc hydrates, so Node's markup must equal the browser's. On 15.09.2026 one hour tick at FRA
// logged a hydration mismatch: sin/cos differ in the last bit between the two (lib/svg-coord.ts).
// The one-ulp replay for this and the other trig SVGs is svg-trig-hydration.test.tsx; these tests
// pin what it relies on here.

const props = { sunriseMin: 7 * 60 + 2, sunsetMin: 19 * 60 + 40, tz: "Europe/Berlin", riseLabel: "07:02", setLabel: "19:40", daylightLabel: "12h 38m" };

describe("SunArc", () => {
  it("draws one tick per whole hour of daylight, every coordinate with at most three decimals", () => {
    const html = renderToStaticMarkup(<SunArc {...props} />);
    expect(html.match(/r="1\.6"/g)).toHaveLength(12); // 08:00 … 19:00
    const attrs = [...html.matchAll(/\s(?:cx|cy|x|y)="(-?[\d.]+)"/g)].map((m) => m[1]);
    const path = [...html.matchAll(/\sd="([^"]+)"/g)].flatMap((m) => m[1].match(/-?\d+(?:\.\d+)?/g) ?? []);
    expect(attrs.length).toBeGreaterThan(12);
    for (const n of [...attrs, ...path]) expect(n).toMatch(/^-?\d+(\.\d{1,3})?$/);
  });

  it("leaves the clock-driven sun or moon marker to the browser", () => {
    // Mount-gated: the SSR HTML carries neither marker, so the time of day can never mismatch.
    const html = renderToStaticMarkup(<SunArc {...props} />);
    expect(html).not.toContain('fill="url(#sa-sun)"');
    expect(html).not.toContain('r="4.5"');
  });
});
