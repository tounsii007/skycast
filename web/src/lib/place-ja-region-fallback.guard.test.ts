// ── EIN ADMIN1-NAME DARF NIE AUF EINEN GLEICHNAMIGEN GEMEINDEEINTRAG FALLEN ────────────────────
//
// DER AUSGELIEFERTE FEHLER. `localizedRegion` beantwortet 28 der 47 japanischen Praefekturen
// ueber die STAEDTEtabelle — das traegt, solange Praefektur und Hauptstadt denselben Stamm
// schreiben (Aomori → 青森). Bei sechs Namen trug es nicht, und der Rueckfall lieferte eine
// bestimmte, falsche Gemeinde: 茨城県 kam als 茨木 heraus (eine Stadt in 大阪府, 300 km weg),
// 石川県 als 石川（うるま市）, 三重県 als 三重町（豊後大野市）, dazu 沖縄県 → 沖縄市,
// 栃木県 → 栃木市, 山梨県 → 山梨市 und 埼玉県 → さいたま市. 27 Sitemap-Seiten trugen das im
// TITEL. Drei der Faelle hat die japanische Ortskampagne selbst verursacht: vorher stand dort
// der unuebersetzte lateinische Name, danach ein bestimmter falscher Ort.
//
// WARUM DIESE DATEI UND NICHT NUR DIE LISTE. `place-region-i18n.test.ts` geht alle 47
// Praefekturen durch und ist damit fuer die GESCHLOSSENE Menge vollstaendig — Japan bekommt
// keine 48. Diese Datei prueft die OFFENE: die Namensschicht `place-ja-city-names` wachst mit
// jeder Charge und fuehrt heute 73 Werte mit Verwaltungssuffix und 104 mit Klammerzusatz. Jeder
// davon KANN einen Praefekturnamen tragen, und eine Liste der sechs bekannten Faelle waere genau
// der Waechter, der den siebten nicht findet. Hier kommen die Faelle aus der TABELLE, nicht aus
// einer Pflegeliste: wer morgen eine Zeile 「Tochigi: 栃木市」-Form eintraegt, macht diese Datei
// rot, ohne dass jemand sie anfassen muss.
//
// WAS DIE REGEL IST. In `place-i18n` verwirft `localizedRegion` einen Stadttabellen-Rueckfall,
// dessen Wert eine GEMEINDEform ist — 〜市/〜町/〜村/〜区 oder ein Klammerzusatz 「X（Y市）」 —,
// gegated auf `ja` + `JP`. Eine japanische Praefektur schreibt sich 〜県/〜都/〜府/〜道 oder
// (Hauskonvention) blank, niemals so. Uebrig bleibt der nackte Name: dieselbe Wahl, die die
// Funktion fuer „State of Berlin" schon trifft, und besser als ein falscher Ort.
import { describe, it, expect } from "vitest";
import { localizedRegion, localizedCity } from "./place-i18n";
import { JA_CITY_NAMES } from "./place-ja-city-names";

/** Die Gemeindeformen, die fuer eine japanische Praefektur nicht in Frage kommen. */
const GEMEINDE = /(?:[市町村区]|[（(][^）)]*[）)])\s*$/u;

const GEMEINDEFORMEN = Object.entries(JA_CITY_NAMES).filter(([, ja]) => GEMEINDE.test(ja));

describe("japanische Region: kein Rueckfall auf eine Gemeinde", () => {
  it("die Namensschicht liefert ueberhaupt Gemeindeformen — sonst prueft der Sweep nichts", () => {
    // DER ABSTAND. Ohne diese Zusage waere die naechste auch dann gruen, wenn jemand
    // `place-ja-city-names` leert oder das Suffix-Muster so verengt, dass es nichts mehr trifft.
    expect(GEMEINDEFORMEN.length, "place-ja-city-names fuehrt keine Gemeindeform mehr").toBeGreaterThan(100);
  });

  it("KEIN Name der Staedtetabelle kommt als japanische Region heraus, wenn er eine Gemeindeform ist", () => {
    const durchgefallen = GEMEINDEFORMEN
      .map(([en, ja]) => ({ en, ja, region: localizedRegion(en, "ja", "JP") }))
      .filter((x) => x.region === x.ja)
      .map((x) => `${x.en}: localizedRegion → 「${x.region}」 — das ist die GEMEINDE`);
    expect(durchgefallen, `${durchgefallen.length} Namen fallen als Region auf ihren Gemeindeeintrag:\n${
      durchgefallen.join("\n")}`).toEqual([]);
  });

  it("die Gegenprobe: der Rueckfall WIRD gerufen und liefert diese Werte als STADT weiter", () => {
    // Der Sweep oben waere auch gruen, wenn `localizedCity` die Gemeindeformen gar nicht mehr
    // liefert — dann prueft er eine Tabelle, die niemand mehr befragt. Die Stadtzeilen SIND
    // richtig; sie gehoeren nur der Stadt, und das muss messbar bleiben.
    const alsStadt = GEMEINDEFORMEN.filter(([en, ja]) => localizedCity(en, "ja", "JP") === ja);
    expect(alsStadt.length, "localizedCity liefert keine dieser Gemeindeformen mehr").toBeGreaterThan(100);
  });

  it("die sechs ausgelieferten Faelle, am ausgelieferten Weg gemessen", () => {
    // Die Liste ist hier kein Ersatz fuer den Sweep, sondern seine Belegstelle: diese sechs
    // standen in der Auslieferung, und ihre heutigen Werte sind die Referenz, gegen die ein
    // Rueckschritt auffaellt. 茨城 und 埼玉 tragen KEINE Gemeindeform (茨木, nicht 茨木市) — sie
    // kommen allein ueber die kuratierte Zeile und faenden im Sweep oben nicht statt.
    expect({
      Ibaraki: localizedRegion("Ibaraki", "ja", "JP"),
      Saitama: localizedRegion("Saitama", "ja", "JP"),
      Ishikawa: localizedRegion("Ishikawa", "ja", "JP"),
      Mie: localizedRegion("Mie", "ja", "JP"),
      Okinawa: localizedRegion("Okinawa", "ja", "JP"),
      Tochigi: localizedRegion("Tochigi", "ja", "JP"),
      Yamanashi: localizedRegion("Yamanashi", "ja", "JP"),
    }).toEqual({
      Ibaraki: "茨城", Saitama: "埼玉", Ishikawa: "石川", Mie: "三重",
      Okinawa: "沖縄", Tochigi: "栃木", Yamanashi: "山梨",
    });
  });

  it("die Regel gilt nur fuer `ja` + `JP` — sie reisst keine andere Sprache und kein Land mit", () => {
    // `place-major-exonyms` fuehrt 113 geklammerte Werte in ANDEREN Sprachen, und in China ist
    // ein 市 eine Verwaltungseinheit ERSTER Ebene. Beides darf die japanische Entscheidung nicht
    // mitnehmen — darum steht sie auf der engsten Ebene, auf der sie stimmt.
    expect(localizedRegion("Amagi", "en", "JP")).toBe("Amagi");
    expect(localizedRegion("Chongqing", "ja", "CN")).toBe("重慶");
    expect(localizedRegion("Beijing", "ja", "CN")).toBe("北京");
    // Und die beiden Rueckfaelle, fuer die `localizedRegion` ueberhaupt gebaut wurde, tragen weiter.
    expect(localizedRegion("Dubai", "ar", "AE")).toBe("دبي");
    expect(localizedRegion("Isfahan Province", "fa", "IR")).toBe("اصفهان");
    expect(localizedRegion("Chiba", "ja", "JP")).toBe("千葉");
  });
});
