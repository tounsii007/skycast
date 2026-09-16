// @vitest-environment jsdom
import { fireEvent, render, screen, cleanup } from "@testing-library/react";
import { afterEach, describe, it, expect, vi } from "vitest";
import colors from "tailwindcss/colors";
import type { Forecast } from "@/lib/types";
import { LocaleProvider } from "@/lib/i18n";

// Render framer-motion elements as their plain tags so animation props don't
// leak into the DOM or interfere with the assertions.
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
    // `m` is framer-motion's lightweight LazyMotion API (components import `m as motion`).
    m: new Proxy({}, { get: (_t, tag: string) => make(tag) }),
    AnimatePresence: ({ children }: { children: unknown }) => children,
    MotionConfig: ({ children }: { children: unknown }) => children,
    // CountUp + the hero gate animation on this; force the static/final render so
    // the headline temperature and chips are deterministic in tests.
    useReducedMotion: () => true,
  };
});

// Deterministic forecast fixture: weatherCode 2 → "Partly cloudy" (kind "partly").
const FIXTURE: Forecast = {
  latitude: 37.77,
  longitude: -122.42,
  timezone: "Europe/Berlin",
  current: {
    time: "2026-06-04T12:00",
    temperature: 18.4,
    apparentTemperature: 17.1,
    weatherCode: 2,
    isDay: true,
    windSpeed: 14.2,
    windDirection: 250,
    windGusts: 28.6,
    humidity: 63,
    pressure: 1013.4,
    precipitation: 0,
    cloudCover: 40,
    uvIndex: 4.2,
    visibility: 24000,
  },
  hourly: [],
  daily: [
    {
      date: "2026-06-04",
      weatherCode: 2,
      tempMax: 22.5,
      tempMin: 12.1,
      precipitationProbability: 10,
      precipitationSum: 0,
      sunrise: "2026-06-04T05:48",
      sunset: "2026-06-04T20:52",
      uvIndexMax: 5,
      windSpeedMax: 30.4, windGustsMax: 30.4,
    },
  ],
};

vi.mock("@/lib/forecast-context", () => ({
  useForecastData: () => ({ forecast: FIXTURE, loading: false }),
}));

vi.mock("@/lib/location-context", () => ({
  useLocation: () => ({
    place: {
      id: 1,
      name: "San Francisco",
      latitude: 37.77,
      longitude: -122.42,
      country: "United States",
      countryCode: "US",
      admin1: "California",
      timezone: "America/Los_Angeles",
    },
    units: "metric",
  }),
}));

// Import AFTER the mocks so the component picks up the mocked hooks.
import { CurrentHero } from "./CurrentHero";

const renderHero = () =>
  render(
    <LocaleProvider>
      <CurrentHero />
    </LocaleProvider>,
  );

// Globals are not enabled in this project's vitest config, so RTL does not
// auto-register cleanup — unmount between tests to keep the DOM deterministic.
afterEach(cleanup);

describe("CurrentHero", () => {
  it("renders the city name as the heading", () => {
    renderHero();
    expect(
      screen.getByRole("heading", { name: "San Francisco" }),
    ).toBeInTheDocument();
  });

  it("renders the rounded current temperature", () => {
    renderHero();
    // fmtTemp(18.4, metric, withDeg=false) → "18"
    expect(screen.getByText("18")).toBeInTheDocument();
  });

  it("renders the English condition label", () => {
    renderHero();
    // weatherCode 2 → kind "partly" → "Partly cloudy".
    // Appears in the condition <div> and as the icon's aria-label.
    expect(screen.getAllByText("Partly cloudy").length).toBeGreaterThan(0);
  });

  it("leads with wind, humidity and 'Feels like' — the rest waits behind a click", () => {
    // The hero used to open with six tiles plus a full-width UV row. Wind and humidity answer
    // the question someone arrives with; dew point, pressure and cloud cover answer one they
    // rarely ask — and the condition word above ("Partly cloudy") already tells the cloud
    // story. They are collapsed, not deleted.
    renderHero();
    // Twice each: once in the single card that small views get, once as the tile that large
    // views get. Only one of the two is ever displayed — see the layout test below.
    expect(screen.getAllByText("Wind")).toHaveLength(2);
    expect(screen.getAllByText("Humidity")).toHaveLength(2);
    // "Feels like" shares its parent <div> with the temperature value, so the
    // text is split across nodes — match the leading substring.
    expect(screen.getByText(/Feels like/)).toBeInTheDocument();
    expect(screen.queryByText("Pressure")).toBeNull();
    expect(screen.queryByText("Dew pt")).toBeNull();
    expect(screen.queryByText("Cloud")).toBeNull();
    // Visibility is the exception: on large views wind + humidity leave one grid column
    // empty, and it fills it. Exactly once — it must not also sit in the small-view card.
    expect(screen.getAllByText("Visibility")).toHaveLength(1);
  });

  it("keeps the two layouts from ever showing at once", () => {
    // Wind and humidity exist twice in the document: merged into ONE card for small views,
    // and as two separate tiles for large ones. jsdom applies no media queries, so what keeps
    // them apart is the pair of classes — and nothing else. If one of them were dropped, both
    // layouts would render on top of each other on a real screen.
    renderHero();
    const [imKlein, alsKachel] = screen.getAllByText("Wind");
    expect(imKlein.closest("div.col-span-2")).toHaveClass("sm:hidden");
    expect(alsKachel.closest("div.rounded-2xl")).toHaveClass("max-sm:hidden");
    // Und die Fuellkachel gehoert nur den grossen Ansichten.
    expect(screen.getByText("Visibility").closest("div.rounded-2xl")).toHaveClass("max-sm:hidden");
  });

  it("holds the second pair to the same rule", () => {
    // Taupunkt und Sichtweite bekommen dieselbe Behandlung, sobald die Details offen sind.
    // Ohne die zweite Probe koennte das Paar unbemerkt beide Fassungen gleichzeitig zeigen.
    renderHero();
    fireEvent.click(screen.getByRole("button", { expanded: false }));
    const [imKlein, alsKachel] = screen.getAllByText("Dew pt");
    expect(imKlein.closest("div.col-span-2")).toHaveClass("sm:hidden");
    expect(alsKachel.closest("div.rounded-2xl")).toHaveClass("max-sm:hidden");
  });

  it("hands the secondary metrics back on demand, and says so to a screen reader", () => {
    // A disclosure that hides data has to be reachable and announce its state, or the values
    // are simply gone for anyone not using a mouse.
    renderHero();
    const knopf = screen.getByRole("button", { expanded: false });
    fireEvent.click(knopf);
    // Dew point und Sichtweite sind das ZWEITE Paar: auf kleinen Ansichten eine gemeinsame
    // Karte, auf grossen zwei Kacheln — also zweimal im Dokument, wie Wind und Feuchte.
    expect(screen.getAllByText("Dew pt")).toHaveLength(2);
    expect(screen.getAllByText("Visibility")).toHaveLength(2);
    // Der Luftdruck hat keinen Partner (er ist zwei Spalten breit) und steht genau einmal da.
    expect(screen.getAllByText("Pressure")).toHaveLength(1);
    // Cloud cover comes back on large views only: in a phone-width tile its own value was
    // clipped to "100…", and the condition word above the grid already says "Overcast".
    expect(screen.getByText("Cloud").closest("div.rounded-2xl")).toHaveClass("max-sm:hidden");
    expect(screen.getByText("Pressure").closest("div.rounded-2xl")).not.toHaveClass("max-sm:hidden");
    expect(screen.getByRole("button", { expanded: true })).toBeInTheDocument();
  });

  it("exposes the animated weather icon as an accessible image with a label", () => {
    renderHero();
    const icon = screen.getByRole("img");
    expect(icon).toHaveAttribute("aria-label", "Partly cloudy");
  });

  it("surfaces gusts as a Wind sub-line when they exceed the mean wind (no dash)", () => {
    renderHero();
    // fixture: wind 14.2 < gusts 28.6 → the Wind chip gains a "gusts …" sub-line,
    // and nothing in the grid renders the unavailable dash (visibility 24 km, uv 4…).
    expect(screen.getAllByText(/gusts/i)).toHaveLength(2); // beide Fassungen, siehe oben
    expect(screen.queryByText("—")).toBeNull();
  });

  it("omits the gusts sub-line when gusts do not exceed the mean wind (MET Norway fallback floors them)", () => {
    const orig = FIXTURE.current.windGusts;
    FIXTURE.current.windGusts = FIXTURE.current.windSpeed; // floored, as on the fallback
    try {
      renderHero();
      // No standalone Gusts tile anymore, and the sub-line is hidden rather than
      // showing a dash — so neither "gusts" nor "—" appears.
      expect(screen.queryByText(/gusts/i)).toBeNull();
      expect(screen.queryByText("—")).toBeNull();
    } finally {
      FIXTURE.current.windGusts = orig;
    }
  });
});

// ---------------------------------------------------------------------------------------------
// Die Modell-Pille ("Model agreement · High confidence").
// ---------------------------------------------------------------------------------------------

type RGB = [number, number, number];

/** oklch() so, wie ein sRGB-Schirm ihn zeigt: umgerechnet und je Kanal abgeschnitten. Am 16.09.2026
 *  gegen die Canvas-Werte von Chromium geprueft (emerald-400 = 0,212,146; rose-800 = 165,0,54). */
function oklchToRgb(css: string): RGB {
  const m = css.match(/oklch\(([\d.]+)%\s+([\d.]+)\s+([\d.]+)\)/);
  if (!m) throw new Error(`kein oklch(): ${css}`);
  const L = Number(m[1]) / 100;
  const C = Number(m[2]);
  const h = (Number(m[3]) * Math.PI) / 180;
  const a = C * Math.cos(h);
  const b = C * Math.sin(h);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const mi = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const linear = [
    4.0767416621 * l - 3.3077115913 * mi + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * mi - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * mi + 1.707614701 * s,
  ];
  return linear.map((c) => {
    const v = c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055;
    return Math.round(Math.min(1, Math.max(0, v)) * 255);
  }) as RGB;
}

const over = (src: RGB, alpha: number, dst: RGB): RGB =>
  src.map((c, i) => Math.round(c * alpha + dst[i] * (1 - alpha))) as RGB;
const linear8 = (c8: number) => {
  const c = c8 / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};
const luminance = ([r, g, b]: RGB) => 0.2126 * linear8(r) + 0.7152 * linear8(g) + 0.0722 * linear8(b);
const contrast = (x: RGB, y: RGB) => {
  const [hi, lo] = [luminance(x), luminance(y)].sort((p, q) => q - p);
  return (hi + 0.05) / (lo + 0.05);
};

// Die Flaeche hinter der Pille ist das glass-strong des Heros (globals.css), also Glas ueber dem,
// was dahinter liegt. Je Thema der gewoehnliche und der unguenstigste Hintergrund:
//  - hell: panel-strong (weiss, 0.88) ueber dem Seitengrund #eef3fb bzw. ueber dem dunkelsten Stand
//    des Lesbarkeitsschleiers (#eef3fb mit 0.87 ueber schwarzer Szene).
//  - dunkel: panel-strong (rgb 22,30,52, 0.86) ueber dem Seitengrund #060914 bzw. ueber dem hellsten
//    Himmel der WeatherBackground: Sonnenschein (255,214,120 mit 0.55) auf dem Klartag-Blau #7cb4f5.
//    Der Hintergrund ist fixiert — scrollt die Pille unter die Kopfleiste, liegt sie genau davor.
//    Live nachgemessen lag rose-400 dort bei 3,57 : 1.
const FLAECHEN = {
  hell: {
    Seitengrund: over([255, 255, 255], 0.88, [238, 243, 251]),
    Schleier: over([255, 255, 255], 0.88, over([238, 243, 251], 0.87, [0, 0, 0])),
  },
  dunkel: {
    Seitengrund: over([22, 30, 52], 0.86, [6, 9, 20]),
    Sonnenhimmel: over([22, 30, 52], 0.86, over([255, 214, 120], 0.55, [124, 180, 245])),
  },
} satisfies Record<string, Record<string, RGB>>;

const PALETTE = colors as unknown as Record<string, Record<string, string> | undefined>;

/** Die EINE Farbklasse der Pille fuer ein Thema, z. B. `dark:bg-rose-400/15` → Farbe + Deckkraft. */
function pillenFarbe(klassen: string[], praefix: "" | "dark:", art: "text" | "bg") {
  const treffer = klassen.flatMap((k) => {
    if (!k.startsWith(`${praefix}${art}-`)) return [];
    const name = k.slice(praefix.length + art.length + 1);
    const m = name.match(/^([a-z]+)-(\d+)(?:\/(\d+))?$/);
    const wert = m ? PALETTE[m[1]]?.[m[2]] : undefined;
    return m && wert ? [{ name, rgb: oklchToRgb(wert), alpha: m[3] ? Number(m[3]) / 100 : 1 }] : [];
  });
  // Genau eine je Thema: fehlt die helle Fassung, gilt die dunkle in beiden Themen (so war es).
  expect(treffer.map((t) => t.name), `${praefix}${art}-*`).toHaveLength(1);
  return treffer[0];
}

describe("CurrentHero · Modell-Pille", () => {
  afterEach(() => {
    delete FIXTURE.tempSpread;
  });

  it("stays hidden without a model spread", () => {
    renderHero();
    expect(screen.queryByTitle("Model agreement")).toBeNull();
  });

  it("keeps title and level in separate boxes, so a narrow row stacks them instead of splitting a phrase", () => {
    // Einzeilig bis 315 px (vi), die Zeile auf einem 360-px-Telefon hat 286: die Pille brach mitten
    // im Ausdruck um. jsdom rechnet keine Container-Abfragen — das halten nur diese Klassen fest.
    FIXTURE.tempSpread = 2;
    renderHero();
    const pille = screen.getByTitle("Model agreement");
    const text = pille.children[1] as HTMLElement;
    const [titel, stufe] = Array.from(text.children) as HTMLElement[];
    const [punkt, stufenText] = Array.from(stufe.children) as HTMLElement[];
    expect(titel).toHaveTextContent(/^Model agreement$/);
    expect(stufenText).toHaveTextContent(/^Moderate confidence$/);
    // Schmal: untereinander, ohne Trennpunkt.
    expect(text).toHaveClass("@max-sm:flex-col");
    expect(stufe).toHaveClass("@max-sm:ms-0");
    expect(punkt).toHaveClass("@max-sm:hidden");
    expect(punkt).toHaveAttribute("aria-hidden", "true");
    // Breit, aber doch umgebrochen: der Punkt sitzt im Negativrand und wird am Zeilenanfang abgeschnitten.
    expect(text).toHaveClass("flex-wrap", "overflow-x-clip");
    expect(stufe).toHaveClass("-ms-[0.9em]");
    // Gemessen wird die Zeile des Heros — die Spalte der Pille ist so breit wie ihr Inhalt.
    expect(pille.closest('[class~="@container"]')).toHaveClass("flex-wrap", "items-end");
    expect(pille).toHaveClass("max-w-full", "items-start");
  });

  for (const { spread, stufe } of [
    { spread: 0.5, stufe: "High confidence" },
    { spread: 2, stufe: "Moderate confidence" },
    { spread: 5, stufe: "Low confidence" },
  ]) {
    it(`holds WCAG AA for "${stufe}" in the light and the dark theme`, () => {
      FIXTURE.tempSpread = spread;
      renderHero();
      const pille = screen.getByTitle("Model agreement");
      expect(pille).toHaveTextContent(stufe);
      const klassen = pille.className.split(/\s+/);
      for (const [thema, praefix] of [["hell", ""], ["dunkel", "dark:"]] as const) {
        const text = pillenFarbe(klassen, praefix, "text");
        const grund = pillenFarbe(klassen, praefix, "bg");
        for (const [name, flaeche] of Object.entries(FLAECHEN[thema])) {
          const ratio = contrast(text.rgb, over(grund.rgb, grund.alpha, flaeche));
          expect(ratio, `${thema}: text-${text.name} auf bg-${grund.name} (${name}) = ${ratio.toFixed(2)} : 1`).toBeGreaterThanOrEqual(4.5);
        }
      }
    });
  }
});
