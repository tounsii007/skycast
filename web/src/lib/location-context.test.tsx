// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LocationProvider, PLACE_KEY, useLocation } from "./location-context";
import type { GeoPlace } from "./types";

const detectIpLocation = vi.hoisted(() => vi.fn(async () => null));
vi.mock("./geo-ip", () => ({ detectIpLocation, IP_FALLBACK_NAME: "Current location" }));
vi.mock("./geo-relocalize", () => ({ reverseLocalizePlace: async (place: GeoPlace) => place }));
vi.mock("./hooks", () => ({ primeForecast: vi.fn() }));
vi.mock("./i18n", () => ({ useLocale: () => ({ code: "en" }) }));

const berlin = {
  id: 2950159, name: "Berlin", latitude: 52.52, longitude: 13.405,
  country: "Germany", countryCode: "DE", timezone: "Europe/Berlin",
};

function Summary() {
  const { place, resolved, recents, favorites } = useLocation();
  return (
    <>
      <output data-testid="place">{resolved ? place.name : "pending"}</output>
      <output data-testid="recents">{recents.map(item => item.name).join(",") || "empty"}</output>
      <output data-testid="favorites">{favorites.map(item => item.name).join(",") || "empty"}</output>
    </>
  );
}

function mount() {
  return render(<LocationProvider><Summary /></LocationProvider>);
}

describe("saved locations", () => {
  beforeEach(() => {
    localStorage.clear();
    detectIpLocation.mockClear();
    vi.stubGlobal("fetch", vi.fn(async () => new Response(null, { status: 404 })));
  });
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("keeps a valid favorite when search history contains invalid JSON", async () => {
    localStorage.setItem(PLACE_KEY, JSON.stringify(berlin));
    localStorage.setItem("weathervio.recents", "{");
    localStorage.setItem("weathervio.favorites", JSON.stringify([berlin]));
    mount();
    await waitFor(() => expect(screen.getByTestId("favorites")).toHaveTextContent("Berlin"));
    expect(screen.getByTestId("place")).toHaveTextContent("Berlin");
    expect(screen.getByTestId("recents")).toHaveTextContent("empty");
    expect(detectIpLocation).not.toHaveBeenCalled();
  });

  it("drops invalid entries and accepts only arrays for the lists", async () => {
    localStorage.setItem(PLACE_KEY, JSON.stringify(berlin));
    localStorage.setItem("weathervio.recents", JSON.stringify([null, { ...berlin, latitude: 92 }, berlin]));
    localStorage.setItem("weathervio.favorites", JSON.stringify({ old: [berlin] }));
    mount();
    await waitFor(() => expect(screen.getByTestId("recents")).toHaveTextContent(/^Berlin$/));
    expect(screen.getByTestId("favorites")).toHaveTextContent("empty");
  });

  it("runs location detection when the stored place has invalid coordinates", async () => {
    localStorage.setItem(PLACE_KEY, JSON.stringify({ ...berlin, longitude: 181 }));
    mount();
    await waitFor(() => expect(detectIpLocation).toHaveBeenCalled());
    expect(screen.getByTestId("place")).not.toHaveTextContent("Berlin");
  });
});
