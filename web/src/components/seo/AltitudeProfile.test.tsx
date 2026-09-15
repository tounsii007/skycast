import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { AltitudeProfile, type AltitudeLabels } from "./AltitudeProfile";

// The altitude card on /ski-weather. It used to be a 340×200 viewBox that scaled with the card:
// ~800 px tall on desktop, a snow-line label that outgrew its fixed pill, and stations that were
// not drawn at all. These tests pin the rebuilt contract: the drawing fills a fixed-height box, the
// labels are HTML at the matching height, and the station verdicts follow the snow line.
const DE: AltitudeLabels = {
  summit: "Gipfel", mid: "Mittelstation", base: "Talstation", snow: "Schnee", bare: "aper",
  snowLine: "Schneegrenze {m} m", allSnow: "Schneegrenze unter der Basis – komplett Schnee", noSnow: "Schneegrenze über dem Gipfel – aper",
};
const html = (snowLineM: number | null, baseTemp = 7, baseM = 1051) =>
  renderToStaticMarkup(<AltitudeProfile baseM={baseM} snowLineM={snowLineM} baseTemp={baseTemp} labels={DE} />);
const topOf = (markup: string, attr: string) => {
  const m = markup.match(new RegExp(`${attr}[^>]*style="top:([\\d.]+)%`));
  return m ? Number(m[1]) : NaN;
};

describe("AltitudeProfile", () => {
  it("stretches the drawing into its box instead of scaling the card with the width", () => {
    const m = html(1870);
    expect(m).toContain('preserveAspectRatio="none"');
    expect(m).not.toMatch(/<svg[^>]*class="w-full"/);
  });

  it("labels the snow line in HTML at the height of the drawn line (Bariloche, 15.09.2026)", () => {
    const m = html(1870);
    expect(m).toContain("Schneegrenze 1870 m");
    // base 1051, summit 2451: 1870 m is 58.5 % of the way up → y = 182 − 0.585·166 = 84.9 → 42.4 %
    expect(topOf(m, "data-snowline")).toBeCloseTo(42.44, 1);
    expect(m).toContain("-translate-y-[calc(100%+6px)]"); // pill above the line
  });

  it("draws every station on the picture, at its own height", () => {
    const m = html(1870);
    expect(topOf(m, 'data-station="summit"')).toBeCloseTo(8, 1);
    expect(topOf(m, 'data-station="mid"')).toBeCloseTo(49.5, 1);
    expect(topOf(m, 'data-station="base"')).toBeCloseTo(91, 1);
  });

  it("gives each station the verdict of the snow line: summit snow, mid and base bare", () => {
    const m = html(1870);
    const verdicts = [...m.matchAll(/>(Schnee|aper)<\/span><\/div><\/li>/g)].map((x) => x[1]);
    expect(verdicts).toEqual(["Schnee", "aper", "aper"]);
  });

  it("puts the pill under the line when the line is close to the summit", () => {
    const m = html(2400);
    expect(m).toContain("translate-y-1.5");
    expect(m).not.toContain("-translate-y-[calc(100%+6px)]");
  });

  it("says 'all snow' when the line is under the base, and draws no line label", () => {
    const m = html(900);
    expect(m).toContain(DE.allSnow);
    expect(m).not.toContain("data-snowline");
    expect([...m.matchAll(/>(Schnee|aper)<\/span><\/div><\/li>/g)].map((x) => x[1])).toEqual(["Schnee", "Schnee", "Schnee"]);
  });

  it("says 'bare' when the line is above the summit", () => {
    const m = html(3200);
    expect(m).toContain(DE.noSnow);
    expect(m).not.toContain("data-snowline");
  });

  it("without a snow line, the stations fall back to the temperature there", () => {
    // base 1 °C: summit −8.1, mid −3.6 (snow), base 1 (bare)
    const m = html(null, 1);
    expect(m).not.toContain("data-snowline");
    expect([...m.matchAll(/>(Schnee|aper)<\/span><\/div><\/li>/g)].map((x) => x[1])).toEqual(["Schnee", "Schnee", "aper"]);
  });
});
