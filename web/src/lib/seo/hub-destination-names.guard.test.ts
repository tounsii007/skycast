// Ein Ort darf auf dem HUB nicht anders heissen als auf seiner eigenen DETAILSEITE.
//
// Die beiden Flaechen fragen verschiedene Funktionen. Die Detailseite rendert auf dem Server und
// nimmt `localizedDestinationName`, das die Slug-Tabellen der Vertikalen mitliest
// (beach-names-l10n, ski-names-l10n) — dort stehen die Inselnamen. Der Hub ist eine
// CLIENT-Komponente: der Server reicht die englischen Namen durch, damit die serverseitige
// Zieltabelle nicht ins Browser-Buendel reitet, und der Client lokalisiert nach der Hydration
// mit `localizedCity`. Und `localizedCity` liest die Slug-Tabellen nicht.
//
// GEMESSEN 04.10.2026: 90 Insel-Sprach-Paare, bei denen der Hub lateinisch schrieb und die
// Detailseite derselben Insel nativ — "Koh Samui", "Punta Cana", "Sharm El Sheikh", "Boracay",
// "Waikiki" und neun weitere, in allen neun nicht-lateinischen Schriften. An der Produktion
// gesehen auf /ja/best-time-to-visit und /ru/best-time-to-visit.
//
// Der Vergleich der beiden FUNKTIONEN ist dabei der Punkt. Der aeltere
// `island-exonyms.guard.test.ts` prueft nur den Detailpfad und war die ganze Zeit gruen: er
// konnte den Befund gar nicht sehen, weil er die Flaeche nicht kannte, auf der er auftritt.
import { describe, expect, it } from "vitest";
import { localizedCity } from "@/lib/place-i18n";
import { localizedDestinationName } from "./destination-name";
import { ISLANDS } from "./travel-destinations";
import { SEO_LANGS } from "./i18n-seo";

const NON_LATIN = ["zh", "ja", "ko", "ar", "fa", "el", "ru", "uk", "bg"] as const;
const hasLatin = (s: string) => /[A-Za-z]/.test(s);

describe("Hub und Detailseite nennen dasselbe Ziel gleich", () => {
  it("die Inselliste ist vollstaendig da", () => {
    expect(ISLANDS.length).toBeGreaterThanOrEqual(40);
    expect(SEO_LANGS.length).toBeGreaterThanOrEqual(33);
  });

  // Der eigentliche Befund: lateinisch auf dem Hub, nativ auf der Detailseite.
  it.each(NON_LATIN)("%s: keine Insel bleibt auf dem Hub lateinisch", (lang) => {
    const bad = ISLANDS.filter((i) => {
      const hub = localizedCity(i.en, lang, i.cc);
      const detail = localizedDestinationName(i.en, i.cc, lang, i.slug);
      return hasLatin(hub) && !hasLatin(detail);
    }).map((i) => `${i.slug}: Hub "${localizedCity(i.en, lang, i.cc)}" gegen Detail "${localizedDestinationName(i.en, i.cc, lang, i.slug)}"`);
    expect(bad, `${lang}: der Hub schreibt lateinisch, die Detailseite nicht`).toEqual([]);
  });

  // Und die Gegenrichtung: der Hub darf durch die neuen Zeilen auch nichts VERLOREN haben.
  // DEST_EXONYMS ueberschreibt den CITY_LOOKUP-Eintrag, eine zu duenn geschriebene Zeile wuerde
  // also vorhandene Uebersetzungen wegnehmen — in JEDER Sprache, nicht nur den neun oben.
  it.each([...SEO_LANGS])("%s: der Hub kennt jedes Ziel, das die Detailseite kennt", (lang) => {
    const lost = ISLANDS.filter((i) => {
      const hub = localizedCity(i.en, lang, i.cc);
      const detail = localizedDestinationName(i.en, i.cc, lang, i.slug);
      // Die Detailseite hat einen eigenen Namen, der Hub faellt auf das Englische zurueck.
      return detail !== i.en && hub === i.en && !hasLatin(detail);
    }).map((i) => i.slug);
    expect(lost, `${lang}: auf dem Hub verloren`).toEqual([]);
  });
});
