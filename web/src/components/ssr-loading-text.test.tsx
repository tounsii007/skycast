// @vitest-environment jsdom
//
// jsdom, OBWOHL hier nichts geklickt wird: `LocaleProvider` liest sein Woerterbuch aus
// einem `<script data-wv-i18n>` im Dokument (so liefert der Server es aus, siehe
// test/setup-dom.ts). Ohne Dokument loeste es rohe Schluessel auf und der Test suchte
// Woerter, die nirgends stehen. Gerendert wird trotzdem mit `renderToStaticMarkup` —
// dem SERVER-Durchlauf: kein Effekt laeuft, `useSyncExternalStore` gibt den
// Server-Schnappschuss. Was hier im String steht, steht im ausgelieferten HTML.
// Was im AUSGELIEFERTEN HTML steht, bevor irgendein Browser etwas getan hat.
//
// Befund 11.10.2026, gemessen an der Produktion (v1.40.94, curl mit dem UA des
// AdSense-Pruefcrawls): drei Ladesaetze standen dort als ENDZUSTAND —
//
//   „Checking official warnings…"  auf /, /severe-weather und JEDER Ortsseite
//   „Loading climate data…"        auf /climate
//   „Loading copilot…"             auf /weather-copilot
//
// — weil der Anfangszustand eines Client-Bauteils mit-serverseitig gerendert wird. Ein Leser
// ohne JavaScript und jeder Crawler bekommt damit eine Ankuendigung, die in seiner Fassung
// der Seite nie eingeloest wird. Bei /weather-copilot war es die ganze Seite: die
// Ueberschrift verspricht „Just ask in plain language", und im HTML stand kein Eingabefeld.
//
// Diese Datei prueft genau diese Flaeche. `renderToStaticMarkup` ist derselbe Durchlauf, den
// der Server macht: kein `useEffect` laeuft, `useSyncExternalStore` liefert seinen
// SERVER-Schnappschuss. Was hier im String steht, steht auch im ausgelieferten HTML.
//
// Der Gegenbeweis steht jeweils daneben: das UNGETORTE Bauteil druckt den Satz weiterhin.
// Ohne dieses Gegenstueck koennte der Test auch deshalb gruen sein, weil er die falsche
// Zeichenkette sucht.
import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { statusCopy } from "@/lib/status-copy";
import { tstr } from "@/lib/i18n-server";

// framer-motion → einfache Tags, damit AnimatePresence/motion den Server-Durchlauf nicht
// an einer Animation aufhaengen (dieselbe Attrappe wie in CopilotChat.chronometer.test).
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
    m: new Proxy({}, { get: (_t, tag: string) => make(tag) }),
    AnimatePresence: ({ children }: { children: unknown }) => children,
    MotionConfig: ({ children }: { children: unknown }) => children,
    useReducedMotion: () => false,
  };
});

// Deterministischer Copilot-Kontext (wie in CopilotChat.chronometer.test): EINE Referenz je
// Objekt, sonst feuert der Begruessungs-Effekt endlos.
vi.mock("@/lib/forecast-context", () => {
  const forecast = {
    latitude: 52.52, longitude: 13.4, timezone: "Europe/Berlin",
    current: { time: "2026-06-04T12:00", temperature: 18, apparentTemperature: 17, weatherCode: 2, isDay: true, windSpeed: 14, windDirection: 250, windGusts: 28, humidity: 60, pressure: 1013, precipitation: 0, cloudCover: 40, uvIndex: 4, visibility: 24000 },
    hourly: [],
    daily: [{ date: "2026-06-04", weatherCode: 2, tempMax: 22, tempMin: 12, precipitationProbability: 10, precipitationSum: 0, sunrise: "2026-06-04T05:00", sunset: "2026-06-04T20:00", uvIndexMax: 5, windSpeedMax: 30 }],
  };
  return { useForecastData: () => ({ forecast }) };
});
vi.mock("@/lib/location-context", () => {
  const place = { id: 1, name: "Berlin", latitude: 52.52, longitude: 13.4, country: "Germany", countryCode: "DE", admin1: "Berlin", timezone: "Europe/Berlin" };
  return { useLocation: () => ({ place, units: "metric", resolved: false, setPlace: () => {} }) };
});
vi.mock("@/lib/hooks", () => ({
  useAirQuality: () => ({ data: undefined }),
  // /climate: der Haken startet im Ladezustand — genau der Zustand, der serverseitig
  // mitgerendert wird und am 11.10.2026 den Satz ins HTML schrieb.
  useClimate: () => ({ data: null, loading: true, error: null, retry: () => {}, refresh: () => {}, staleTs: null, trendPending: false }),
}));
// `useSearchParams` gibt es ausserhalb des App-Routers nicht; der Leser, der es benutzt,
// zeichnet ohnehin nichts.
vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(""),
  usePathname: () => "/weather-copilot",
}));

const { LocaleProvider } = await import("@/lib/i18n");
const { WarningStatus } = await import("@/components/weather/WarningStatus");
const { WarningStatusLive } = await import("@/components/weather/WarningStatusLive");
const { CopilotClient } = await import("@/components/copilot/CopilotClient");
const { ClimateView } = await import("@/components/climate/ClimateView");

const ssr = (el: React.ReactNode) =>
  renderToStaticMarkup(<LocaleProvider>{el}</LocaleProvider> as React.ReactElement);

describe("amtliche Warnungen", () => {
  const props = { status: "loading" as const, checkedAt: null, lang: "en" };
  const SATZ = statusCopy("en").loadingWarnings;

  it("der Ladesatz steht NICHT im ausgelieferten HTML", () => {
    expect(SATZ).toBe("Checking official warnings…"); // das gesuchte Wort existiert wirklich
    expect(ssr(<WarningStatusLive {...props} />)).not.toContain(SATZ);
  });

  it("der Platzhalter sagt dem Vorleser trotzdem, dass gearbeitet wird", () => {
    expect(ssr(<WarningStatusLive {...props} />)).toContain('aria-busy="true"');
  });

  it("GEGENBEWEIS: ohne das Tor steht er drin", () => {
    expect(ssr(<WarningStatus {...props} />)).toContain(SATZ);
  });

  it("ein ERGEBNIS wird weiterhin gezeigt", () => {
    // Das Tor darf nur den Ladezustand betreffen: ein fehlgeschlagener Abruf ist ein
    // Ergebnis und muss stehen — er ist ausdruecklich KEINE Entwarnung.
    const html = ssr(<WarningStatusLive status="unavailable" checkedAt={null} lang="en" />);
    expect(html).toContain(statusCopy("en").warningsUnavailable);
  });
});

describe("/climate", () => {
  it("der Ladesatz steht NICHT im ausgelieferten HTML, die Skelette schon", () => {
    const satz = tstr("en", "clim.loading");
    expect(satz).toBe("Loading climate data…");
    const html = ssr(<ClimateView />);
    expect(html).not.toContain(satz);
    expect(html).toContain('class="skeleton'); // das Geruest traegt die Stelle weiter
  });
});

describe("/weather-copilot", () => {
  const html = ssr(<CopilotClient />);

  it("der Ladesatz steht NICHT mehr im ausgelieferten HTML", () => {
    const satz = tstr("en", "page.copilotLoading");
    expect(satz).toBe("Loading copilot…");
    expect(html).not.toContain(satz);
  });

  it("stattdessen steht das Eingabefeld drin — die Zusage der Ueberschrift", () => {
    // „Just ask in plain language" (page.copilotDesc). Ohne ein Feld zum Fragen ist dieser
    // Satz eine Behauptung ueber eine Seite, die der Leser nicht bekommt.
    expect(html).toContain("<textarea");
    expect(html).toContain(tstr("en", "cop.placeholder"));
  });

  it("und mindestens eine Vorschlagsfrage", () => {
    const fragen = ["prompt.wear", "prompt.umbrella", "prompt.tomorrow", "prompt.week", "prompt.hike", "prompt.run"]
      .map((k) => tstr("en", k))
      .filter((s) => s && !s.startsWith("prompt."));
    expect(fragen.length).toBeGreaterThanOrEqual(4); // die Woerter existieren
    expect(fragen.some((f) => html.includes(f))).toBe(true);
  });
});
