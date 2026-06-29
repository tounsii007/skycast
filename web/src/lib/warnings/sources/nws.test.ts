import { afterEach, describe, expect, it, vi } from "vitest";
import { nws } from "./nws";
import { __clearWarnCache } from "../http";
import type { WarnCtx } from "../types";

// NWS adapter — api.weather.gov exact-point GeoJSON, normalized to the Warn shape.

const okJson = (obj: unknown) =>
  new Response(JSON.stringify(obj), { status: 200, headers: { "content-type": "application/json" } });
const feature = (props: Record<string, string>) => ({ properties: props });
const ctx = (lat: number, lon: number): WarnCtx => ({ country: "US", name: "", admin1: "", lat, lon });

afterEach(() => {
  vi.unstubAllGlobals();
  __clearWarnCache();
});

describe("nws adapter", () => {
  it("forwards a 4-dp point query with a descriptive User-Agent", async () => {
    let url = "";
    let headers: Record<string, string> | undefined;
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: string | URL | Request, init?: RequestInit) => {
        url = String(input);
        headers = init?.headers as Record<string, string>;
        return okJson({ features: [] });
      }),
    );
    await nws(ctx(40.7128, -74.006));
    expect(url).toContain("api.weather.gov/alerts/active?point=40.7128,-74.0060");
    expect(headers?.["User-Agent"]).toContain("weathervio");
  });

  it("normalizes features to the Warn shape and maps severity", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        okJson({
          features: [
            feature({ id: "urn:nws:1", event: "Tornado Warning", severity: "Extreme", headline: "Tornado Warning issued for the area", areaDesc: "Some County" }),
            feature({ id: "urn:nws:2", event: "Flood Watch", severity: "Moderate", headline: "Flooding possible", areaDesc: "River Basin" }),
          ],
        }),
      ),
    );
    const out = await nws(ctx(30, -90));
    expect(out).toHaveLength(2);
    // Severity desc sort puts the Extreme (warning) first.
    expect(out[0]).toMatchObject({ id: "urn:nws:1", severity: "warning", title: "Tornado Warning", source: "NWS" });
    expect(out[1]).toMatchObject({ severity: "watch", icon: "🌊", source: "NWS" });
  });

  it("caps output at 6 (unbounded-output guard)", async () => {
    const features = Array.from({ length: 12 }, (_, i) =>
      feature({ id: `a${i}`, event: "Heat Advisory", severity: "Minor", areaDesc: `Zone ${i}` }),
    );
    vi.stubGlobal("fetch", vi.fn(async () => okJson({ features })));
    expect(await nws(ctx(30, -90))).toHaveLength(6);
  });

  it("returns [] for non-finite coords without fetching", async () => {
    const f = vi.fn();
    vi.stubGlobal("fetch", f);
    expect(await nws(ctx(Number.NaN, -90))).toEqual([]);
    expect(f).not.toHaveBeenCalled();
  });

  it("throws on a non-ok response (dispatcher degrades to [])", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("nope", { status: 500 })));
    await expect(nws(ctx(30, -90))).rejects.toThrow();
  });
});
