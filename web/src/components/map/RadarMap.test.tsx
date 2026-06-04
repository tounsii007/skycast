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
vi.mock("@/lib/airwatch", () => ({
  getFlights: vi.fn().mockResolvedValue([]),
  airwatchOnline: vi.fn().mockResolvedValue(false),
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
import { getFlights } from "@/lib/airwatch";
import { RadarMap } from "./RadarMap";

const LAYER_LABELS = ["Precipitation", "Clouds", "Temperature", "Wind", "Flights"] as const;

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
    for (const label of ["Clouds", "Temperature", "Wind", "Flights"] as const) {
      expect(screen.getByRole("button", { name: label })).toHaveAttribute(
        "aria-pressed",
        "false",
      );
    }
  });

  it("clicking Flights selects it (aria-pressed) and shows the Live flights legend", async () => {
    render(<RadarMap />, { wrapper: LocaleProvider });

    const flights = screen.getByRole("button", { name: "Flights" });
    expect(flights).toHaveAttribute("aria-pressed", "false");

    fireEvent.click(flights);

    // The clicked layer button becomes the active/pressed one...
    expect(flights).toHaveAttribute("aria-pressed", "true");
    // ...and Precipitation is no longer pressed.
    expect(screen.getByRole("button", { name: "Precipitation" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );

    // The flights legend appears (getFlights resolves async, so await it).
    expect(await screen.findByText("Live flights")).toBeInTheDocument();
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

  // airwatch-api data → UI: the live aircraft count from getFlights() must reach
  // the flights legend. The real backend can't bind a socket in this sandbox
  // (Spring/Tomcat) and needs an external AIRLABS key, so we drive the same code
  // path with a sample payload through the (mocked) airwatch client.
  it("renders the live aircraft count from airwatch flight data", async () => {
    const sample = [
      { icao24: "a1", latitude: 52.5, longitude: 13.4, heading: 90, altitude: 11000 },
      { icao24: "a2", latitude: 52.4, longitude: 13.3, heading: 270, altitude: 9000 },
      { icao24: "a3", latitude: 52.6, longitude: 13.5, heading: 180, altitude: 7000 },
    ];
    vi.mocked(getFlights).mockResolvedValue(sample);
    try {
      render(<RadarMap />, { wrapper: LocaleProvider });
      fireEvent.click(screen.getByRole("button", { name: "Flights" }));
      // "3 aircraft · airwatch-api" — the count flows from the client to the badge.
      expect(
        await screen.findByText(/3 aircraft · airwatch-api/),
      ).toBeInTheDocument();
    } finally {
      vi.mocked(getFlights).mockResolvedValue([]); // restore for any later test
    }
  });
});
