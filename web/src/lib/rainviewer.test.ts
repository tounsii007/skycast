import { describe, it, expect, afterEach, vi } from "vitest";
import {
  getRainViewer,
  radarTileUrl,
  satelliteTileUrl,
} from "@/lib/rainviewer";

// RainViewer radar/satellite client. Frame metadata comes from the same-origin
// /api/radar proxy; the returned `host` is OUR tile proxy (the browser must never
// name a RainViewer origin). Tests assert the normalization + tile-template build.

const TILE_PROXY = "/api/tiles/rainviewer";
const ok = (json: unknown) => ({ ok: true, json: async () => json });

describe("getRainViewer", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("flattens past + nowcast radar and tags each frame", async () => {
    const f = vi.fn().mockResolvedValue(
      ok({
        radar: {
          past: [
            { time: 1, path: "/v2/radar/1" },
            { time: 2, path: "/v2/radar/2" },
          ],
          nowcast: [{ time: 3, path: "/v2/radar/3" }],
        },
        satellite: { infrared: [{ time: 9, path: "/v2/satellite/9" }] },
      }),
    );
    vi.stubGlobal("fetch", f);

    const data = await getRainViewer();
    expect(String(f.mock.calls[0][0])).toBe("/api/radar"); // same-origin proxy
    expect(data.host).toBe(TILE_PROXY); // host swapped to our tile proxy
    expect(data.radar.map((r) => r.kind)).toEqual(["past", "past", "nowcast"]);
    expect(data.radar[0]).toEqual({ time: 1, path: "/v2/radar/1", kind: "past" });
    expect(data.satellite).toEqual([{ time: 9, path: "/v2/satellite/9" }]);
  });

  it("tolerates missing radar/satellite sections (defaults to empty arrays)", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(ok({})));
    const data = await getRainViewer();
    expect(data.radar).toEqual([]);
    expect(data.satellite).toEqual([]);
    expect(data.host).toBe(TILE_PROXY);
  });

  it("throws when /api/radar is unavailable", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, json: async () => ({}) }));
    await expect(getRainViewer()).rejects.toThrow("RainViewer unavailable");
  });

  it("forwards the caller's AbortSignal to fetch", async () => {
    const f = vi.fn().mockResolvedValue(ok({}));
    vi.stubGlobal("fetch", f);
    const ctrl = new AbortController();
    await getRainViewer(ctrl.signal);
    expect(f.mock.calls[0][1]).toMatchObject({ signal: ctrl.signal });
  });
});

describe("tile URL builders", () => {
  it("builds a radar tile template against the proxy host", () => {
    const url = radarTileUrl(TILE_PROXY, "/v2/radar/abc");
    expect(url).toBe("/api/tiles/rainviewer/v2/radar/abc/256/{z}/{x}/{y}/4/1_1.png");
  });

  it("honors a custom color scheme and the snow flag", () => {
    expect(radarTileUrl(TILE_PROXY, "/v2/radar/abc", 6, false)).toBe(
      "/api/tiles/rainviewer/v2/radar/abc/256/{z}/{x}/{y}/6/1_0.png",
    );
  });

  it("builds a satellite tile template", () => {
    expect(satelliteTileUrl(TILE_PROXY, "/v2/satellite/xyz")).toBe(
      "/api/tiles/rainviewer/v2/satellite/xyz/256/{z}/{x}/{y}/0/0_0.png",
    );
  });
});
