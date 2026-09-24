// Rendert jede Hub-Ansicht zu dem HTML, das der Server ausliefert — und schreibt es in eine
// Datei, damit ein echter Browser es vermessen kann (scripts/hub-audit/measure.mjs).
//
// Warum vitest und kein eigener Lader: die Pfad-Aliase, der TSX-Transform und `vi.mock` liegen
// hier schon fertig, und die Hub-Tests des Hauses rendern seit jeher genauso (siehe
// EventsHubView.faq.test.tsx). Gemockt wird nur, was AUSSERHALB der Ansicht liegt: der Router,
// der Locale-Kontext, der Ortskontext und die Anzeigenplaetze. Jede Klasse, jede Kachel und
// jeder Umbruch der Ansicht selbst ist echt — sonst misst die Pruefung ihre eigenen Attrappen.
//
// Aufruf: npx vitest run --config scripts/hub-audit/vitest.harness.config.ts
import { describe, it, vi, expect } from "vitest";
import { renderToStaticMarkup, renderToReadableStream } from "react-dom/server";
import fs from "node:fs";
import path from "node:path";
import type { ReactNode } from "react";

const OUT = process.env.HUB_AUDIT_OUT ?? path.resolve(process.cwd(), ".hub-audit/html");
/** DIE FUENF SPRACHEN DER PRUEFUNG, jede fuer einen anderen Bruch:
 *   en  der Grundfall,
 *   de  Komposita ("Vereinigte Arabische Emirate", "Garmisch-Partenkirchen"),
 *   ar  rechts nach links — und damit jede logische Eigenschaft, die als `pl`/`pr` verrutscht ist,
 *   fi  das laengste EINZELNE Wort. Genau das ist der Fall, den eine Umbruchregel NICHT loest:
 *       `break-words` wirkt erst beim Umbruch, nicht auf die Mindestbreite eines Flex-Kindes —
 *       "Laskettelukeskusten" sprengte damit die Ueberschrift des Ski-Hubs (24.09.2026),
 *   ja  Schrift ohne Wortzwischenraeume, die an jeder Stelle umbricht und deshalb ganz andere
 *       Zeilenlaengen erzeugt als jede europaeische Sprache.
 *  Mehr geht ueber HUB_AUDIT_LANGS (z. B. ru, el, he). */
const LANGS = (process.env.HUB_AUDIT_LANGS ?? "en,de,ar,fi,ja").split(",");

vi.mock("next/link", () => ({
  default: ({ href, children, ...rest }: { href: string; children?: ReactNode } & Record<string, unknown>) => (
    <a href={typeof href === "string" ? href : "#"} {...(rest as object)}>{children}</a>
  ),
}));
vi.mock("next/navigation", () => ({
  usePathname: () => "/",
  useRouter: () => ({ push: () => {}, replace: () => {}, prefetch: () => {}, back: () => {} }),
  useSearchParams: () => new URLSearchParams(),
  notFound: () => { throw new Error("notFound"); },
}));
vi.mock("framer-motion", () => ({
  m: new Proxy({}, { get: () => ({ children, ...rest }: { children?: ReactNode }) => <div {...(rest as object)}>{children}</div> }),
  motion: new Proxy({}, { get: () => ({ children, ...rest }: { children?: ReactNode }) => <div {...(rest as object)}>{children}</div> }),
  AnimatePresence: ({ children }: { children?: ReactNode }) => <>{children}</>,
  useReducedMotion: () => true,
  LazyMotion: ({ children }: { children?: ReactNode }) => <>{children}</>,
  domAnimation: {},
}));

// Die Anzeigenplaetze mit IHREN ECHTEN Klassen (lib/ads/adConfig, AD_FORMAT): Sichtbarkeit,
// Hoehenreserve und Hoechstbreite sind layoutwirksam — ein 970er Banner auf einem 320er
// Telefon waere ein Ueberlauf, und den soll die Pruefung sehen, nicht wegmocken.
vi.mock("@/components/ads", () => {
  const unit = (vis: string, maxW: string, minH: string) => {
    const Ad = ({ visibilityClassName }: { visibilityClassName?: string } = {}) => (
      <div className={`${visibilityClassName ?? vis} ${maxW} ${minH} rounded-2xl bg-veil`} data-ad="1" />
    );
    Ad.displayName = "AdStub";
    return Ad;
  };
  return {
    AdBanner: unit("hidden sm:block", "mx-auto w-full max-w-[970px]", "min-h-[90px]"),
    AdRectangle: unit("hidden md:block", "mx-auto w-full max-w-[336px]", "min-h-[250px]"),
    AdMobileBanner: unit("block sm:hidden", "mx-auto w-full max-w-[480px]", "min-h-[100px]"),
    AdInArticle: unit("block", "mx-auto w-full max-w-[720px]", "min-h-[200px]"),
    AdSidebar: unit("hidden lg:block", "w-[300px]", "min-h-[600px]"),
    AdUnit: unit("block", "mx-auto w-full", "min-h-[90px]"),
    AdSenseScript: () => null,
    AdblockNotice: () => null,
  };
});

// Der Ortskontext: ein aufgeloester Ort mit einem LANGEN Namen, damit die persoenlichen
// Abschnitte ("Staedte in deiner Naehe") mit echter Last gemessen werden.
vi.mock("@/lib/location-context", async (orig) => {
  const actual = await (orig as () => Promise<Record<string, unknown>>)();
  const place = {
    id: 2873759, name: "Garmisch-Partenkirchen", latitude: 47.49, longitude: 11.1,
    country: "Deutschland", countryCode: "DE", admin1: "Bayern", timezone: "Europe/Berlin",
  };
  return {
    ...actual,
    useLocation: () => ({
      place, resolved: true, units: "metric", recents: [place], favorites: [place],
      setPlace: () => {}, addFavorite: () => {}, removeFavorite: () => {},
    }),
  };
});
vi.mock("@/lib/location-gate", () => ({ useLocationGate: () => false }));

// Die Ortsdatenbank. Ohne sie rendern die Hubs, die ihre Liste aus ihr ziehen, eine LEERE Liste
// — der Klimarisiko-Hub seine 60 Weltstaedte, der Erkunden-Block seine 24, der Rekorde-Hub seine
// Laender —, und die Pruefung meldet fuer diese Abschnitte nichts, weil nichts da ist. Der Satz
// hier traegt bewusst die LAENGSTEN echten Namen (Ortsnamen wie Laendercodes), damit die Spalten
// unter der Last gemessen werden, die sie im Betrieb tragen.
vi.mock("@/lib/db/seo", async (orig) => {
  const actual = await (orig as () => Promise<Record<string, unknown>>)();
  const NAMES = [
    "Los Angeles", "Sankt Peter-Ording", "Garmisch-Partenkirchen", "Neumarkt in der Oberpfalz",
    "Villingen-Schwenningen", "Nizhny Novgorod", "Ulaanbaatar", "Bandar Seri Begawan",
    "Charlotte Amalie", "Ho-Chi-Minh-Stadt", "Sao Joao de Meriti", "Frankfurt am Main",
  ];
  const CCS = ["AE", "US", "BA", "CF", "GB", "VC", "KN", "DE", "CZ", "MK", "TT", "VG"];
  const city = (i: number) => ({
    name: NAMES[i % NAMES.length], countryCode: CCS[i % CCS.length],
    lat: (i % 80) - 40, lon: (i % 160) - 80, pop: 9_000_000 - i * 1000,
    slug: `stadt-${i}`, shadowed: false, admin1: "Region", timezone: "UTC",
  });
  return {
    ...actual,
    topWorldCities: async (n: number) => Array.from({ length: n }, (_, i) => city(i)),
    topEuropeCities: async (n: number) => Array.from({ length: n }, (_, i) => city(i + 3)),
    topCitiesOf: async (_cc: string, n: number) => Array.from({ length: n }, (_, i) => city(i + 5)),
    allCountriesDetailed: async () =>
      CCS.map((cc, i) => ({ slug: `land-${i}`, name: `Country ${cc}`, cc, lat: i, lon: i })),
    nearbyCities: async (_c: unknown, n: number) => Array.from({ length: n }, (_, i) => city(i + 7)),
  };
});

const { tFor } = await import("@/lib/i18n-server");

// Der Locale-Kontext, aber mit den ECHTEN Strings des Servers: eine Attrappe, die Schluessel
// zurueckgibt ("ctry.title"), misst kurze ASCII-Woerter — und genau das Gegenteil der Frage,
// die diese Pruefung stellt.
/** Die gerade gerenderte Sprache — beide Attrappen unten lesen sie. */
const cur = { code: "en", tag: "en" };

vi.mock("@/lib/i18n", async (orig) => {
  const actual = await (orig as () => Promise<Record<string, unknown>>)();
  const ctx = () => ({ code: cur.code, tag: cur.tag, t: tFor(cur.code), setCode: () => {}, locales: [] });
  return { ...actual, __setLang: (c: string, tag: string) => { cur.code = c; cur.tag = tag; }, useLocale: ctx, useLocaleOptional: ctx };
});
const i18nMock = (await import("@/lib/i18n")) as unknown as { __setLang: (c: string, t: string) => void };

// Das Routen-Woerterbuch. Drei Ansichten (Laenderatlas, Staedteverzeichnis, Veranstaltungen)
// lesen ihre Strings ueber useRouteDict, und ohne Anbieter gibt der Haken den SCHLUESSEL zurueck:
// die Pruefung mass dann "ctry.search" (11 Zeichen) statt "Land suchen" oder, im Deutschen,
// "Nach Land suchen". Fuer eine Pruefung, deren ganzer Zweck Textlaengen sind, ist das der
// Unterschied zwischen einer Messung und einem Missverstaendnis.
vi.mock("@/components/i18n/RouteDictProvider", async (orig) => {
  const actual = await (orig as () => Promise<Record<string, unknown>>)();
  return { ...actual, useRouteDict: () => tFor(cur.code) };
});

const { hubCases } = await import("./hubs");
const { localeTag } = await import("@/lib/i18n");

/** Vier Hubs (Flughafen, Nachrichten, Klimarisiko, Rekorde) haengen eine `async`-Server-
 *  Komponente unter eine Suspense-Grenze; `renderToStaticMarkup` kann das nicht und wirft
 *  "A component suspended while responding to synchronous input". Der Strom-Renderer kann es —
 *  `allReady` wartet, bis auch die letzte Grenze aufgeloest ist. Erst der Versuch, dann der Strom:
 *  der synchrone Weg ist um ein Vielfaches schneller, und die meisten Ansichten brauchen ihn. */
async function toHtml(el: React.ReactElement): Promise<string> {
  try {
    return renderToStaticMarkup(el);
  } catch {
    const stream = await renderToReadableStream(el);
    await stream.allReady;
    const chunks: Uint8Array[] = [];
    const reader = stream.getReader();
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value) chunks.push(value);
    }
    return Buffer.concat(chunks.map((c) => Buffer.from(c))).toString("utf8");
  }
}

/** Die Seitenhuelle der App um die Ansicht: Seitenleiste, Navigationsschiene, `main`-Polsterung.
 *  Ohne sie misst man eine Ansicht auf 1.920 px, die es in der App nie gibt. */
function shell(inner: string, lang: string, rtl: boolean, name: string): string {
  return `<!doctype html><html lang="${lang}" dir="${rtl ? "rtl" : "ltr"}" data-theme="dark"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${name} (${lang}) — hub-audit</title>
<link rel="stylesheet" href="/hub-audit.css"></head>
<body class="bg-bg text-ink">
<div class="mx-auto flex min-h-screen w-full max-w-[1640px]">
  <aside class="hidden w-[224px] shrink-0 flex-col gap-5 p-4 lg:flex" data-chrome="sidebar"></aside>
  <nav class="sticky top-0 hidden h-dvh w-[84px] shrink-0 flex-col md:flex lg:hidden" data-chrome="rail"></nav>
  <div class="flex min-w-0 flex-1 flex-col">
    <main id="main-content" class="flex-1 px-4 pb-8 sm:px-6">${inner}</main>
  </div>
</div></body></html>`;
}

describe("hub-audit: SSR-HTML der Tier-3-Hubs", () => {
  it("schreibt jede Ansicht je Sprache als Datei", async () => {
    fs.mkdirSync(OUT, { recursive: true });
    const cases = await hubCases();
    const written: string[] = [];
    const failed: string[] = [];
    for (const c of cases) {
      for (const lang of LANGS) {
        i18nMock.__setLang(lang, localeTag(lang));
        try {
          const el = await c.build(lang);
          const html = shell(await toHtml(el), lang, lang === "ar" || lang === "he" || lang === "fa", c.name);
          const file = path.join(OUT, `${c.name}.${lang}.html`);
          fs.writeFileSync(file, html);
          written.push(path.basename(file));
        } catch (e) {
          failed.push(`${c.name}.${lang}: ${(e as Error).message}`);
        }
      }
    }
    fs.writeFileSync(path.join(OUT, "index.json"), JSON.stringify({ written, failed }, null, 2));
    if (failed.length) console.error("NICHT GERENDERT:\n" + failed.join("\n"));
    expect(failed, failed.join("\n")).toEqual([]);
    expect(written.length).toBeGreaterThan(0);
  }, 300_000);
});
