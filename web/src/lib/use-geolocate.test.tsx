// @vitest-environment jsdom
import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
import { renderHook, act, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { LocaleProvider } from "@/lib/i18n";
import { useGeolocate } from "@/lib/use-geolocate";

// On-demand precise device geolocation for a "locate me" gesture. Wraps
// getCurrentPosition, reverse-geocodes the fix into a localized GeoPlace, and
// exposes a status machine. The reverse-geocode goes through /api/revgeo (mocked
// here via fetch). The hook returns the place but does NOT itself setPlace.

const wrapper = ({ children }: { children: ReactNode }) => (
  <LocaleProvider>{children}</LocaleProvider>
);

// Install a geolocation stub that resolves to a fixed fix, or invokes the error
// callback with a given GeolocationPositionError-ish code.
function installGeo(
  impl: (
    success: (pos: { coords: { latitude: number; longitude: number } }) => void,
    error: (err: { code: number; PERMISSION_DENIED: number }) => void,
  ) => void,
) {
  Object.defineProperty(navigator, "geolocation", {
    configurable: true,
    value: { getCurrentPosition: vi.fn((s, e) => impl(s, e)) },
  });
}

const revgeoOk = (obj: unknown) => ({ ok: true, json: async () => obj });

describe("useGeolocate", () => {
  beforeEach(() => {
    // Reverse-geocode response used by reverseLocalizePlace.
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        revgeoOk({
          city: "Wien",
          principalSubdivision: "Wien",
          countryName: "Österreich",
          countryCode: "AT",
        }),
      ),
    );
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    // @ts-expect-error -- tearing down the stubbed accessor between tests
    delete navigator.geolocation;
  });

  it("starts idle", () => {
    installGeo(() => {});
    const { result } = renderHook(() => useGeolocate(), { wrapper });
    expect(result.current.status).toBe("idle");
  });

  it("resolves a reverse-geocoded place and ends in 'done'", async () => {
    installGeo((success) => success({ coords: { latitude: 48.2082, longitude: 16.3738 } }));
    const { result } = renderHook(() => useGeolocate(), { wrapper });

    let place: Awaited<ReturnType<typeof result.current.locate>> = null;
    await act(async () => {
      place = await result.current.locate();
    });

    expect(place).toMatchObject({
      latitude: 48.2082,
      longitude: 16.3738,
      name: "Wien",
      countryCode: "AT",
      country: "Österreich",
    });
    await waitFor(() => expect(result.current.status).toBe("done"));
  });

  it("transitions through 'locating' before resolving", async () => {
    let fire: (() => void) | null = null;
    installGeo((success) => {
      fire = () => success({ coords: { latitude: 1, longitude: 2 } });
    });
    const { result } = renderHook(() => useGeolocate(), { wrapper });

    let p: Promise<unknown> | null = null;
    act(() => {
      p = result.current.locate();
    });
    expect(result.current.status).toBe("locating"); // set synchronously
    await act(async () => {
      fire!();
      await p;
    });
    expect(result.current.status).toBe("done");
  });

  it("falls back to the seed place when reverse-geocode fails", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => ({ ok: false, json: async () => ({}) })));
    installGeo((success) => success({ coords: { latitude: 10, longitude: 20 } }));
    const { result } = renderHook(() => useGeolocate(), { wrapper });

    let place: Awaited<ReturnType<typeof result.current.locate>> = null;
    await act(async () => {
      place = await result.current.locate();
    });
    // Seed place is returned unchanged (name "Current location", empty cc).
    expect(place).toMatchObject({ latitude: 10, longitude: 20, name: "Current location", countryCode: "" });
  });

  it("reports 'denied' and resolves null on permission denial", async () => {
    installGeo((_s, error) => error({ code: 1, PERMISSION_DENIED: 1 }));
    const { result } = renderHook(() => useGeolocate(), { wrapper });

    let place: unknown = "unset";
    await act(async () => {
      place = await result.current.locate();
    });
    expect(place).toBeNull();
    expect(result.current.status).toBe("denied");
  });

  it("reports 'unavailable' for a non-permission error", async () => {
    installGeo((_s, error) => error({ code: 2, PERMISSION_DENIED: 1 })); // POSITION_UNAVAILABLE
    const { result } = renderHook(() => useGeolocate(), { wrapper });
    await act(async () => {
      await result.current.locate();
    });
    expect(result.current.status).toBe("unavailable");
  });

  it("reports 'unavailable' and resolves null when geolocation is missing", async () => {
    Object.defineProperty(navigator, "geolocation", { configurable: true, value: undefined });
    const { result } = renderHook(() => useGeolocate(), { wrapper });

    let place: unknown = "unset";
    await act(async () => {
      place = await result.current.locate();
    });
    expect(place).toBeNull();
    expect(result.current.status).toBe("unavailable");
  });
});
