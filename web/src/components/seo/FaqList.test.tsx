import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

import { FaqList } from "@/components/seo/FaqList";

/**
 * ZWEI QUELLEN FUER EINEN NAMEN, und eine davon kann abdriften.
 *
 * Das `<section>` der FAQ trug `aria-label={title}`, waehrend das `<h2>` darunter dasselbe
 * `title` rendert. Fuer sich genommen harmlos — bis einer der beiden Aufrufe seine Variable
 * verliert. Auf den Gipfelseiten ist genau das passiert: dort hiess der Abschnitt woertlich
 * „{days}-day outlook" (v1.36.93). Seit v1.37.0 zeigt die FAQ mit `aria-labelledby` auf ihre
 * eigene Ueberschrift, und diese Datei haelt die drei Eigenschaften fest, auf die es ankommt:
 * der Verweis zeigt auf eine id, die WIRKLICH da ist, es gibt kein zweites Etikett daneben,
 * und zwei FAQ-Bloecke auf EINER Seite tragen verschiedene Kennungen.
 *
 * Der letzte Punkt ist kein hypothetischer: CompareView rendert beide Bloecke im selben
 * Seitenbaum (die „Kernfragen" aus den Messwerten, Zeile 631, und die allgemeine Liste, 911).
 * Eine feste Kennung waere dort eine doppelte id, und `aria-labelledby` loest auf das ERSTE
 * Vorkommen auf — der zweite Block haette den Namen des ersten getragen.
 */

const WETTER = [
  { q: "Wie ist das Wetter morgen?", a: "Wechselnd bewoelkt, 18 °C." },
  { q: "Regnet es am Wochenende?", a: "Am Samstag trocken, am Sonntag Schauer." },
];
const KERNFRAGEN = [
  { q: "Welche Stadt ist waermer?", a: "Lissabon, um 4 °C." },
  { q: "Wo regnet es weniger?", a: "Lissabon, an 6 Tagen weniger." },
];

const idOf = (html: string) => /aria-labelledby="([^"]+)"/.exec(html)?.[1] ?? null;

describe("FaqList — der Abschnitt wird von seiner Ueberschrift benannt", () => {
  const html = renderToStaticMarkup(<FaqList faqs={WETTER} lang="de" />);

  it("verweist auf eine id, die im gerenderten Baum vorkommt", () => {
    const id = idOf(html);
    expect(id).toBeTruthy();
    expect(html).toContain(`<h2 id="${id}"`);
  });

  it("traegt KEIN eigenes aria-label daneben", () => {
    expect(html).not.toMatch(/<section[^>]*aria-label=/);
  });

  it("nennt die Ueberschrift in der Sprache der Seite, nicht auf Englisch", () => {
    expect(html).toContain("Häufige Fragen");
  });

  it("laesst keinen Platzhalter im Namen stehen", () => {
    // Dieselbe Regel wie in MountainPage.test.tsx, hier fuer die geteilte FAQ.
    expect(idOf(html)).not.toMatch(/\{|\}/);
    expect(html).not.toMatch(/<h2 id="[^"]*"[^>]*>[^<]*\{[a-zA-Z]/);
  });
});

describe("FaqList — zwei Bloecke in einem Seitenbaum", () => {
  /** Wie CompareView: verschiedene Ueberschrift UND verschiedene Fragen. */
  it("vergibt verschiedene Kennungen bei verschiedener Ueberschrift", () => {
    const a = idOf(renderToStaticMarkup(<FaqList faqs={KERNFRAGEN} lang="de" heading="Kernfragen" />));
    const b = idOf(renderToStaticMarkup(<FaqList faqs={WETTER} lang="de" />));
    expect(a).not.toBe(b);
  });

  /** Wie CityWeather: BEIDE Bloecke nehmen die Default-Ueberschrift, unterschieden sind sie
   *  nur an ihren Fragen. Darum gehen die Fragen mit in die Kennung — nicht nur der Titel. */
  it("vergibt verschiedene Kennungen bei gleicher Ueberschrift und anderen Fragen", () => {
    const a = idOf(renderToStaticMarkup(<FaqList faqs={KERNFRAGEN} lang="de" />));
    const b = idOf(renderToStaticMarkup(<FaqList faqs={WETTER} lang="de" />));
    expect(a).not.toBe(b);
  });

  it("gibt derselben Liste dieselbe Kennung — Server und Client rendern gleich", () => {
    const a = idOf(renderToStaticMarkup(<FaqList faqs={WETTER} lang="de" />));
    const b = idOf(renderToStaticMarkup(<FaqList faqs={WETTER} lang="de" />));
    expect(a).toBe(b);
    // `useId` waere hier nicht zu haben: CityWeather ist eine Server-Komponente, ViewFaq eine
    // Client-Komponente, und dieselbe Liste muss in beiden denselben Namen tragen.
  });

  it("laesst die Kennung von Hand setzen", () => {
    const html = renderToStaticMarkup(<FaqList faqs={WETTER} lang="de" headingId="faq-eigen" />);
    expect(idOf(html)).toBe("faq-eigen");
    expect(html).toContain('<h2 id="faq-eigen"');
  });
});

// ── Die Anzeigen sind keine Landmarken mehr ─────────────────────────────────────────────────
vi.mock("@/lib/ads/usePremium", () => ({ usePremium: () => false }));
vi.mock("@/lib/ads/AdsAllowedContext", () => ({ useAdsAllowed: () => true, AdsAllowedProvider: ({ children }: { children: React.ReactNode }) => children }));
vi.mock("@/lib/i18n", () => ({ useLocaleOptional: () => ({ code: "de" }) }));

/**
 * `/mountains` setzt drei Einheiten (AdInArticle, AdBanner, AdMobileBanner). Jede war ein
 * `<aside role="complementary" aria-label="Anzeige">`; weil die beiden Banner gegenlaeufig per
 * `display:none` schalten, standen zu jeder Fensterbreite ZWEI gleichnamige Landmarken im Baum.
 * Zu einer Anzeige springt niemand — die Rolle ist jetzt weg, die KENNZEICHNUNG bleibt sichtbar
 * und damit in der Leserichtung.
 */
describe("Anzeigenrahmen", () => {
  it("ist keine Landmarke und wiederholt sein Etikett nicht", async () => {
    const { AdInArticle } = await import("@/components/ads");
    const html = renderToStaticMarkup(<AdInArticle />);
    expect(html).not.toContain("<aside");
    expect(html).not.toContain("complementary");
    expect(html).not.toContain("aria-label");
    // Das Wort steht weiterhin GENAU EINMAL da — sichtbar, nicht als Etikett.
    expect(html.match(/Anzeige/g) ?? []).toHaveLength(1);
  });
});
