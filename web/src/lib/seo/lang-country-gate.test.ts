import { describe, it, expect } from "vitest";
import { cityHreflang } from "@/lib/seo/city-hreflang";
import { pathHreflang } from "@/lib/seo/i18n-seo";
import { langMatchesCountry, countriesOfLang } from "@/lib/seo/lang-country";
import {
  cityDataRobotsLang,
  citySecondaryIndexableLang,
  LOCALIZED_SECONDARY_MIN_POP,
  SECONDARY_CITY_MIN_POP,
} from "@/lib/seo/robots";

const NOINDEX = { index: false, follow: true };

/** Eine Stadt zwischen den beiden Schranken — genau das Band, um das es geht. */
function midsize(countryCode: string, slug = "testort") {
  return { pop: 200_000, shadowed: false, slug, countryCode };
}

describe("langMatchesCountry — die Tabelle", () => {
  it("erkennt die Sprache vor Ort", () => {
    expect(langMatchesCountry("de", "DE")).toBe(true);
    expect(langMatchesCountry("de", "AT")).toBe(true);
    expect(langMatchesCountry("fi", "FI")).toBe(true);
    expect(langMatchesCountry("it", "IT")).toBe(true);
    expect(langMatchesCountry("es", "MX")).toBe(true);
    expect(langMatchesCountry("pt", "BR")).toBe(true);
  });

  it("erkennt die fremde Sprache", () => {
    expect(langMatchesCountry("fr", "FI")).toBe(false);
    expect(langMatchesCountry("ja", "DE")).toBe(false);
    expect(langMatchesCountry("de", "JP")).toBe(false);
  });

  it("antwortet false ohne Laendercode — die Sicherheitseigenschaft", () => {
    // Ein Aufrufer, der den Code nicht durchreicht, bekommt die alte 500k-Schranke. Die Aenderung
    // kann deshalb nie versehentlich eine Seite oeffnen, nur dort, wo der Ort bekannt ist.
    expect(langMatchesCountry("de", undefined)).toBe(false);
    expect(langMatchesCountry("de", null)).toBe(false);
    expect(langMatchesCountry("de", "")).toBe(false);
  });

  it("ist unempfindlich gegen die Schreibung des Codes", () => {
    expect(langMatchesCountry("de", "de")).toBe(true);
    expect(langMatchesCountry("ja", "jp")).toBe(true);
  });

  it("kennt keine englische Zeile — die englische Seite laeuft durch ein anderes Tor", () => {
    expect(countriesOfLang("en")).toEqual([]);
    expect(langMatchesCountry("en", "GB")).toBe(false);
    expect(langMatchesCountry("en", "US")).toBe(false);
  });

  it("haelt die strittigen Entscheidungen fest, damit sie nicht unbemerkt kippen", () => {
    // Die Ukraine gehoert `uk`, nicht `ru`: sonst konkurrieren zwei Seiten um dieselbe Anfrage.
    expect(langMatchesCountry("ru", "UA")).toBe(false);
    expect(langMatchesCountry("uk", "UA")).toBe(true);
    // Eine Minderheit bildet keinen nationalen Suchmarkt.
    expect(langMatchesCountry("hu", "RO")).toBe(false);
    expect(langMatchesCountry("hu", "HU")).toBe(true);
    // Schwedisch ist in Finnland zweite Amtssprache.
    expect(langMatchesCountry("sv", "FI")).toBe(true);
    // Tadschikisch wird kyrillisch geschrieben — die persische Seite waere dort unlesbar.
    expect(langMatchesCountry("fa", "TJ")).toBe(false);
    expect(langMatchesCountry("fa", "IR")).toBe(true);
    // Die deutschsprachige Gemeinschaft Belgiens ist kein Suchmarkt.
    expect(langMatchesCountry("de", "BE")).toBe(false);
    expect(langMatchesCountry("nl", "BE")).toBe(true);
  });

  it("fuehrt kein Land doppelt innerhalb einer Sprache", () => {
    for (const lang of ["de", "es", "fr", "ar", "zh", "pt"]) {
      const ccs = countriesOfLang(lang);
      expect(new Set(ccs).size, `${lang} fuehrt ein Land doppelt`).toBe(ccs.length);
    }
  });
});

describe("cityDataRobotsLang — Sprache vor Ort", () => {
  it("oeffnet das Band zwischen 50k und 500k fuer die Sprache des eigenen Landes", () => {
    // Der gemessene Fall: „Regenradar Kassel" ist die Anfrage, nicht „Kassel rain radar".
    expect(cityDataRobotsLang(midsize("DE", "kassel"), true, "de")).toBeUndefined();
    expect(cityDataRobotsLang(midsize("FI", "tampere"), true, "fi")).toBeUndefined();
    expect(cityDataRobotsLang(midsize("IT", "bologna"), true, "it")).toBeUndefined();
    expect(cityDataRobotsLang(midsize("CZ", "jihlava"), true, "cs")).toBeUndefined();
  });

  it("laesst die fremde Sprache im selben Band weiter draussen", () => {
    // Der Zweck der 500k-Schranke ist damit NICHT aufgeweicht, sondern auf genau den Fall
    // beschraenkt, den ihre Begruendung beschreibt.
    expect(cityDataRobotsLang(midsize("FI", "tampere"), true, "fr")).toEqual(NOINDEX);
    expect(cityDataRobotsLang(midsize("FI", "tampere"), true, "ja")).toEqual(NOINDEX);
    expect(cityDataRobotsLang(midsize("DE", "kassel"), true, "zh")).toEqual(NOINDEX);
  });

  it("laesst Englisch unveraendert", () => {
    expect(cityDataRobotsLang(midsize("DE", "kassel"), true, "en")).toBeUndefined();
    expect(cityDataRobotsLang({ ...midsize("DE", "winzig"), pop: 1_000 }, true, "en")).toEqual(NOINDEX);
  });

  it("faellt ohne Laendercode auf die alte 500k-Schranke zurueck", () => {
    const noCc = { pop: 200_000, shadowed: false, slug: "testort" };
    expect(cityDataRobotsLang(noCc, true, "de")).toEqual(NOINDEX);
    expect(cityDataRobotsLang({ ...noCc, pop: LOCALIZED_SECONDARY_MIN_POP }, true, "de")).toBeUndefined();
  });

  it("haelt die 50k-Schranke auch in der eigenen Sprache", () => {
    // Ein Ort, der die englische Schranke nicht besteht, ist in KEINER Sprache indexierbar.
    expect(cityDataRobotsLang({ ...midsize("DE", "dorf"), pop: SECONDARY_CITY_MIN_POP - 1 }, true, "de")).toEqual(NOINDEX);
    expect(cityDataRobotsLang({ ...midsize("DE", "stadt"), pop: SECONDARY_CITY_MIN_POP }, true, "de")).toBeUndefined();
  });

  it("umgeht weder das Schatten- noch das Daten- noch das Bezirks-Tor", () => {
    // Die Ausnahme senkt NUR die Populationsschranke. Jedes andere Tor gilt unveraendert, sonst
    // waere sie ein Schlupfloch statt einer Korrektur.
    expect(cityDataRobotsLang({ ...midsize("DE", "friedberg"), shadowed: true }, true, "de")).toEqual(NOINDEX);
    expect(cityDataRobotsLang(midsize("DE", "kassel"), false, "de")).toEqual(NOINDEX);
    expect(
      cityDataRobotsLang({ pop: 200_000, shadowed: false, slug: "innenstadt", featureCode: "PPLX", countryCode: "DE" }, true, "de"),
    ).toEqual(NOINDEX);
  });

  it("holt die Verwaltungssitz-Ausnahme NICHT zurueck", () => {
    // Sekundaervertikalen haben sie seit dem 07.09.2026 nicht mehr (zu Haelfte wortgleicher
    // Vorlagentext). Der neue Zweig delegiert an cityDataRobots mit seatExemption = false, also
    // muss ein Kreissitz unter 50k auch in seiner eigenen Sprache draussen bleiben.
    const seat = { pop: 0, shadowed: false, slug: "ar-ramadi", featureCode: "PPLA2", countryCode: "YE" };
    expect(cityDataRobotsLang(seat, true, "ar")).toEqual(NOINDEX);
  });

  it("citySecondaryIndexableLang spiegelt das Tor exakt", () => {
    // Die Verlinkung darf nie von der Indexierbarkeit abweichen — sonst laedt die Seite Googlebot
    // auf Ziele ein, die noindex antworten.
    for (const [lang, cc] of [["de", "DE"], ["ja", "DE"], ["fi", "FI"], ["fr", "FI"]] as const) {
      const city = midsize(cc);
      expect(citySecondaryIndexableLang(city, lang)).toBe(cityDataRobotsLang(city, true, lang) === undefined);
    }
  });
});

describe("cityHreflang — der Cluster folgt dem Tor", () => {
  const SITE = "https://weathervio.com";
  const PATH = "/rain-nowcast/germany/kassel";

  it("behaelt im Band genau die Sprache des eigenen Landes", () => {
    const gated = cityHreflang(pathHreflang(PATH, SITE), midsize("DE", "kassel"));
    expect(Object.keys(gated).sort()).toEqual(["de", "en", "x-default"]);
    expect(gated.de).toBe(`${SITE}/de${PATH}`);
  });

  it("behaelt oberhalb von 500k weiterhin den vollen Cluster", () => {
    const full = pathHreflang(PATH, SITE);
    expect(cityHreflang(full, { ...midsize("DE", "berlin"), pop: LOCALIZED_SECONDARY_MIN_POP })).toEqual(full);
  });

  it("faellt ohne Laendercode auf en + x-default zurueck wie bisher", () => {
    const gated = cityHreflang(pathHreflang(PATH, SITE), { pop: 200_000, shadowed: false });
    expect(Object.keys(gated).sort()).toEqual(["en", "x-default"]);
  });

  it("gibt einem Schatten-Zwilling auch in seiner eigenen Sprache keinen Cluster", () => {
    const gated = cityHreflang(pathHreflang(PATH, SITE), { ...midsize("DE", "friedberg"), shadowed: true });
    expect(Object.keys(gated).sort()).toEqual(["en", "x-default"]);
  });
});
