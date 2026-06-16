import { describe, it, expect, afterEach, vi } from "vitest";
import { fetchOfficialWarnings } from "@/lib/warnings";
import type { GeoPlace } from "@/lib/types";
import type { WeatherAlert } from "@/lib/alerts";

// CLIENT wrapper over the same-origin /api/warnings route. Builds the query from
// the active place and always degrades to [] (never throws) so a warnings outage
// can't break the dashboard.

const place = (over: Partial<GeoPlace> = {}): GeoPlace => ({
  id: 1,
  name: "Frankfurt am Main",
  latitude: 50.11,
  longitude: 8.68,
  country: "Germany",
  countryCode: "DE",
  admin1: "Hesse",
  timezone: "Europe/Berlin",
  ...over,
});

const alert: WeatherAlert = {
  id: "a1",
  severity: "warning",
  icon: "⛈️",
  title: "Red Warning",
  detail: "Severe Thunderstorm",
  source: "Meteoalarm",
};
const okJson = (obj: unknown) => ({ ok: true, json: async () => obj });

describe("fetchOfficialWarnings", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("builds the same-origin query from the place and returns the warnings", async () => {
    let url = "";
    const f = vi.fn(async (input: string) => {
      url = String(input);
      return okJson({ warnings: [alert] });
    });
    vi.stubGlobal("fetch", f);

    const res = await fetchOfficialWarnings(place());
    expect(res).toEqual([alert]);
    expect(url.startsWith("/api/warnings?")).toBe(true);
    const q = new URLSearchParams(url.split("?")[1]);
    expect(q.get("lat")).toBe("50.11");
    expect(q.get("lon")).toBe("8.68");
    expect(q.get("country")).toBe("DE");
    expect(q.get("name")).toBe("Frankfurt am Main");
    expect(q.get("admin1")).toBe("Hesse");
  });

  it("returns [] immediately (no fetch) when the place has no country code", async () => {
    const f = vi.fn();
    vi.stubGlobal("fetch", f);
    expect(await fetchOfficialWarnings(place({ countryCode: "" }))).toEqual([]);
    expect(f).not.toHaveBeenCalled();
  });

  it("tolerates a missing name/admin1 by sending empty strings", async () => {
    let url = "";
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: string) => {
        url = String(input);
        return okJson({ warnings: [] });
      }),
    );
    await fetchOfficialWarnings(place({ name: undefined as unknown as string, admin1: undefined }));
    const q = new URLSearchParams(url.split("?")[1]);
    expect(q.get("name")).toBe("");
    expect(q.get("admin1")).toBe("");
  });

  it("returns [] on a non-ok response", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => ({ ok: false, json: async () => ({}) })));
    expect(await fetchOfficialWarnings(place())).toEqual([]);
  });

  it("returns [] when the payload shape is unexpected (warnings not an array)", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => okJson({ warnings: "boom" })));
    expect(await fetchOfficialWarnings(place())).toEqual([]);
  });

  it("returns [] when warnings is absent from the payload", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => okJson({})));
    expect(await fetchOfficialWarnings(place())).toEqual([]);
  });

  it("swallows fetch rejections and returns []", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => Promise.reject(new Error("offline"))));
    expect(await fetchOfficialWarnings(place())).toEqual([]);
  });

  it("forwards the AbortSignal to fetch", async () => {
    const f = vi.fn(async (_url: string, _init?: RequestInit) => okJson({ warnings: [] }));
    vi.stubGlobal("fetch", f);
    const ctrl = new AbortController();
    await fetchOfficialWarnings(place(), ctrl.signal);
    expect(f.mock.calls[0][1]).toMatchObject({ signal: ctrl.signal });
  });
});
