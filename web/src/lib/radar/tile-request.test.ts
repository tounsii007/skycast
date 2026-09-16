import { describe, it, expect, vi, afterEach } from "vitest";
import { parseRadarTilePath } from "./tile-request";

const NOW = Date.parse("2026-09-16T22:14:00Z");
afterEach(() => vi.useRealTimers());

describe("radar tile path validation", () => {
  it("accepts a current DWD tile over Berlin and builds the WMS URL", () => {
    const t = parseRadarTilePath(["dwd", "20260916T2210Z", "7", "68", "41.png"], NOW);
    expect(t).not.toBeNull();
    expect(t!.provider.id).toBe("dwd");
    expect(t!.upstream.startsWith("https://maps.dwd.de/geoserver/dwd/wms?")).toBe(true);
    expect(t!.upstream).toContain("TIME=2026-09-16T22%3A10%3A00Z");
  });
  it("accepts an MRMS tile with second precision", () => {
    expect(parseRadarTilePath(["noaa", "20260916T221205Z", "6", "16", "23.png"], NOW)).not.toBeNull();
  });
  it("rejects an unknown provider", () => {
    expect(parseRadarTilePath(["rain" + "viewer", "20260916T2210Z", "7", "68", "41.png"], NOW)).toBeNull();
    expect(parseRadarTilePath(["knmi", "20260916T2210Z", "7", "68", "41.png"], NOW)).toBeNull();
  });
  it("rejects bad, misaligned, stale and future times", () => {
    expect(parseRadarTilePath(["dwd", "2026-09-16T22:10:00Z", "7", "68", "41.png"], NOW)).toBeNull();
    expect(parseRadarTilePath(["dwd", "20260916T2212Z", "7", "68", "41.png"], NOW)).toBeNull();
    expect(parseRadarTilePath(["dwd", "20260916T1500Z", "7", "68", "41.png"], NOW)).toBeNull();
    expect(parseRadarTilePath(["dwd", "20260917T0010Z", "7", "68", "41.png"], NOW)).toBeNull();
    expect(parseRadarTilePath(["msc", "20260916T2210Z", "6", "17", "22.png"], NOW)).toBeNull(); // MSC is PT6M
  });
  it("rejects zooms outside 1..maxZoom and tiles outside the radar box", () => {
    expect(parseRadarTilePath(["dwd", "20260916T2210Z", "0", "0", "0.png"], NOW)).toBeNull();
    expect(parseRadarTilePath(["dwd", "20260916T2210Z", "12", "2200", "1343.png"], NOW)).toBeNull();
    expect(parseRadarTilePath(["dwd", "20260916T2210Z", "7", "20", "41.png"], NOW)).toBeNull(); // over the Pacific
    expect(parseRadarTilePath(["fmi", "20260916T2210Z", "7", "68", "41.png"], NOW)).toBeNull(); // Berlin is not in FMI's box
  });
  it("rejects malformed segments", () => {
    expect(parseRadarTilePath(["dwd", "20260916T2210Z", "7", "68", "41.jpg"], NOW)).toBeNull();
    expect(parseRadarTilePath(["dwd", "20260916T2210Z", "7", "68"], NOW)).toBeNull();
    expect(parseRadarTilePath(["dwd", "20260916T2210Z", "7", "-1", "41.png"], NOW)).toBeNull();
    expect(parseRadarTilePath(["dwd", "20260916T2210Z", "7", "68", "..%2F41.png"], NOW)).toBeNull();
    expect(parseRadarTilePath(["dwd", "20260916T2210Z", "7", "68", "41.png", "x"], NOW)).toBeNull();
  });
});
