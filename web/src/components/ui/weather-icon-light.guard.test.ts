import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

// GUARD (14.09.2026): the pale night/precip colours in lib/colors.ts ICON (#dfe7ff moon, #cdd9ff
// stars, #dcebff snow, #bcd6ff wind) are built for DARK cards and vanished on white — reported on
// the moon in the hourly strip. The light theme fixes them in globals.css through four classes.
// Both halves must survive: drop a class and the override silently stops applying; move the moon
// glow back inline and it outranks the light rule again.
const icon = readFileSync(join(__dirname, "AnimatedWeatherIcon.tsx"), "utf8");
const css = readFileSync(join(__dirname, "..", "..", "app", "globals.css"), "utf8");

describe("weather icons on light cards", () => {
  it("tags every pale element with its class", () => {
    expect(icon).toMatch(/fill=\{ICON\.moon\}[\s\S]{0,300}className="wx-moon"/);
    expect(icon).toMatch(/fill=\{ICON\.star\}\s*className="wx-star"/);
    expect(icon.match(/fill=\{ICON\.snow\}\s*className="wx-snow"/g)?.length).toBe(2);
    expect(icon).toContain('className="wx-wind" fill="none" stroke={ICON.wind}');
  });

  it("keeps the moon glow out of the inline style, so the light rule can win", () => {
    const moon = icon.slice(icon.indexOf("function Moon()"), icon.indexOf("function Cloud("));
    expect(moon).not.toMatch(/style=\{\{\s*filter/);
  });

  it("overrides all four in the light theme", () => {
    for (const cls of ["wx-moon", "wx-star", "wx-snow", "wx-wind"]) {
      expect(css, `no light-theme rule for .${cls}`).toMatch(new RegExp(`html\\[data-theme="light"\\] \\.${cls} \\{`));
    }
    // The dark-theme glow moved from inline into the stylesheet — it must still exist there.
    expect(css).toMatch(/\.wx-moon \{\s*filter: drop-shadow\(0 0 8px rgba\(190, 205, 255, 0\.55\)\);/);
  });
});
