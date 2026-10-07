// Ratsche: WELCHE spanischen Gemeinden ein Exonym bekommen, und keine mehr.
//
// ── WARUM, UND WOHER DER ANSTOSS KAM ───────────────────────────────────────────────────────────
//
// Hinweis der japanischen Parallelsitzung am 07.10.2026: zwei LAENDERLOSE Exonyme nannten auf
// japanischen Staedten die falsche Stadt — `Chita` trug den Namen von Tschita in Transbaikalien
// auf 知多市, `Takeo` den von Takêo in Kambodscha auf 武雄市. Ein Eintrag ohne Laendercode gilt
// fuer JEDEN gleichnamigen Ort der Welt, und die Einhaengung ist first-wins
// (siehe exonym-ohne-laendercode).
//
// ── UND WARUM DIESE KLASSE SPANISCHE ORTE ANDERS TRIFFT ───────────────────────────────────────
//
// Gemessen ueber alle Gemeinden der spanischen Tabelle in dreizehn Sprachen: 27 bekommen ein
// Exonym, und jeder dieser 26 Namen existiert auch im Ausland — Guadalajara in Mexiko, Cartagena
// in Kolumbien, Córdoba in Argentinien, Mérida in Mexiko und Venezuela, León in Mexiko und
// Nicaragua, Cuenca in Ecuador, Toledo in Ohio, Valencia in Venezuela.
//
// Trotzdem ist KEINER davon der japanische Fehler, und der Grund ist strukturell: dort trafen zwei
// VERSCHIEDENE Namen zusammen, die nur lateinisch gleich aussehen (知多 gegen Чита, 武雄 gegen
// តាកែវ). Hier ist es derselbe spanische Name, den beide Staedte wirklich tragen — und eine
// Transkription davon (マドリード, 瓜达拉哈拉, Γουαδαλαχάρα) ist fuer die mexikanische Stadt genauso
// richtig wie fuer die spanische. Es gibt in dieser Liste keine BEDEUTUNGS-Uebersetzung, bei der
// sich die beiden unterscheiden koennten.
//
// Das ist ein Negativbefund, und er ist genau deshalb aufzuschreiben: er sagt, dass hier nichts zu
// reparieren ist, UND er sagt, wann sich das aendert — naemlich sobald ein weiterer Ort auftaucht.
// Dann ist das entweder ein neuer Grossstadtname (harmlos) oder ein laenderloser Eintrag, der einen
// kleinen spanischen Ort erwischt hat (der japanische Fall). Beides will gesehen werden.
//
// ── DER 27. HAT SICH GEMELDET, am 07.10.2026 ──────────────────────────────────────────────────
//
// `La Rinconada` (Sevilla, rund 40.000 Einwohner) bekommt in allen acht Sprachen mit anderer
// Schrift einen Eintrag: ラ・リンコナダ, 拉林科纳达, 라린코나다, Λα Ρινκονάδα, لا رينكونادا,
// لا رینکونادا, Ла-Ринконада, Ла-Рінконада. Keine Zeile nennt einen Laendercode, der Eintrag gilt
// also fuer JEDE La Rinconada der Welt — darunter die peruanische Bergbausiedlung, die hoechste
// dauerhaft bewohnte Siedlung der Erde, und je eine in Chile und Argentinien.
//
// Und trotzdem derselbe harmlose Fall: es ist eine TRANSKRIPTION desselben spanischen Namens, den
// alle diese Orte wirklich tragen, keine Bedeutungsuebersetzung. Fuer die peruanische Siedlung ist
// ラ・リンコナダ genauso richtig. Der japanische Fehler brauchte zwei VERSCHIEDENE Namen, die nur
// lateinisch gleich aussehen; den gibt es hier nicht.
//
// NEU ist aber die Reichweite: die ersten 26 waren Provinzhauptstaedte und Grossstaedte, dieser ist
// eine Vorstadtgemeinde. Die Exonymtabellen greifen also tiefer, als die erste Lesung annahm — und
// damit steigt die Wahrscheinlichkeit, dass irgendwann doch ein laenderloser Eintrag auf einen
// kleinen spanischen Ort faellt, der den Namen mit einem ANDEREN Namen teilt. Die Ratsche bleibt.
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { localizedCity } from "@/lib/place-i18n";

const SPRACHEN = ["ja", "zh", "ko", "el", "ar", "fa", "ru", "uk", "vi", "de", "fr", "it", "pt"];

/** Die 27, von Hand gelesen: jeder ist ein Ort, den der Name wirklich benennt. */
const GEPRUEFT = [
  "A Coruna", "Alicante", "Barcelona", "Bilbao", "Cartagena", "Cordoba", "Cuenca", "Elche",
  "Gijon", "Granada", "Guadalajara", "Ibiza", "La Rinconada", "Leon", "Madrid", "Malaga", "Merida",
  "Murcia", "Oviedo", "Santa Cruz De Tenerife", "Segovia", "Sevilla", "Toledo", "Valencia",
  "Valladolid", "Vigo", "Zaragoza",
];

/** Der Anzeigename steht nicht in der Faktentabelle; die Exonym-Tabellen schluesseln auf dem
 *  englischen Namen, und der ist bei spanischen Orten fast immer der spanische. Der entslugifizierte
 *  Name trifft sie damit — und wo er es nicht taete, waere der Ort schlicht nicht in der Liste,
 *  also faellt ein Fehler hier nach der sicheren Seite. */
function namenAusDerTabelle(): string[] {
  const quelle = readFileSync(join(__dirname, "es-city-facts.ts"), "utf8");
  return [...quelle.matchAll(/^ {2}"es\/([a-z0-9-]+)":/gm)].map((m) =>
    m[1].split("-").map((w) => w[0].toUpperCase() + w.slice(1)).join(" "),
  );
}

describe("spanische Gemeinden gegen die Exonym-Tabellen", () => {
  it("genau diese Orte bekommen ein Exonym — ein 27. will angesehen werden", () => {
    const namen = namenAusDerTabelle();
    expect(namen.length).toBeGreaterThan(150);
    const mitExonym = [
      ...new Set(
        namen.filter((n) => SPRACHEN.some((l) => {
          const loc = localizedCity(n, l, "ES");
          return loc && loc !== n;
        })),
      ),
    ].sort();
    expect(mitExonym).toEqual([...GEPRUEFT].sort());
  });

  it("der Laendercode aendert nichts daran — die Eintraege sind fuer DIESE Staedte gemeint", () => {
    // Waere ein Eintrag auf ein FREMDES Land festgenagelt, gaebe `localizedCity(..., "ES")` den
    // lateinischen Namen zurueck und unterschiede sich von der Abfrage ohne Land. Dass beide
    // gleich sind, heisst: die Zeile gilt laenderlos UND sie ist fuer diesen Namen richtig — was
    // bei einem Namen, den beide Staedte wirklich tragen, genau der gewollte Zustand ist.
    //
    // Der Test ist damit die Gegenprobe zur Ratsche darueber: er wuerde rot, wenn jemand einen
    // dieser Namen auf ein anderes Land festnagelt, ohne die spanische Stadt mitzunehmen.
    const schlecht: string[] = [];
    for (const n of GEPRUEFT)
      for (const l of SPRACHEN) {
        const mit = localizedCity(n, l, "ES");
        const ohne = localizedCity(n, l);
        if (mit !== ohne) schlecht.push(`${n} [${l}]: mit ES "${mit}", ohne Land "${ohne}"`);
      }
    expect(schlecht).toEqual([]);
  });
});
