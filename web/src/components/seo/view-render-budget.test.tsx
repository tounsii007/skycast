import { describe, it, expect, vi, beforeAll } from "vitest";
import type { ReactNode } from "react";

/**
 * ── Eine haengende Abhaengigkeit muss eine DEGRADIERTE Seite liefern, nicht gar keine ──────────
 *
 * Der Produktionsbefund vom 08.10.2026: einzelne Routen blieben je Replica und je Pfad dauerhaft
 * ohne Antwort (Ursache und Verstaerker in src/isr-path-wedge.test.ts). Beide Ansichten haben seit
 * immer einen Zweig fuer "die Klimanormale sind gerade nicht zu haben" — er rendert Ausblick,
 * Nachbarorte und Weltziele statt einer leeren Huelle. Erreicht wurde er nur nie, weil der Abruf
 * davor nicht endete.
 *
 * Hier haengt `getClimateDirectCached` fuer immer UND ignoriert jedes Signal — genau die Gestalt,
 * die Nexts Cache-Vorlauf hat. Die Ansicht muss trotzdem innerhalb ihres Budgets eine Seite
 * zurueckgeben. Am alten Code loest sie nie auf.
 *
 * Absichtlich kein Abgleich auf Quelltext: ein Waechter, der nur den woertlichen Aufruf von
 * `withDeadlineOr` sucht, faellt bei der ersten Umbenennung oder Indirektion durch
 * ([[waechter-sieht-nur-woertliche-aufrufe]], [[formatierer-indirektion-schlaegt-den-waechter]]).
 * Gemessen wird die Eigenschaft: loest die Ansicht auf, und ist es der degradierte Zweig.
 */

const BUDGET_MS = 400; // per Env heruntergesetzt, damit der Fall nicht 12 s dauert
const never = <T,>() => new Promise<T>(() => {});

const ROME = { lat: 41.9028, lon: 12.4964, name: "Rome", countryCode: "IT", slug: "rome", pop: 2_870_000 };
const LONDON = { lat: 51.5072, lon: -0.1276, name: "London", countryCode: "GB", isCountry: false, slug: "london", pop: 8_900_000 };

beforeAll(() => {
  vi.stubEnv("SSR_VIEW_DATA_BUDGET_MS", String(BUDGET_MS));
});

// ── Die Ortsschicht antwortet sofort: der Ort ist aufgeloest, nur die Klimadaten haengen. ──────
vi.mock("@/lib/db/seo", () => ({
  resolvePlaceLoose: async () => LONDON,
  resolveCityDb: async () => ({ ...LONDON, region: "England" }),
  looseCitySlug: async () => "london",
  topCitiesOf: async () => [],
  nearbyCities: async () => [],
}));
// ── DER HAENGENDE ABRUF. Kein Signal, kein Ende. ───────────────────────────────────────────────
vi.mock("@/lib/seo/climate-cached", () => ({
  getClimateDirectCached: () => never<null>(),
  getClimateDirectProbeCached: () => never<never>(),
  getClimateCached: () => never<null>(),
  getClimateProbeCached: () => never<never>(),
  getClimateCoreCached: () => never<null>(),
}));
vi.mock("@/lib/forecast-server", () => ({
  getForecastDirect: async () => ({ daily: [], current: null }),
  getBriefsDirect: async () => [],
  reverseGeocodeDirect: async () => null,
}));
vi.mock("@/lib/seo/air-cached", () => ({ timezoneForCoords: async () => "Europe/London" }));
vi.mock("@/lib/seo/travel-normals", () => ({ getTravelNormalsCached: async () => null }));
vi.mock("@/lib/seo/travel-destinations", () => ({ popularDestinations: async () => [], allPopularCities: () => [] }));
// Client-/Anzeigenteile tragen zur Messung nichts bei.
vi.mock("@/lib/seo/resolve-city-server", () => ({
  resolveCityServer: async (segs: string[]) =>
    segs[segs.length - 1] === "rome" ? ROME : { ...LONDON, slug: "london" },
}));
vi.mock("@/lib/seo/compare-suggest-targets", () => ({ compareSuggestTargets: async () => ({}) }));
vi.mock("@/components/ads", () => {
  const N = () => null;
  return { AdBanner: N, AdInArticle: N, AdMobileBanner: N, AdRectangle: N };
});

/** Sucht einen Textbaustein im zurueckgegebenen Elementbaum (ohne zu rendern — die Kinder sind
 *  selbst noch asynchrone Server-Komponenten). */
function treeText(node: unknown, depth = 0): string {
  if (node == null || depth > 12) return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map((n) => treeText(n, depth + 1)).join(" ");
  const el = node as { props?: { children?: ReactNode; [k: string]: unknown } };
  if (!el.props) return "";
  const own = Object.entries(el.props)
    .filter(([k]) => k !== "children" && k !== "dangerouslySetInnerHTML")
    .map(([, v]) => (typeof v === "string" ? v : ""))
    .join(" ");
  return `${own} ${treeText(el.props.children, depth + 1)}`;
}

/** Die Huelle (Brotkrumen + H1) flusht seit dem Latenz-Audit SOFORT; die Daten haengen an einer
 *  `<Suspense>`-Grenze darunter (`BestTimeBody`). Diese Grenze deckelt den ISR-Render NICHT: ohne
 *  PPR schreibt Next den Eintrag erst, wenn jede Grenze aufgeloest hat — die haengende Antwort in
 *  Produktion war also diese. Deshalb wird HIER gemessen und nicht an der Huelle, die auch am
 *  alten Code sofort zurueckkam. Herausgezogen aus dem Elementbaum, damit der Test nicht an einem
 *  nicht exportierten Namen klebt. */
function suspendedBody(shell: unknown): unknown {
  let found: unknown;
  const walk = (node: unknown, depth = 0): void => {
    if (found || node == null || depth > 12) return;
    if (Array.isArray(node)) { node.forEach((n) => walk(n, depth + 1)); return; }
    const el = node as { type?: unknown; props?: { children?: ReactNode } };
    if (typeof el.type === "function" && el.type.constructor.name === "AsyncFunction") { found = el; return; }
    if (el.props) walk(el.props.children, depth + 1);
  };
  walk(shell);
  return found;
}

describe("BestTimeView — haengende Klimadaten ergeben eine Seite, nicht Schweigen", () => {
  it("loest innerhalb des Budgets auf und liefert den degradierten Zweig", async () => {
    const { BestTimeView } = await import("./BestTimeView");
    const { bestTimeStrings } = await import("@/lib/seo/best-time-i18n");
    const expected = bestTimeStrings("en")("unavailableBody", { name: "London" });

    const shell = await BestTimeView({ segments: ["united-kingdom", "london"], lang: "en" });
    const body = suspendedBody(shell) as { type: (p: unknown) => Promise<unknown>; props: unknown };
    expect(body, "die Datenstufe unter der Suspense-Grenze").toBeTruthy();

    const t0 = Date.now();
    const tree = await body.type(body.props);
    const dt = Date.now() - t0;

    // 1. Es kommt ueberhaupt etwas zurueck, und zwar zeitig. Am alten Code: nie.
    expect(dt).toBeLessThan(BUDGET_MS + 4000);
    expect(tree).toBeTruthy();
    // 2. Und es ist der degradierte Zweig, nicht eine leere Huelle.
    expect(treeText(tree)).toContain(expected);
  }, 30_000);
});

describe("CompareDetailView — dasselbe fuer die Vergleichsansicht", () => {
  it("loest innerhalb des Budgets auf und liefert den Kein-Daten-Zweig", async () => {
    const { CompareDetailView } = await import("./CompareDetailView");
    const t0 = Date.now();
    // Diese Ansicht hat keine Suspense-Grenze ueber ihren Daten — sie wartet selbst, also wird
    // sie selbst gemessen. `getBriefsDirect` liefert hier [] (Mock oben), deshalb greift der
    // `!ba || !bb`-Zweig; die Frist ist das, was ihn ueberhaupt erreichbar macht, weil
    // `getClimateDirectCached` fuer immer haengt.
    const tree = await CompareDetailView({ slug: "london-vs-rome", lang: "en" });
    const dt = Date.now() - t0;
    expect(dt).toBeLessThan(BUDGET_MS + 4000);
    expect(tree).toBeTruthy();
    expect(treeText(tree)).toContain("Rome");
  }, 30_000);
});

describe("bestTimeMetadata — eine abgelaufene Frist ist ein AUSFALL, kein duenner Inhalt", () => {
  it("haelt die Seite indexierbar, statt ein noindex fuer 24 h einzufrieren", async () => {
    const { bestTimeMetadata } = await import("./BestTimeView");
    const t0 = Date.now();
    const meta = await bestTimeMetadata(["united-kingdom", "london"], "en");
    expect(Date.now() - t0).toBeLessThan(BUDGET_MS + 4000);
    // London ist eine Millionenstadt: die Bevoelkerungshaelfte des Tores laesst sie durch, und die
    // Datenhaelfte darf sie bei einem AUSGEBLIEBENEN Abruf nicht aufhalten. Genau das trennt
    // `gateHasData` (lib/seo/data-probe) — und genau das ging am 31.08.2026 fuer fuenfzehn Staedte
    // verloren, als ein Fehlschlag wie "keine Daten" gelesen wurde.
    const robots = meta.robots as { index?: boolean } | undefined;
    expect(robots?.index).not.toBe(false);
    expect(meta.title).toBeTruthy();
  }, 30_000);
});
