// @vitest-environment jsdom
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { describe, it, expect, vi, afterEach } from "vitest";

afterEach(() => {
  cleanup();
  // The map persists its axis choices to localStorage; clear so each test starts
  // from the hard defaults (satellite + precip + cities-on), not a prior write.
  try {
    window.localStorage.clear();
  } catch {
    /* ignore */
  }
});

// framer-motion → plain DOM (strip animation-only props).
vi.mock("framer-motion", async () => {
  const { createElement } = await import("react");
  const STRIP = ["animate", "initial", "transition", "exit", "variants", "whileHover", "whileTap", "whileInView", "drag", "layout"];
  const make = (tag: string) => (p: Record<string, unknown>) => {
    const c: Record<string, unknown> = {};
    for (const k in p) if (!STRIP.includes(k)) c[k] = p[k];
    return createElement(tag, c);
  };
  return {
    motion: new Proxy({}, { get: (_t, tag: string) => make(tag) }),
    // `m` is framer-motion's lightweight LazyMotion API (components import `m as motion`).
    m: new Proxy({}, { get: (_t, tag: string) => make(tag) }),
    AnimatePresence: ({ children }: { children: unknown }) => children,
    MotionConfig: ({ children }: { children: unknown }) => children,
    useReducedMotion: () => true,
  };
});

vi.mock("next/navigation", () => ({
  usePathname: () => "/map",
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));

// maplibre-gl — dynamic import reads `.default`. FakeMap covers every method the
// unified WeatherMap (+ WeatherCanvas child) calls. `load` never fires (mirrors
// the real headless case), so `ready` stays false and the ready-gated effects
// (basemap re-add, radar layers, city fetch) don't run — the controls still mount.
vi.mock("maplibre-gl", () => {
  class FakeMap {
    on() { return this; }
    off() { return this; }
    once() { return this; }
    addControl() { return this; }
    removeControl() {}
    addImage() {}
    hasImage() { return false; }
    getSource() { return undefined; }
    addSource() {}
    addLayer() {}
    removeLayer() {}
    removeSource() {}
    getLayer() { return undefined; }
    setLayoutProperty() {}
    setPaintProperty() {}
    getStyle() { return { layers: [{ id: "bg" }, { id: "base" }, { id: "labels" }] }; }
    getBounds() { return { getSouth: () => 0, getNorth: () => 1, getWest: () => 0, getEast: () => 1 }; }
    getCenter() { return { lat: 0.5, lng: 0.5 }; }
    isStyleLoaded() { return true; }
    getZoom() { return 6; }
    project() { return { x: 0, y: 0 }; }
    getContainer() { return { clientWidth: 800, clientHeight: 600 } as unknown as HTMLElement; }
    resize() {}
    flyTo() {}
    zoomIn() {}
    zoomOut() {}
    remove() {}
  }
  class FakeMarker {
    setLngLat() { return this; }
    addTo() { return this; }
    remove() {}
  }
  return { default: { Map: FakeMap, Marker: FakeMarker, NavigationControl: class {}, AttributionControl: class {} } };
});
vi.mock("maplibre-gl/dist/maplibre-gl.css", () => ({}));

vi.mock("@/lib/rainviewer", () => ({
  getRainViewer: vi.fn().mockResolvedValue({ host: "", radar: [], satellite: [] }),
  radarTileUrl: () => "",
}));
vi.mock("@/lib/open-meteo", () => ({
  getGridSample: vi.fn().mockResolvedValue([]),
  getCurrentForCoords: vi.fn().mockResolvedValue([]),
  getCurrentBrief: vi.fn().mockResolvedValue(null),
}));
vi.mock("@/lib/world-cities", () => ({ WORLD_CITIES: [] }));
// The map now selects in-view cities/anchors via same-origin API routes (the
// worldwide dataset stays server-side). Stub the client fetchers so the headless
// mount neither hits the network nor needs the dataset.
vi.mock("@/lib/map-cities-client", () => ({
  fetchMapCities: vi.fn().mockResolvedValue([]),
  fetchCountryAnchors: vi.fn().mockResolvedValue([]),
}));
vi.mock("@/lib/use-geolocate", () => ({ useGeolocate: () => ({ locate: vi.fn(), status: "idle" }) }));
vi.mock("@/lib/location-context", () => ({
  useLocation: () => ({
    place: { id: 1, name: "Berlin", latitude: 52.52, longitude: 13.4, country: "Germany", countryCode: "DE", timezone: "auto" },
    units: "metric",
    setPlace: vi.fn(),
  }),
}));

import { LocaleProvider } from "@/lib/i18n";
import { WeatherMap } from "./WeatherMap";

const OVERLAY_LABELS = ["None", "Precipitation", "Clouds", "Temperature", "Wind"] as const;
const BASEMAP_LABELS = ["Satellite", "Dark map", "Light map", "Streets", "Terrain", "Ocean", "NatGeo", "Live satellite"] as const;

describe("WeatherMap overlay switcher", () => {
  it("mounts all five weather-overlay buttons", () => {
    render(<WeatherMap />, { wrapper: LocaleProvider });
    for (const label of OVERLAY_LABELS) {
      expect(screen.getByRole("button", { name: label })).toBeInTheDocument();
    }
  });

  it("defaults to the Precipitation overlay being pressed", () => {
    render(<WeatherMap />, { wrapper: LocaleProvider });
    expect(screen.getByRole("button", { name: "Precipitation" })).toHaveAttribute("aria-pressed", "true");
    for (const label of ["None", "Clouds", "Temperature", "Wind"] as const) {
      expect(screen.getByRole("button", { name: label })).toHaveAttribute("aria-pressed", "false");
    }
  });

  it("switching from Precipitation to Temperature moves the pressed state", () => {
    render(<WeatherMap />, { wrapper: LocaleProvider });
    const precip = screen.getByRole("button", { name: "Precipitation" });
    const temp = screen.getByRole("button", { name: "Temperature" });
    expect(precip).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(temp);
    expect(temp).toHaveAttribute("aria-pressed", "true");
    expect(precip).toHaveAttribute("aria-pressed", "false");
  });
});

describe("WeatherMap basemap-style swatches", () => {
  it("renders every basemap style as a toggle, satellite pressed by default", () => {
    render(<WeatherMap />, { wrapper: LocaleProvider });
    for (const label of BASEMAP_LABELS) {
      expect(screen.getByRole("button", { name: label })).toBeInTheDocument();
    }
    expect(screen.getByRole("button", { name: "Satellite" })).toHaveAttribute("aria-pressed", "true");
  });

  it("selecting a different basemap moves the pressed state", () => {
    render(<WeatherMap />, { wrapper: LocaleProvider });
    const dark = screen.getByRole("button", { name: "Dark map" });
    fireEvent.click(dark);
    expect(dark).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "Satellite" })).toHaveAttribute("aria-pressed", "false");
  });
});
