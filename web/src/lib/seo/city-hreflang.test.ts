import { describe, it, expect } from "vitest";
import { cityHreflang } from "@/lib/seo/city-hreflang";
import { pathHreflang, localizedHreflang } from "@/lib/seo/i18n-seo";
import { ADMIN_LANG_SECONDARY_MIN_POP, LOCALIZED_SECONDARY_MIN_POP } from "@/lib/seo/robots";

const SITE = "https://weathervio.com";
const PATH = "/air-quality/pakistan/bhawana";

const big = { pop: LOCALIZED_SECONDARY_MIN_POP, shadowed: false };
const thin = { pop: LOCALIZED_SECONDARY_MIN_POP - 1, shadowed: false };

describe("cityHreflang", () => {
  it("keeps the full cluster for a city that clears the localized floor", () => {
    const full = pathHreflang(PATH, SITE);
    expect(cityHreflang(full, big)).toEqual(full);
  });

  it("drops every /<lang>/ alternate below the localized floor", () => {
    // This is the whole point: the twins answer `noindex, follow` there, and hreflang is a
    // crawl instruction — advertising them spends crawl budget that can never yield an index slot.
    const gated = cityHreflang(pathHreflang(PATH, SITE), thin);
    expect(Object.keys(gated).sort()).toEqual(["en", "x-default"]);
    expect(gated.en).toBe(`${SITE}${PATH}`);
    expect(gated["x-default"]).toBe(`${SITE}${PATH}`);
  });

  it("drops the alternates of a shadowed twin regardless of population", () => {
    const gated = cityHreflang(pathHreflang(PATH, SITE), { pop: 5_000_000, shadowed: true });
    expect(Object.keys(gated).sort()).toEqual(["en", "x-default"]);
  });

  it("never widens a cluster that was already narrowed by a translation gate", () => {
    // The verticals that gate on an authored-translation set (climate / faq / history / …) pass
    // their localizedHreflang result through here, so the two gates have to compose: the result
    // must stay a subset of what the translation gate allowed.
    const authored = localizedHreflang(PATH, SITE, (l) => l === "de" || l === "fr");
    expect(Object.keys(cityHreflang(authored, big)).sort()).toEqual(["de", "en", "fr", "x-default"]);
    expect(Object.keys(cityHreflang(authored, thin)).sort()).toEqual(["en", "x-default"]);
  });

  it("leaves the English self-reference intact so the annotation stays valid", () => {
    // A gated city ends up with exactly what selfHreflang() emits for a single-language page —
    // en + x-default at the page's own URL — never an empty map (which would drop the annotation).
    for (const city of [thin, { pop: 0, shadowed: false }, { pop: NaN, shadowed: false }]) {
      const gated = cityHreflang(pathHreflang(PATH, SITE), city);
      expect(gated.en).toBe(`${SITE}${PATH}`);
      expect(gated["x-default"]).toBe(`${SITE}${PATH}`);
    }
  });
});

/**
 * ── Die drei Stufen HINTER dieser Funktion, live nachgemessen (10.10.2026) ────────────────────
 *
 * Die Faelle oben reichen `big`/`thin` OHNE `countryCode` durch und pruefen damit nur die
 * 500k-Stufe. Live entscheidet aber `cityDataRobotsLang` auf drei Stufen (robots.ts): die
 * Landessprache am Ort erbt die 50k-Schranke der englischen Seite, die Verwaltungssprache
 * bekommt 100k, alles Fremde bleibt bei 500k. Gemessen am Kopf der ausgelieferten Seite,
 * `Cookie: wv_ok=1`, beide Antworten 200:
 *
 *     /rain-nowcast/germany/kassel      3 Alternates   x-default · en · de
 *     /rain-nowcast/japan/tokyo        35 Alternates   der volle Verbund
 *
 * Kassel liegt mit ~200k UNTER der 500k-Schranke und behaelt sein `de` trotzdem — der Beweis,
 * dass die Landessprachen-Stufe durch diese Funktion hindurch wirkt. Von den Faellen oben war
 * das nicht abgedeckt, weil keiner einen `countryCode` setzt. Genau diesen Durchgriff haelt der
 * Kopfkommentar als Voraussetzung fest ("ohne `countryCode` faellt die Antwort auf die
 * 500k-Schranke zurueck"), und genau dafuer gab es bis hierher keinen Waechter.
 */
describe("cityHreflang: die Stufen von cityDataRobotsLang wirken hindurch", () => {
  const kassel = { pop: 200_000, shadowed: false, countryCode: "DE" };

  it("behaelt die LANDESSPRACHE eines Ortes unter der 500k-Schranke (Kassel: x-default/en/de)", () => {
    const gated = cityHreflang(pathHreflang("/rain-nowcast/germany/kassel", SITE), kassel);
    expect(Object.keys(gated).sort()).toEqual(["de", "en", "x-default"]);
  });

  it("laesst dieselbe Stadt ohne countryCode auf die 500k-Schranke zurueckfallen", () => {
    // Der im Kopfkommentar dokumentierte Rueckfall: ein Aufrufer, der die VOLLE Stadt nicht
    // durchreicht, verliert das `de` still — die Seite bliebe indexierbar, ihr Verbund nicht.
    const gated = cityHreflang(pathHreflang("/rain-nowcast/germany/kassel", SITE), {
      pop: kassel.pop,
      shadowed: kassel.shadowed,
    });
    expect(Object.keys(gated).sort()).toEqual(["en", "x-default"]);
  });

  it("gibt der VERWALTUNGSsprache ihre eigene Stufe zwischen den beiden anderen", () => {
    // Die Tabelle hat genau einen Eintrag: `fr` ist im Maghreb Verwaltungssprache, `ar` dort die
    // Sprache vor Ort. Ein marokkanischer Ort traegt sein `ar` deshalb ab 50k und sein `fr` erst
    // ab 100k (ADMIN_LANG_SECONDARY_MIN_POP) — die Stufe sitzt also messbar zwischen den beiden
    // anderen. Dass dieselbe Sonde auf den zwei Orten ein ANDERES Ergebnis liefert, ist der
    // Beleg, dass sie ueberhaupt greift: ohne die mittlere Stufe waeren beide gleich.
    const MA = "/air-quality/morocco/safi";
    const full = pathHreflang(MA, SITE);
    const ueber = cityHreflang(full, { pop: ADMIN_LANG_SECONDARY_MIN_POP, shadowed: false, countryCode: "MA" });
    const unter = cityHreflang(full, { pop: ADMIN_LANG_SECONDARY_MIN_POP - 1, shadowed: false, countryCode: "MA" });
    expect(Object.keys(ueber).sort()).toEqual(["ar", "en", "fr", "x-default"]);
    expect(Object.keys(unter).sort()).toEqual(["ar", "en", "x-default"]);
  });
});
