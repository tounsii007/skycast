import { describe, it, expect } from "vitest";
import {
  RADAR_PROVIDERS,
  WEB_MERCATOR_HALF,
  isValidFrameTime,
  observedTimesFromCapabilities,
  parseTimeDimension,
  parseTimeToken,
  pickFrames,
  radarAttribution,
  tileBbox3857,
  tileRangeFor,
  toTimeToken,
  wmsTileUrl,
} from "./providers";

const iso = (s: string) => Date.parse(s);

describe("tile bbox math (XYZ → EPSG:3857)", () => {
  it("z0 is the whole Web-Mercator square", () => {
    const [minx, miny, maxx, maxy] = tileBbox3857(0, 0, 0);
    expect(minx).toBeCloseTo(-WEB_MERCATOR_HALF, 3);
    expect(miny).toBeCloseTo(-WEB_MERCATOR_HALF, 3);
    expect(maxx).toBeCloseTo(WEB_MERCATOR_HALF, 3);
    expect(maxy).toBeCloseTo(WEB_MERCATOR_HALF, 3);
  });
  it("z1 tiles are the four quadrants, y counted from the north", () => {
    expect(tileBbox3857(1, 0, 0)).toEqual([-WEB_MERCATOR_HALF, 0, 0, WEB_MERCATOR_HALF]);
    expect(tileBbox3857(1, 1, 1)).toEqual([0, -WEB_MERCATOR_HALF, WEB_MERCATOR_HALF, 0]);
  });
  it("the z7 tile holding Munich contains Munich's projected point", () => {
    // Munich 11.575E 48.137N → tile 7/68/44.
    const [minx, miny, maxx, maxy] = tileBbox3857(7, 68, 44);
    const x = (11.575 * WEB_MERCATOR_HALF) / 180;
    const y = (Math.log(Math.tan(Math.PI / 4 + (48.137 * Math.PI) / 360)) * WEB_MERCATOR_HALF) / Math.PI;
    expect(x).toBeGreaterThan(minx);
    expect(x).toBeLessThan(maxx);
    expect(y).toBeGreaterThan(miny);
    expect(y).toBeLessThan(maxy);
    expect(maxx - minx).toBeCloseTo((2 * WEB_MERCATOR_HALF) / 128, 6);
  });
  it("tile ranges cover the provider box", () => {
    const r = tileRangeFor(RADAR_PROVIDERS.dwd.bounds, 7);
    expect(r.minX).toBeLessThanOrEqual(68);
    expect(r.maxX).toBeGreaterThanOrEqual(68);
    expect(r.minY).toBeLessThanOrEqual(41);
    expect(r.maxY).toBeGreaterThanOrEqual(44);
  });
  it("builds a WMS 1.3.0 GetMap URL with explicit TIME and the tile bbox", () => {
    const u = new URL(wmsTileUrl(RADAR_PROVIDERS.fmi, iso("2026-09-16T22:10:00Z"), 7, 72, 36));
    expect(u.origin).toBe("https://openwms.fmi.fi");
    expect(u.searchParams.get("REQUEST")).toBe("GetMap");
    expect(u.searchParams.get("VERSION")).toBe("1.3.0");
    expect(u.searchParams.get("CRS")).toBe("EPSG:3857");
    expect(u.searchParams.get("LAYERS")).toBe("Radar:suomi_rr_eureffin");
    expect(u.searchParams.get("TIME")).toBe("2026-09-16T22:10:00Z");
    expect(u.searchParams.get("WIDTH")).toBe("256");
    expect(u.searchParams.get("TRANSPARENT")).toBe("true");
    expect(u.searchParams.get("BBOX")!.split(",")).toHaveLength(4);
  });
});

describe("time tokens", () => {
  it("round-trips minute and second precision", () => {
    const a = iso("2026-09-16T22:10:00Z");
    const b = iso("2026-09-16T22:10:14Z");
    expect(toTimeToken(a)).toBe("20260916T2210Z");
    expect(toTimeToken(b)).toBe("20260916T221014Z");
    expect(parseTimeToken("20260916T2210Z")).toBe(a);
    expect(parseTimeToken("20260916T221014Z")).toBe(b);
  });
  it("rejects malformed or overflowing tokens", () => {
    for (const bad of ["2026-09-16T22:10Z", "20261316T2210Z", "20260916T2510Z", "20260916T2210", "x", "20260916T2260Z"]) {
      expect(parseTimeToken(bad), bad).toBeNull();
    }
  });
  it("accepts only step-aligned times inside the last 3 h (MRMS: any second)", () => {
    const now = iso("2026-09-16T22:14:00Z");
    expect(isValidFrameTime(RADAR_PROVIDERS.dwd, iso("2026-09-16T22:10:00Z"), now)).toBe(true);
    expect(isValidFrameTime(RADAR_PROVIDERS.dwd, iso("2026-09-16T22:12:00Z"), now)).toBe(false);
    expect(isValidFrameTime(RADAR_PROVIDERS.msc, iso("2026-09-16T22:12:00Z"), now)).toBe(true);
    expect(isValidFrameTime(RADAR_PROVIDERS.msc, iso("2026-09-16T22:10:00Z"), now)).toBe(false);
    expect(isValidFrameTime(RADAR_PROVIDERS.noaa, iso("2026-09-16T22:12:05Z"), now)).toBe(true);
    expect(isValidFrameTime(RADAR_PROVIDERS.dwd, iso("2026-09-16T18:00:00Z"), now)).toBe(false); // > 3 h old
    expect(isValidFrameTime(RADAR_PROVIDERS.dwd, iso("2026-09-17T00:10:00Z"), now)).toBe(false); // future
  });
});

describe("capabilities TIME parsing", () => {
  it("expands start/end/period ranges and comma lists", () => {
    expect(parseTimeDimension("2026-09-16T21:00:00.000Z/2026-09-16T21:15:00.000Z/PT5M")).toEqual([
      iso("2026-09-16T21:00:00Z"),
      iso("2026-09-16T21:05:00Z"),
      iso("2026-09-16T21:10:00Z"),
      iso("2026-09-16T21:15:00Z"),
    ]);
    expect(parseTimeDimension("2026-09-16T22:10:14.000Z,2026-09-16T22:07:50.000Z")).toEqual([iso("2026-09-16T22:07:50Z"), iso("2026-09-16T22:10:14Z")]);
    expect(parseTimeDimension("2026-09-16T19:12:00Z/2026-09-16T22:12:00Z/PT6M")).toHaveLength(31);
  });
  it("starts a long range at the floor instead of enumerating days", () => {
    const t = parseTimeDimension("2026-09-13T00:00:00.000Z/2026-09-17T00:10:00.000Z/PT5M", iso("2026-09-16T23:59:00Z"));
    expect(t[0]).toBe(iso("2026-09-17T00:00:00Z"));
    expect(t).toHaveLength(3);
  });
  it("DWD: cuts the +2 h forecast steps at the newest REFERENCE_TIME", () => {
    const xml = `<Layer queryable="1"><Name>Niederschlagsradar</Name>
      <Dimension name="time" default="current" units="ISO8601">2026-09-13T00:00:00.000Z/2026-09-17T00:10:00.000Z/PT5M</Dimension>
      <Dimension name="REFERENCE_TIME" default="2026-09-16T22:10:00.000Z" units="ISO8601">2026-09-16T22:00:00.000Z,2026-09-16T22:05:00.000Z,2026-09-16T22:10:00.000Z</Dimension></Layer>`;
    const now = iso("2026-09-16T22:14:00Z");
    const times = observedTimesFromCapabilities(xml, now);
    expect(times[times.length - 1]).toBe(iso("2026-09-16T22:10:00Z"));
    expect(times.every((t) => t <= iso("2026-09-16T22:10:00Z"))).toBe(true);
    expect(times[0]).toBeGreaterThanOrEqual(now - 3 * 3600_000);
  });
  it("never lists a time in the future even without REFERENCE_TIME", () => {
    const xml = `<Dimension name="time" units="ISO8601">2026-09-16T22:00:00Z/2026-09-16T23:00:00Z/PT5M</Dimension>`;
    const now = iso("2026-09-16T22:14:00Z");
    expect(observedTimesFromCapabilities(xml, now).at(-1)).toBe(iso("2026-09-16T22:10:00Z"));
  });
  it("picks at most 13 frames ~10 min apart over the last 2 h, newest included", () => {
    const five = parseTimeDimension("2026-09-16T19:00:00Z/2026-09-16T22:10:00Z/PT5M");
    const f = pickFrames(five);
    expect(f).toHaveLength(13);
    expect(f.at(-1)).toBe(iso("2026-09-16T22:10:00Z"));
    expect(f[0]).toBe(iso("2026-09-16T20:10:00Z"));
    // MRMS-style irregular ~2 min steps still land roughly 10 min apart.
    const irregular = [0, 118, 256, 375, 494, 611, 727, 844, 963, 1080, 1199, 1320].map((s) => iso("2026-09-16T22:00:00Z") + s * 1000);
    const g = pickFrames(irregular);
    for (let i = 1; i < g.length; i++) expect(g[i] - g[i - 1]).toBeGreaterThanOrEqual(8.5 * 60_000);
  });
});

describe("attribution", () => {
  it("names the licensor in the prescribed form", () => {
    expect(radarAttribution("dwd", "de")).toBe("Datenbasis: Deutscher Wetterdienst");
    expect(radarAttribution("dwd", "en")).toContain("Deutscher Wetterdienst");
    expect(radarAttribution("msc", "en")).toBe("Data Source: Environment and Climate Change Canada");
    expect(radarAttribution("msc", "fr")).toContain("Environnement et Changement climatique Canada");
    expect(radarAttribution("fmi", "en")).toContain("CC BY 4.0");
    expect(radarAttribution("noaa", "ja")).toContain("NOAA/NWS");
  });
});
