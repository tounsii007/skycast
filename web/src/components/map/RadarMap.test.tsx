// @vitest-environment jsdom
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { describe, it, expect, vi, afterEach } from "vitest";

// Vitest's config does not set `globals: true`, so @testing-library/react does
// not auto-register its DOM cleanup between tests. Do it explicitly, otherwise
// each render() accumulates and duplicate buttons break getByRole queries.
afterEach(cleanup);

// ---------------------------------------------------------------------------
// framer-motion → plain DOM elements (strip animation-only props so they don't
// leak onto real nodes and so animations never interfere with assertions).
// RadarMap itself does not use framer-motion today, but this keeps the test
// resilient if motion wrappers are added later.
// ---------------------------------------------------------------------------
vi.mock("framer-motion", async () => {
  const { createElement } = await import("react");
  const STRIP = [
    "animate", "initial", "transition", "exit", "variants",
    "whileHover", "whileTap", "whileInView", "drag", "layout",
  ];
  const make = (tag: string) => (p: Record<string, unknown>) => {
    const c: Record<string, unknown> = {};
    for (const k in p) if (!STRIP.includes(k)) c[k] = p[k];
    return createElement(tag, c);
  };
  return {
    motion: new Proxy({}, { get: (_t, tag: string) => make(tag) }),
    AnimatePresence: ({ children }: { children: unknown }) => children,
    MotionConfig: ({ children }: { children: unknown }) => children,
  };
});

// next/navigation — harmless stub in case anything in the tree reaches for it.
vi.mock("next/navigation", () => ({
  usePathname: () => "/",
  useRouter: () => ({ push: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));

// ---------------------------------------------------------------------------
// maplibre-gl — RadarMap loads this via a DYNAMIC `import("maplibre-gl")` and
// reads `.default`, so the mock must expose a `default` export. FakeMap covers
// every method RadarMap (and the WeatherCanvas child) call against the map.
// ---------------------------------------------------------------------------
vi.mock("maplibre-gl", () => {
  class FakeMap {
    constructor() {}
    on() { return this; }
    off() { return this; }
    addControl() { return this; }
    removeControl() {}
    addImage() {}
    hasImage() { return false; }
    getSource() { return undefined; }
    addSource() {}
    addLayer() {}
    getLayer() { return undefined; }
    setLayoutProperty() {}
    setPaintProperty() {}
    getBounds() {
      return { getSouth: () => 0, getNorth: () => 1, getWest: () => 0, getEast: () => 1 };
    }
    isStyleLoaded() { return true; }
    getZoom() { return 5; }
    project() { return { x: 0, y: 0 }; }
    // WeatherCanvas reads the container size; supply a sane element so it never
    // throws even if jsdom ever returns a 2d context.
    getContainer() {
      return { clientWidth: 800, clientHeight: 600 } as unknown as HTMLElement;
    }
    resize() {}
    flyTo() {}
    remove() {}
  }
  class FakeMarker {
    setLngLat() { return this; }
    addTo() { return this; }
    remove() {}
  }
  return {
    default: {
      Map: FakeMap,
      Marker: FakeMarker,
      NavigationControl: class {},
      AttributionControl: class {},
    },
  };
});

// The MapLibre CSS import is handled by vitest, but stub it defensively so a
// missing/odd CSS transform can never fail the suite.
vi.mock("maplibre-gl/dist/maplibre-gl.css", () => ({}));

// Data layers — all resolve to empty so nothing network-bound runs.
vi.mock("@/lib/rainviewer", () => ({
  getRainViewer: vi.fn().mockResolvedValue({ host: "", radar: [], satellite: [] }),
  radarTileUrl: () => "",
  satelliteTileUrl: () => "",
}));
vi.mock("@/lib/open-meteo", () => ({
  getGridSample: vi.fn().mockResolvedValue([]),
}));

// RadarMap uses useLocation (stubbed here) plus useT for localized layer/legend
// labels, so renders are wrapped in the real <LocaleProvider> (English default,
// so the layer labels resolve to "Precipitation", "Clouds", … from EXTRA.en).
vi.mock("@/lib/location-context", () => ({
  useLocation: () => ({
    place: {
      id: 1,
      name: "Berlin",
      latitude: 52.52,
      longitude: 13.4,
      country: "Germany",
      countryCode: "DE",
      timezone: "auto",
    },
  }),
}));

import { LocaleProvider } from "@/lib/i18n";
import { RadarMap } from "./RadarMap";

const LAYER_LABELS = ["Precipitation", "Clouds", "Temperature", "Wind", "Satellite"] as const;

describe("RadarMap layer switcher", () => {
  it("renders without crashing and mounts the layer switcher buttons", () => {
    render(<RadarMap />, { wrapper: LocaleProvider });
    for (const label of LAYER_LABELS) {
      expect(screen.getByRole("button", { name: label })).toBeInTheDocument();
    }
  });

  it("exposes all five layers by accessible name (aria-label)", () => {
    render(<RadarMap />, { wrapper: LocaleProvider });
    const buttons = LAYER_LABELS.map((label) =>
      screen.getByRole("button", { name: label }),
    );
    expect(buttons).toHaveLength(5);
    // Each is a real <button> with the matching aria-label.
    for (const btn of buttons) {
      expect(btn.tagName).toBe("BUTTON");
    }
  });

  it("defaults to the Precipitation layer being pressed", () => {
    render(<RadarMap />, { wrapper: LocaleProvider });
    expect(screen.getByRole("button", { name: "Precipitation" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    // And the others are not pressed initially.
    for (const label of ["Clouds", "Temperature", "Wind", "Satellite"] as const) {
      expect(screen.getByRole("button", { name: label })).toHaveAttribute(
        "aria-pressed",
        "false",
      );
    }
  });

  it("switching from Precipitation to Temperature moves the pressed state", () => {
    render(<RadarMap />, { wrapper: LocaleProvider });
    const precip = screen.getByRole("button", { name: "Precipitation" });
    const temp = screen.getByRole("button", { name: "Temperature" });

    expect(precip).toHaveAttribute("aria-pressed", "true");

    fireEvent.click(temp);

    expect(temp).toHaveAttribute("aria-pressed", "true");
    expect(precip).toHaveAttribute("aria-pressed", "false");
  });

});
