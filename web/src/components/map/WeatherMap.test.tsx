// @vitest-environment jsdom
import { render, screen, fireEvent, cleanup, act, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, afterEach } from "vitest";

afterEach(() => {
  cleanup();
  mapHandle.failInit = false;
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

// Shared handle so a test can drive the (otherwise internal) map: fire its `load`
// handler to flip `ready`, and read the source-id log to assert the basemap switch
// never reuses an id (the bug that corrupted MapLibre's source cache).
const mapHandle = vi.hoisted(() => ({
  current: null as null | FakeMapShape,
  sourceLog: [] as string[],
  failInit: false,
}));
interface FakeMapShape {
  _layers: { id: string }[];
  _sources: Set<string>;
  _fire: (ev: string) => void;
}

// FakeMap is stateful: addSource
// throws on a duplicate id (as real MapLibre does), and layers/sources mutate via
// add/remove so getStyle()/getSource() reflect reality. `load` is stored and fired
// on demand (mapHandle._fire) so a test can exercise the ready-gated basemap path.
vi.mock("maplibre-gl", () => {
  class FakeMap {
    _layers: { id: string }[] = [{ id: "bg" }, { id: "base-0" }, { id: "labels" }];
    _sources = new Set<string>(["base-0", "labels"]);
    _handlers: Record<string, ((e?: unknown) => void)[]> = {};
    constructor() {
      if (mapHandle.failInit) throw new Error("WebGL2 is required");
      mapHandle.current = this as unknown as FakeMapShape;
      mapHandle.sourceLog.length = 0;
    }
    on(ev: string, cb: (e?: unknown) => void) { (this._handlers[ev] ??= []).push(cb); return this; }
    off() { return this; }
    once() { return this; }
    _fire(ev: string) { for (const cb of this._handlers[ev] ?? []) cb(); }
    addControl() { return this; }
    removeControl() {}
    addImage() {}
    hasImage() { return false; }
    getSource(id: string) { return this._sources.has(id) ? { setTiles() {} } : undefined; }
    addSource(id: string) {
      if (this._sources.has(id)) throw new Error(`There is already a source with ID "${id}"`);
      this._sources.add(id);
      mapHandle.sourceLog.push(id);
    }
    addLayer(def: { id: string }, before?: string) {
      const i = before ? this._layers.findIndex((l) => l.id === before) : -1;
      if (i < 0) this._layers.push({ id: def.id });
      else this._layers.splice(i, 0, { id: def.id });
    }
    removeLayer(id: string) { this._layers = this._layers.filter((l) => l.id !== id); }
    removeSource(id: string) { this._sources.delete(id); }
    getLayer(id: string) { return this._layers.find((l) => l.id === id); }
    setLayoutProperty() {}
    setPaintProperty() {}
    getStyle() { return { layers: this._layers.map((l) => ({ id: l.id })) }; }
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
  return { Map: FakeMap, Marker: FakeMarker, AttributionControl: class {} };
});
vi.mock("maplibre-gl/dist/maplibre-gl.css", () => ({}));

vi.mock("@/lib/radar/client", () => ({
  fetchRadarFrames: vi.fn().mockResolvedValue([]),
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

it("shows a fallback if the browser cannot initialize WebGL2", async () => {
  mapHandle.failInit = true;
  render(<WeatherMap />, { wrapper: LocaleProvider });
  expect(await screen.findByRole("alert")).toHaveTextContent("Couldn't load map data.");
  expect(screen.queryByRole("button", { name: "Precipitation" })).toBeNull();
});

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
  /** Die Galerie startet ZUGEKLAPPT (sie kostete sonst dauerhaft 123 px unter der Karte,
   *  gemessen am 31.08.2026). Fuer die Tests der Kacheln erst aufklappen. */
  const openGallery = () => {
    const toggle = screen.getByRole("button", { expanded: false, name: /Map style|Kartenstil/i });
    fireEvent.click(toggle);
    return toggle;
  };

  it("haelt die Stilgalerie zugeklappt und zeigt trotzdem den gewaehlten Stil", () => {
    render(<WeatherMap />, { wrapper: LocaleProvider });
    // Zugeklappt: die acht Kacheln sind nicht erreichbar ...
    expect(screen.queryByRole("button", { name: "Dark map" })).toBeNull();
    // ... aber der aktive Stil steht in der Zeile, es geht also keine Information verloren.
    const toggle = screen.getByRole("button", { expanded: false, name: /Map style|Kartenstil/i });
    expect(toggle).toHaveTextContent("Satellite");
  });

  it("renders every basemap style as a toggle, satellite pressed by default", () => {
    render(<WeatherMap />, { wrapper: LocaleProvider });
    openGallery();
    for (const label of BASEMAP_LABELS) {
      expect(screen.getByRole("button", { name: label })).toBeInTheDocument();
    }
    expect(screen.getByRole("button", { name: "Satellite" })).toHaveAttribute("aria-pressed", "true");
  });

  it("selecting a different basemap moves the pressed state", () => {
    render(<WeatherMap />, { wrapper: LocaleProvider });
    openGallery();
    const dark = screen.getByRole("button", { name: "Dark map" });
    fireEvent.click(dark);
    expect(dark).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "Satellite" })).toHaveAttribute("aria-pressed", "false");
  });

  // Regression: switching basemap used to ping-pong two fixed source ids
  // ("base" ↔ "base-alt"), re-adding a just-removed id. Within the cross-fade
  // window that corrupted MapLibre's source cache so the NEW basemap never loaded
  // its tiles (blank base) and the radar overlay appeared to vanish. The fix uses a
  // fresh, never-reused id ("base-N") per switch.
  it("uses a fresh base-N source id per switch and never re-adds an id", async () => {
    // Reduced motion → applyBasemap removes the old base synchronously (no fade timer).
    window.matchMedia = ((q: string) => ({
      matches: true, media: q, onchange: null,
      addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false,
    })) as unknown as typeof window.matchMedia;

    render(<WeatherMap />, { wrapper: LocaleProvider });
    // The map is created in an async (dynamic-import) init — wait for it, then fire
    // its `load` handler so the ready-gated basemap effect actually runs.
    await waitFor(() => expect(mapHandle.current).not.toBeNull());
    act(() => mapHandle.current!._fire("load"));

    openGallery();
    for (const label of ["Dark map", "Light map", "Terrain", "Ocean"]) {
      fireEvent.click(screen.getByRole("button", { name: label }));
    }

    const baseAdds = mapHandle.sourceLog.filter((id) => id.startsWith("base-"));
    expect(baseAdds.length).toBeGreaterThanOrEqual(4); // one fresh id per switch
    expect(new Set(baseAdds).size).toBe(baseAdds.length); // never reused → no cache corruption
    // Old bases are cleaned up: exactly one base layer survives.
    expect(mapHandle.current!._layers.filter((l) => l.id.startsWith("base-"))).toHaveLength(1);
  });
});
