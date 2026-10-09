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
    expect(gefunden.length, "zu wenige ViewTitle-Funktionen gefunden — las der Test das Verzeichnis?")
      .toBeGreaterThanOrEqual(12);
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
  it("findet die zwoelf Schichten, die es am 09.10.2026 gab", () => {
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
    const ERWARTET = [
      "alpineViewTitle", "auViewTitle", "brViewTitle", "capitalViewTitle", "deViewTitle",
      "elViewTitle", "esViewTitle", "fiViewTitle", "frViewTitle", "itViewTitle",
      "maghrebViewTitle", "nlViewTitle", "plViewTitle", "ptViewTitle",
    ];
    const namen = alleViewTitles().map((x) => x.name);
    for (const n of ERWARTET) {
      expect(namen, `${n} nicht mehr gefunden — umbenannt, oder greift das Suchmuster nicht mehr?`)
        .toContain(n);
    }
  });

  // ── UND WARUM GB HIER NICHT STEHT ─────────────────────────────────────────────────────────
  //
  // Die Vorgabe dieser Arbeit nannte `gbViewTitle` als fuenfte offene Schicht, mit dem Verdacht,
  // die Verdrahtung fehle und der Titel sei toter Text. Nachgesehen am 09.10.2026: die Funktion
  // EXISTIERT NICHT, und zwar in keiner Schreibweise — `grep -rn "gbViewTitle" src/` ist leer.
  // `gb-city-copy.ts` exportiert `gbCityCopy`, `gbCityTitle` und `gbCityFaq`, aber keine
  // Titelvorlagen fuer die Nebenansichten.
  //
  // Es ist also weder eine fehlende Verdrahtung noch eine ueberfluessige Funktion, sondern eine
  // Schicht, die es nicht gibt: britische Orte bekommen auf den Nebenansichten die GEMEINSAME
  // englische Vorlage ueber `ps("en", "<key>.metaTitle", …)` — und die geht durch
  // `maybeClampTitle`. Fuer GB gibt es an dieser Stelle darum nichts zu kappen.
  //
  // `gbCityTitle` (der Haupt-Wetterseitentitel) ist davon unberuehrt und doppelt gedeckt: er
  // waehlt selbst die breiteste Stufe, die passt, UND seine Aufrufer klammern die ganze Kette
  // (`app/(en)/weather/[...slug]/page.tsx`, Zeilen 138 und 199 — beide `clampTitle(…)`).
  it("bestaetigt, dass die GB-Schicht keinen Nebenansichts-Titel hat", () => {
    const namen = alleViewTitles().map((x) => x.name);
    expect(namen).not.toContain("gbViewTitle");
    const gb = readFileSync(join(DIR, "gb-city-copy.ts"), "utf8");
    expect(gb).not.toMatch(/\bgbViewTitle\b/);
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
