// @vitest-environment jsdom
// Reduced motion: the radar loop must not autoplay; without it, it does.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, cleanup, waitFor } from "@testing-library/react";

vi.mock("maplibre-gl/dist/maplibre-gl.css", () => ({}));
vi.mock("maplibre-gl", () => {
  class FakeMap {
    touchZoomRotate = { disableRotation() {} };
    on() {}
    remove() {}
    getSource() {}
    getLayer() {}
  }
  class FakeMarker {
    setLngLat() {
      return this;
    }
    addTo() {
      return this;
    }
  }
  return { default: { Map: FakeMap, Marker: FakeMarker } };
});
const fetchRadarFrames = vi.fn(async (provider: string) => [
  { provider, time: 1789586400000, tiles: `/api/tiles/radar/${provider}/20260916T2200Z/{z}/{x}/{y}.png` },
  { provider, time: 1789587000000, tiles: `/api/tiles/radar/${provider}/20260916T2210Z/{z}/{x}/{y}.png` },
]);
vi.mock("@/lib/radar/client", () => ({ fetchRadarFrames: (p: string) => fetchRadarFrames(p) }));

import CityRadarMapCanvas from "./CityRadarMapCanvas";

const LABELS = { play: "Play", pause: "Pause", timeline: "Time", updated: "Radar {time}", legendLight: "Light", legendHeavy: "Heavy", unavailable: "Unavailable" };

function stubReducedMotion(reduce: boolean) {
  vi.stubGlobal("matchMedia", (q: string) => ({ matches: reduce && q.includes("reduce"), media: q, addEventListener() {}, removeEventListener() {} }));
}

beforeEach(() => vi.stubGlobal("MutationObserver", class { observe() {} disconnect() {} }));
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("CityRadarMapCanvas autoplay", () => {
  it("does not autoplay under prefers-reduced-motion", async () => {
    stubReducedMotion(true);
    render(<div><CityRadarMapCanvas provider="dwd" lat={52.5} lon={13.4} cityName="Berlin" bcp="en-GB" labels={LABELS} /></div>);
    const btn = await waitFor(() => screen.getByRole("button", { name: "Play" }));
    expect(fetchRadarFrames).toHaveBeenCalledWith("dwd");
    expect(btn.getAttribute("aria-pressed")).toBe("false");
    // Rests on the newest observed frame.
    expect((screen.getByRole("slider", { name: "Time" }) as HTMLInputElement).value).toBe("1");
  });

  it("autoplays otherwise", async () => {
    stubReducedMotion(false);
    render(<div><CityRadarMapCanvas provider="noaa" lat={41.88} lon={-87.63} cityName="Chicago" bcp="en-US" labels={LABELS} /></div>);
    const btn = await waitFor(() => screen.getByRole("button", { name: "Pause" }));
    expect(btn.getAttribute("aria-pressed")).toBe("true");
  });
});
