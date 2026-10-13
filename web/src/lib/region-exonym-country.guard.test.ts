// EIN VERWALTUNGSNAME DARF NICHT ZU EINEM ORT IN EINEM ANDEREN LAND WERDEN — der Waechter dazu.
//
// Gemessen am 13.10.2026 mit `scripts/audit-region-exonyms.mjs` ueber die Regions-Hubs. Der
// Detektor nutzt aus, dass ein Hub seine Einheit ZWEIMAL nennt: der `<title>` roh aus dem
// Platzspeicher, die H1 durch `localizedRegion`. Wo der Titel den H1-Namen gar nicht enthaelt,
// hat die Exonymtabelle ersetzt. Vier Befunde waren live, auf dem ENGLISCHEN Baum, in H1 UND im
// JSON-LD-Breadcrumb indexierbarer Seiten:
//
//     haiti/nord                      „Nord"              → „Northern State"      Sudans Staat
//     burkina-faso/nord               „Nord"              → „Northern State"
//     france/nord (Departement)       „Nord"              → „Northern State"
//     sierra-leone/northern-province  „Northern Province" → „Northern (Bahrain)"   Ort in Bahrain
//     ireland/munster                 „Munster"           → „Münster"              deutsche Stadt
//
// ZWEI WURZELN, und die Messung hat sie getrennt: `localizedCity("Nord", "en", "HT")` gab richtig
// „Nord" zurueck, `localizedRegion` dagegen „Northern State". Die Stadttabelle fragt seit
// laengerem nach dem Land (`appliesIn`), die REGIONSTABELLE fragte gar nicht. Behoben ist beides:
// die Bedingung steht jetzt auf beiden Wegen, und die drei fehlenden Bindungen stehen in
// `EXONYM_CC`.
//
// DIESER TEST IST EINE RATSCHE AUF DAS VERHALTEN, nicht auf die Tabelle: er nennt die gemessenen
// Faelle einzeln und prueft zugleich, dass die berechtigten Umbenennungen BLEIBEN. Eine Regel, die
// nur das Falsche verbietet, wuerde man spaeter durch Abschalten der ganzen Tabelle „erfuellen".
import { describe, expect, it } from "vitest";
import { localizedCity, localizedRegion } from "./place-i18n";

describe("die Regionstabelle fragt nach dem Land", () => {
  it("benennt keine Einheit nach einem Ort in einem anderen Land", () => {
    // Die vier gemessenen Faelle, einzeln.
    expect(localizedRegion("Nord", "en", "HT")).toBe("Nord");
    expect(localizedRegion("Nord", "en", "BF")).toBe("Nord");
    expect(localizedRegion("Nord", "en", "FR")).toBe("Nord");
    expect(localizedRegion("Munster", "en", "IE")).toBe("Munster");
    // „Northern Province" verliert nur sein Ebenenwort, nicht seinen Namen.
    expect(localizedRegion("Northern Province", "en", "SL")).toBe("Northern");
    expect(localizedRegion("Northern", "en", "SL")).toBe("Northern");
    // Zwei weitere aus demselben Lauf: Brasiliens Staat Pará und Suedafrikas Provinz North West.
    expect(localizedRegion("Para", "en", "SR")).toBe("Para");
    expect(localizedRegion("Para District", "en", "SR")).toBe("Para");
    expect(localizedRegion("Nord-Ouest", "en", "HT")).toBe("Nord-Ouest");
    // Die Geschwisterdepartements Haitis waren schon vorher unuebersetzt — DAS war das Argument.
    for (const n of ["Sud-Est", "Nord-Est", "Sud", "Centre", "Ouest"]) {
      expect(localizedRegion(n, "en", "HT"), n).toBe(n);
    }
  });

  it("gibt den Namen aber dem Land, dem er GEHOERT", () => {
    // Die Bindung nimmt nichts weg, sie ordnet zu: Sudans Staat heisst weiter „Northern State",
    // und die deutsche Stadt heisst weiter Münster. Ohne diese Haelfte waere der Fix ein Verlust.
    expect(localizedRegion("Nord", "en", "SD")).toBe("Northern State");
    expect(localizedCity("Münster", "de", "DE")).toBe("Münster");
    expect(localizedRegion("Pará", "en", "BR")).toBe("Pará");
    expect(localizedRegion("North West", "en", "ZA")).toBe("North West");
    expect(localizedRegion("Münster", "en", "DE")).toBe("Münster");
  });

  it("laesst die berechtigten Umbenennungen stehen", () => {
    // Dieselbe Messung hat 19 Abweichungen gefunden, und die Mehrheit davon ist die Tabelle bei
    // ihrer Arbeit — darunter die Berichtigung eines Speicherfehlers („Luanda Norte").
    expect(localizedRegion("Baden-Wurttemberg", "en", "DE")).toBe("Baden-Württemberg");
    expect(localizedRegion("Rheinland-Pfalz", "en", "DE")).toBe("Rhineland-Palatinate");
    expect(localizedRegion("Mazovia", "en", "PL")).toBe("Masovia");
    expect(localizedRegion("Kyiv Oblast", "de", "UA")).toBe("Kiew");
    expect(localizedRegion("Baden-Wurttemberg", "de", "DE")).toBe("Baden-Württemberg");
  });

  it("laesst die Einheiten unberuehrt, die wie ihre Hauptstadt heissen", () => {
    // Fuer sie ist der Rueckfall auf die Stadttabelle GEBAUT („Dubai", „Isfahan"), und er muss
    // weiter greifen.
    expect(localizedRegion("Dubai", "en", "AE")).toBe("Dubai");
    expect(localizedRegion("Isfahan", "en", "IR")).toBe("Isfahan");
    expect(localizedRegion("Moscow Oblast", "en", "RU")).toBe("Moscow");
    expect(localizedRegion("Kyiv Oblast", "en", "UA")).toBe("Kyiv");
    // Und der Fall, den der bestehende Waechter in lib/localized-city-country beschreibt:
    // Kōchi darf nicht Cochin werden.
    expect(localizedRegion("Kochi", "en", "JP")).toBe("Kochi");
  });

  it("die Bedingung steht auf BEIDEN Wegen der Regionstabelle", () => {
    // `localizedRegion` greift zweimal in REGION_LOOKUP: exakt und nach dem Abwerfen des
    // Ebenenworts. Fehlt die Bedingung am zweiten Griff, kommt „Northern Province" wieder als
    // „Northern (Bahrain)" heraus — darum beide Formen hier.
    // UND IN MEHREREN LAENDERN. Beim Lesen der Regions-Hubs fuer Iteration 22 (13.10.2026)
    // standen „Northern (Bahrain)" auch auf /weather/uganda/northern-region und
    // /weather/ghana/northern — in der AUSGELIEFERTEN Fassung 1.41.36, die diesen Fix noch
    // nicht hat. Der Fix deckt sie mit ab, weil die Bindung am Land haengt und nicht am Fall;
    // hier stehen sie trotzdem namentlich, damit das nicht wieder nur fuer Haiti gilt.
    for (const cc of ["HT", "UG", "GH", "SL", "BF"]) {
      for (const n of ["Nord", "Northern", "Northern Province", "Nord Department"]) {
        const s = localizedRegion(n, "en", cc);
        expect(s, `${cc}/${n}: „${s}"`).not.toContain("Northern State");
        expect(s, `${cc}/${n}: „${s}"`).not.toContain("(Bahrain)");
      }
    }
    // Und das Gegenstueck: in Bahrain selbst DARF die Zeile greifen.
    expect(localizedRegion("Northern", "en", "BH")).toContain("Northern")
  });
});
