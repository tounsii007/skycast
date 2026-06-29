import { afterEach, describe, expect, it, vi } from "vitest";
import { eccc } from "./eccc";
import { __clearWarnCache } from "../http";
import type { WarnCtx } from "../types";

// ECCC adapter — MSC GeoMet WMS GetFeatureInfo JSON (server-side point match).

const okJson = (obj: unknown) =>
  new Response(JSON.stringify(obj), { status: 200, headers: { "content-type": "application/json" } });
const ctx = (): WarnCtx => ({ country: "CA", name: "Ottawa", admin1: "Ontario", lat: 45.42, lon: -75.7 });
const future = new Date(Date.now() + 3 * 3600_000).toISOString();
const props = (p: Record<string, string>) => ({ properties: p });

afterEach(() => {
  vi.unstubAllGlobals();
  __clearWarnCache();
});

describe("eccc adapter", () => {
  it("requests Current-Alerts with a lat-first EPSG:4326 bbox + JSON info", async () => {
    let url = "";
    vi.stubGlobal("fetch", vi.fn(async (i: string | URL | Request) => { url = String(i); return okJson({ features: [] }); }));
    await eccc(ctx());
    expect(url).toContain("query_layers=Current-Alerts");
    expect(url).toContain("info_format=application/json");
    expect(url).toContain("bbox=45.3700,-75.7500,45.4700,-75.6500"); // minLat,minLon,maxLat,maxLon
  });

  it("maps alert_type/colour → tier, alert_name_en → kind, source ECCC", async () => {
    vi.stubGlobal("fetch", vi.fn(async () =>
      okJson({ features: [
        props({ id: "1", alert_type: "warning", alert_name_en: "heat warning", risk_colour_en: "red", feature_name_en: "Ottawa Region", expiration_datetime: future }),
        props({ id: "2", alert_type: "advisory", alert_name_en: "fog advisory", risk_colour_en: "yellow", feature_name_en: "Ottawa Region", expiration_datetime: future }),
      ] }),
    ));
    const out = await eccc(ctx());
    expect(out[0]).toMatchObject({ id: "1", severity: "warning", kind: "heat", source: "ECCC", area: "Ottawa Region" });
    expect(out[1]).toMatchObject({ severity: "advisory", kind: "fog" });
  });

  it("returns [] when GeoMet reports no features at the point", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => okJson({ type: "FeatureCollection", features: [] })));
    expect(await eccc(ctx())).toEqual([]);
  });
});
