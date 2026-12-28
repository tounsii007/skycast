import { describe, it, expect, afterEach, vi } from "vitest";
import { fetchOfficialWarnings, fetchOfficialWarningsResult } from "@/lib/warnings";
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

    const res = await fetchOfficialWarnings(place(), "en");
    expect(res).toEqual([alert]);
    expect(url.startsWith("/api/warnings?")).toBe(true);
    const q = new URLSearchParams(url.split("?")[1]);
    expect(q.get("lat")).toBe("50.11");
    expect(q.get("lon")).toBe("8.68");
    expect(q.get("country")).toBe("DE");
    expect(q.get("name")).toBe("Frankfurt am Main");
    expect(q.get("admin1")).toBe("Hesse");
  });

  it("localizes a classified warning into the active language (title from kind+level, detail=area)", async () => {
    const raw: WeatherAlert = {
      id: "h1", severity: "warning", icon: "🥵",
      title: "Red High-temperature Warning", detail: "Kreis Marburg-Biedenkopf — extreme heat",
      source: "Meteoalarm", kind: "heat", area: "Kreis Marburg-Biedenkopf",
    };
    vi.stubGlobal("fetch", vi.fn(async () => okJson({ warnings: [raw] })));
    const [de] = await fetchOfficialWarnings(place(), "de");
    expect(de.title).toBe("Hitze · Rot"); // warning → red level
    expect(de.detail).toBe("Kreis Marburg-Biedenkopf"); // proper-noun area, verbatim
    expect(de.severity).toBe("warning"); // other fields preserved
  });

  it("falls back to the upstream English text when the kind is unknown", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => okJson({ warnings: [alert] })));
    const [en] = await fetchOfficialWarnings(place(), "de");
    expect(en.title).toBe("Red Warning"); // no kind → unchanged
    expect(en.detail).toBe("Severe Thunderstorm");
  });

  it("returns [] immediately (no fetch) when the place has no country code", async () => {
    const f = vi.fn();
    vi.stubGlobal("fetch", f);
    expect(await fetchOfficialWarnings(place({ countryCode: "" }), "en")).toEqual([]);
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
    await fetchOfficialWarnings(place({ name: undefined as unknown as string, admin1: undefined }), "en");
    const q = new URLSearchParams(url.split("?")[1]);
    expect(q.get("name")).toBe("");
    expect(q.get("admin1")).toBe("");
  });

  it("returns [] on a non-ok response", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => ({ ok: false, json: async () => ({}) })));
    expect(await fetchOfficialWarnings(place(), "en")).toEqual([]);
  });

  it("returns [] when the payload shape is unexpected (warnings not an array)", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => okJson({ warnings: "boom" })));
    expect(await fetchOfficialWarnings(place(), "en")).toEqual([]);
  });

  it("returns [] when warnings is absent from the payload", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => okJson({})));
    expect(await fetchOfficialWarnings(place(), "en")).toEqual([]);
  });

  it("requires a recent verification time before showing an empty all-clear", async () => {
    const fetch = vi.fn().mockResolvedValueOnce(okJson({ status: "ok", warnings: [], checkedAt: null }))
      .mockResolvedValueOnce(okJson({ status: "ok", warnings: [], checkedAt: new Date(Date.now() - 3_600_000).toISOString() }))
      .mockResolvedValueOnce(okJson({ status: "ok", warnings: [], checkedAt: new Date().toISOString() }));
    vi.stubGlobal("fetch", fetch);
    await expect(fetchOfficialWarningsResult(place(), "en")).resolves.toMatchObject({ status: "unavailable" });
    await expect(fetchOfficialWarningsResult(place(), "en")).resolves.toMatchObject({ status: "unavailable" });
    await expect(fetchOfficialWarningsResult(place(), "en")).resolves.toMatchObject({ status: "ok" });
  });

  it("preserves readable warnings when another entry is invalid", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(okJson({ status: "ok", warnings: [null, alert], checkedAt: new Date().toISOString() })));
    await expect(fetchOfficialWarningsResult(place(), "en")).resolves.toMatchObject({ status: "partial", warnings: [alert] });
  });

  it("swallows fetch rejections and returns []", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => Promise.reject(new Error("offline"))));
    expect(await fetchOfficialWarnings(place(), "en")).toEqual([]);
  });

  it("forwards the AbortSignal to fetch", async () => {
    const f = vi.fn(async (url: string, init?: RequestInit) => {
      void url;
      void init;
      return okJson({ warnings: [] });
    });
    vi.stubGlobal("fetch", f);
    const ctrl = new AbortController();
    await fetchOfficialWarnings(place(), "en", ctrl.signal);
    expect(f.mock.calls[0][1]).toMatchObject({ signal: ctrl.signal });
  });
});
