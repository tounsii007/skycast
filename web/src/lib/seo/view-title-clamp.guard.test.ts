// ── JEDE SPRACHSCHICHT, DIE EINEN NEBENANSICHTS-TITEL BAUT, MUSS IHN SELBST KAPPEN ──────────
//
// WARUM DIESER WAECHTER EXISTIERT. Die Routen der Nebenansichten schreiben ihre Titelkette als
//
//     const title = chViewTitle(…) ?? deViewTitle(…) ?? … ?? ps(lang, "<key>.metaTitle", …)
//
// und NUR der `ps()`-Zweig geht durch `maybeClampTitle` — dort sitzt das Budget von 49 Einheiten
// (62 minus " — Weathervio"). Jede `*ViewTitle`-Umgehung daneben reichte ihren Titel ungeschnitten
// in die Next-Metadata. Das war in ELF Sprachschichten so, und es ist jahrelang niemandem
// aufgefallen, weil in jeder einzelnen der Funktionskommentar das Gegenteil behauptete: „der
// Aufrufer kappt" / „l'appelant passe le résultat tel quel à son clamp habituel". Eine falsche
// Zusicherung, elfmal kopiert, liest sich wie eine Tatsache.
//
// Die Haupt-Ortstitel (`*CityTitle`) und die Zeitvarianten (`*VariantTitle`) brauchen das NICHT:
// die Wetterroute klammert ihre ganze Kette in einem Zug (`app/(intl)/[lang]/weather/
// [...slug]/page.tsx` und `app/(en)/weather/[...slug]/page.tsx`). Die Nebenansichten haben
// diesen Aufrufer nicht, und genau darin liegt der Unterschied.
//
// Dieser Test ist deshalb STRUKTURELL und nicht sprachspezifisch: er liest das Verzeichnis,
// findet jede exportierte `*ViewTitle`-Funktion und verlangt, dass ihr Rumpf `clampTitle` ruft.
// Eine zwoelfte Schicht erbt die Regel damit, ohne dass jemand sich an sie erinnern muss — was
// der Unterschied ist zwischen einer Lehre und einer Vorschrift.
import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const DIR = join(process.cwd(), "src", "lib", "seo");

/** Der Rumpf einer `export function`, von der Signatur bis zur ausgerückten schliessenden
 *  Klammer — dieselbe Grundgesamtheit, die das `awk`-Muster der Handarbeit gelesen hat. */
function rumpf(src: string, name: string): string | undefined {
  const start = src.indexOf(`export function ${name}(`);
  if (start === -1) return undefined;
  const ende = src.indexOf("\n}", start);
  return ende === -1 ? src.slice(start) : src.slice(start, ende + 2);
}

/** Alle `*ViewTitle`-Exporte des Verzeichnisses, Datei für Datei. */
function alleViewTitles(): Array<{ datei: string; name: string; rumpf: string }> {
  const out: Array<{ datei: string; name: string; rumpf: string }> = [];
  for (const datei of readdirSync(DIR)) {
    if (!datei.endsWith(".ts") || datei.includes(".test.")) continue;
    const src = readFileSync(join(DIR, datei), "utf8");
    for (const m of src.matchAll(/export function (\w*ViewTitle)\s*\(/g)) {
      const body = rumpf(src, m[1]);
      if (body) out.push({ datei, name: m[1], rumpf: body });
    }
  }
  return out;
}

describe("die Nebenansichts-Titel aller Sprachschichten", () => {
  it("kappen jeder selbst, weil ihre Route es nicht tut", () => {
    const gefunden = alleViewTitles();
    // Die Liste ist eine Ratsche nach unten: eine Schicht darf dazukommen (dann muss sie kappen),
    // aber keine darf lautlos verschwinden.
    // NACHGEZAEHLT AM 10.10.2026 UND AUF 21 GESETZT, nicht aus der Erinnerung fortgeschrieben.
    // Die Schranke stand auf 16, das Verzeichnis trug 21: seit dem letzten Nachziehen sind
    // `daViewTitle`, `ruViewTitle`, `svViewTitle` und `trViewTitle` aus vier weiteren Sitzungen
    // gelandet, und `naViewTitle` aus dieser. Keine davon hat die Schranke mitgezogen, und keine
    // musste es — eine Ratsche nach unten bleibt gruen, wenn Schichten DAZUkommen. Genau darum
    // sagt sie fuenf Verluste lang nichts, und genau darum ist die Namensliste unten die
    // eigentliche Pruefung. Gezaehlt wird gegen `export function \w*ViewTitle` im Verzeichnis
    // OHNE die .test.-Dateien: el-city-copy.test.ts nennt `elViewTitle` in einem String und
    // macht aus 21 sonst 22.
    expect(gefunden.length, "zu wenige ViewTitle-Funktionen gefunden — las der Test das Verzeichnis?")
      .toBeGreaterThanOrEqual(21);
    const ohneDeckel = gefunden
      .filter(({ rumpf: b }) => !b.includes("clampTitle"))
      .map(({ datei, name }) => `${datei}: ${name}`);
    expect(
      ohneDeckel.join(" | "),
      `${ohneDeckel.length} ViewTitle-Funktionen reichen ihren Titel ungekappt weiter`,
    ).toBe("");
  });

  // Die namentliche Gegenprobe zur Suche oben: wenn das Muster `export function (\w*ViewTitle)`
  // eines Tages nicht mehr greift (eine Schicht schreibt `export const … = (…) =>`), findet der
  // Test NICHTS und ist trotzdem grün. Diese Liste ist der Anker dagegen — sie nennt die
  // Schichten, die am 09.10.2026 nachgemessen und nachgezogen worden sind.
  it("findet die sechzehn Schichten, die es am 09.10.2026 gab", () => {
    // SECHZEHN, und die Zahl ist der Grund, warum sie hier im Test-Titel steht. Die Liste stand
    // morgens auf zwoelf. Im Lauf des Tages landeten VIER Schichten aus drei Sitzungen:
    // `fiViewTitle` und `plViewTitle` auf main, `gbViewTitle` und `usViewTitle` hier. Beide
    // Seiten hatten die Schranke darueber unabhaengig von 12 auf 14 gesetzt — DIESELBE Zahl aus
    // zwei verschiedenen Gruenden —, und weil beide Seiten dieselbe Zahl schrieben, hat der
    // Rebase daran keinen Konflikt gemeldet. Die Namensliste kollidierte, die Schranke nicht,
    // und 14 waere lautlos falsch stehen geblieben. Eine Ratsche, die eine ANZAHL nennt, muss
    // nach jedem Rebase gegen die Liste nachgezaehlt werden, nicht gegen die Erinnerung.
    // ZWOELF, NICHT ELF. Die Vorgabe dieser Arbeit zaehlte elf Schichten; dieser Waechter hat
    // beim ersten Lauf eine zwoelfte gefunden, die niemand auf der Liste hatte:
    // `capitalViewTitle` in capital-city-copy.ts, mit fuenfzehn Aufrufstellen die am weitesten
    // verdrahtete von allen. Sie hatte denselben offenen Rand wie `auViewTitle` — eine Leiter,
    // die selbst auf das Budget achtet, und einen `?? letzte-Stufe`-Rueckfall, den nichts kappte.
    // Das ist genau der Zweck einer strukturellen Suche gegenueber einer Liste: die Liste kennt
    // nur, woran sich jemand erinnert hat.
    // `fiViewTitle` und `plViewTitle` dazu am 09.10.2026 (finnische und polnische Ortsschicht),
    // beide mit der Kappe von Anfang an im Inneren — die strukturelle Suche oben hat sie schon
    // beim ersten Lauf mitgezaehlt, diese Liste nennt sie, damit auch ein Umbau des Suchmusters
    // ihren Verlust meldet.
    // `naViewTitle` dazu am 10.10.2026 (englische Nordafrika-Schicht). Sie war die LETZTE
    // Ortsschicht des Hauses ohne jede Titelfunktion — weder `naCityTitle` noch `naViewTitle` —
    // und ihre 286 Orte nahmen auf allen 21 Ansichten die gemeinsame englische Vorlage.
    //
    // UND VIER NAMEN, DIE HIER FEHLTEN: `daViewTitle`, `ruViewTitle`, `svViewTitle` und
    // `trViewTitle`. Alle vier existieren im Verzeichnis, alle vier kappen selbst, und die
    // strukturelle Suche oben hat sie laengst mitgezaehlt — nur diese Liste kannte sie nicht,
    // weil jede der vier Sitzungen ihren eigenen Namen eintrug und die Liste danach niemand
    // gegen das Verzeichnis gelesen hat. Dass eine Namensliste nur meldet, woran sich jemand
    // erinnert hat, steht seit dem 09.10. im Kommentar darueber. Hier ist der Beleg dafuer.
    const ERWARTET = [
      "alpineViewTitle", "auViewTitle", "brViewTitle", "capitalViewTitle", "daViewTitle",
      "deViewTitle", "elViewTitle", "esViewTitle", "fiViewTitle", "frViewTitle",
      "gbViewTitle", "itViewTitle", "maghrebViewTitle", "naViewTitle", "nlViewTitle",
      "plViewTitle", "ptViewTitle", "ruViewTitle", "svViewTitle", "trViewTitle",
      "usViewTitle",
    ];
    const namen = alleViewTitles().map((x) => x.name);
    for (const n of ERWARTET) {
      expect(namen, `${n} nicht mehr gefunden — umbenannt, oder greift das Suchmuster nicht mehr?`)
        .toContain(n);
    }
  });

  // ── WAS HIER ÜBER GB STAND, UND WAS SICH AM 09.10.2026 ABENDS GEÄNDERT HAT ────────────────
  //
  // Dieser Test hiess „bestaetigt, dass die GB-Schicht keinen Nebenansichts-Titel hat" und
  // pruefte `expect(namen).not.toContain("gbViewTitle")`. Er war RICHTIG, als er geschrieben
  // wurde, und sein Grund gehoert aufbewahrt statt geloescht:
  //
  //   Die Vorgabe jener Arbeit nannte `gbViewTitle` als fuenfte offene Schicht, mit dem
  //   Verdacht, die Verdrahtung fehle und der Titel sei toter Text. Nachgesehen: die Funktion
  //   EXISTIERTE NICHT, in keiner Schreibweise. Britische Orte bekamen auf den Nebenansichten
  //   die GEMEINSAME englische Vorlage ueber `ps("en", "<key>.metaTitle", …)`, und die geht
  //   durch `maybeClampTitle` — fuer GB gab es an dieser Stelle also nichts zu kappen. Weder
  //   eine fehlende Verdrahtung noch eine ueberfluessige Funktion, sondern eine Schicht, die
  //   es nicht gab.
  //
  // Seither gibt es sie, und `usViewTitle` daneben. Beide sind in gb-city-copy.ts bzw.
  // us-city-copy.ts gemessen aufgebaut (die Begruendung je Ansicht steht dort) und beide tun,
  // was dieser Waechter von jeder Schicht verlangt: sie waehlen die breiteste Stufe, die passt,
  // und halten `clampTitle` als Boden darunter. Die strukturelle Suche oben erfasst sie damit
  // automatisch — das war ihr Zweck.
  //
  // Was von der alten Lage BLEIBT und darum weiter geprueft wird: die gemeinsame Vorlage ist
  // immer noch der letzte Zweig jeder dieser Ketten, und sie geht weiter durch
  // `maybeClampTitle`. Ein britischer oder amerikanischer Ort OHNE Faktenzeile faellt genau
  // dorthin — die neue Schicht hat die alte also nicht ersetzt, sondern sich davorgestellt.
  //
  // `gbCityTitle` (der Haupt-Wetterseitentitel) ist von allem unberuehrt und doppelt gedeckt: er
  // waehlt selbst die breiteste Stufe, die passt, UND seine Aufrufer klammern die ganze Kette
  // (`app/(en)/weather/[...slug]/page.tsx`, Zeilen 138 und 199 — beide `clampTitle(…)`).
  it("findet die GB- und US-Nebenansichtsschicht, und beide kappen selbst", () => {
    const gefunden = alleViewTitles();
    for (const name of ["gbViewTitle", "usViewTitle"]) {
      const f = gefunden.find((x) => x.name === name);
      expect(f, `${name} nicht gefunden — umbenannt?`).toBeTruthy();
      expect(f!.rumpf, `${name} reicht seinen Titel ungekappt weiter`).toContain("clampTitle");
    }
    // Die gemeinsame englische Vorlage steht weiter am Ende jeder Kette — die neue Schicht hat
    // sich davorgestellt, nicht an ihre Stelle gesetzt. Ein Ort ohne Faktenzeile braucht sie.
    const route = readFileSync(join(process.cwd(), "src", "app/(en)/air-quality/[...slug]/page.tsx"), "utf8");
    expect(route).toContain('gbViewTitle("air"');
    expect(route).toContain('usViewTitle("air"');
    expect(route).toContain('ps("en", "aqi.metaTitle"');
    // Und der Haupttitel der britischen Wetterseite wird von seinen Aufrufern geklammert.
    //
    // ZEILENWEISE PRUEFEN WAERE HIER FALSCH, und die erste Fassung tat es: der zweite Aufruf
    // steht in einer Kette, deren `clampTitle(` VIER ZEILEN HOEHER aufgeht
    // (`const title = clampTitle(variant ? … : (usCityTitle(…) ?? gbCityTitle(…) ?? …))`).
    // Eine Zeilenpruefung meldete dort einen Fehler, den es nicht gibt. Gelesen wird deshalb die
    // ANWEISUNG — von `const title` bis zum Semikolon am Zeilenende.
    const ROUTE = "app/(en)/weather/[...slug]/page.tsx";
    const src = readFileSync(join(process.cwd(), "src", ROUTE), "utf8");
    const anweisungen = src.match(/const title = [\s\S]*?;\r?\n/g) ?? [];
    const mitGb = anweisungen.filter((a) => a.includes("gbCityTitle("));
    expect(mitGb.length, `${ROUTE}: kein "const title = …"-Block mit gbCityTitle gefunden`).toBe(2);
    for (const a of mitGb) {
      expect(a, `${ROUTE}: gbCityTitle in einer Kette ohne clampTitle — ${a.slice(0, 80)}…`)
        .toContain("clampTitle(");
    }
  });
});
