// WÄCHTER für die griechische Lezanten-Überlagerung (Kampagne 06.10.2026: griechische Texte für
// griechische Orte, drittes Stück nach den Namen und den Absätzen der Ansichten).
//
// Die Überlagerung hat zwei Eigenschaften, die sie ohne Wächter still verlieren kann, und die
// erste davon ist ihr ganzes SICHERHEITSARGUMENT.
//
// DER UMFANG RUHT AUF DER LEZANTE SELBST. `localizedBlurb` kennt das Land des Ziels nicht — sie
// bekommt nur Lezante und Sprache. Das ist nur deshalb unbedenklich, weil ein Kreuz über alle
// 4.013 Ziele von travel-data gezeigt hat, dass JEDE der 78 englischen Lezanten griechischer
// Ziele AUSSCHLIESSLICH von griechischen Zielen benutzt wird. Die Lezante IST also das Tor. Fiele
// diese Eigenschaft weg — würde morgen ein türkisches Ägäis-Ziel «Aegean blue» bekommen —, dann
// träge es die griechische Überlagerung mit, und zwar unbemerkt. Der erste Test rechnet dieses
// Kreuz bei JEDEM Lauf neu, damit genau das nicht still passieren kann.
//
// DIE SPRACHE. Der Tisch liefert nur `el`. Keine der 32 anderen Sprachen darf sich ändern, und
// das ist am gerenderten Wert messbar, nicht nur am Typ.
import { describe, it, expect } from "vitest";
import * as TD from "@/lib/travel-data";
import { localizedBlurb, TRAVEL_BLURB_DICTS, TRAVEL_BLURB_EL_GR, TRAVEL_BLURB_LANGS } from "./travel-blurbs";
import { BLURB_EL } from "./travel-blurbs-data-el";
import { tidyBlurb } from "./seo/blurb-normalize";

/** Jedes Ziel als (Land, Lezante) — dieselbe Quelle, die travel-blurbs.test.ts abklappert. */
const ZIELE = Object.values(TD as Record<string, unknown>)
  .flatMap((v) => (Array.isArray(v) ? v : []))
  .map((d) => d as { country?: string; blurb?: string })
  .filter((d) => typeof d.blurb === "string" && d.blurb.length > 0);

const LAENDER_JE_LEZANTE = new Map<string, Set<string>>();
for (const d of ZIELE) {
  const s = LAENDER_JE_LEZANTE.get(d.blurb!) ?? new Set<string>();
  if (d.country) s.add(d.country);
  LAENDER_JE_LEZANTE.set(d.blurb!, s);
}

const SCHLUESSEL = Object.keys(TRAVEL_BLURB_EL_GR);

describe("griechische Lezanten: das Tor ist die Lezante selbst", () => {
  it("liest ueberhaupt Ziele und eine Ueberlagerung", () => {
    expect(ZIELE.length).toBeGreaterThan(3000);
    expect(SCHLUESSEL.length).toBeGreaterThan(25);
  });

  it("ueberlagert NUR Lezanten, die ausschliesslich griechische Ziele tragen", () => {
    // DAS ist das Sicherheitsargument der ganzen Datei. Bricht es, traegt ein auslaendisches Ziel
    // die griechische Lezante — und zwar ohne dass irgendetwas anderes auffaellt.
    const fremd = SCHLUESSEL.filter((k) => {
      const laender = LAENDER_JE_LEZANTE.get(k);
      return !laender || laender.size !== 1 || !laender.has("Greece");
    }).map((k) => `${k} -> ${[...(LAENDER_JE_LEZANTE.get(k) ?? [])].join(",") || "(unbekannt)"}`);
    expect(fremd, `Lezante nicht griechisch-exklusiv:\n${fremd.join("\n")}`).toEqual([]);
  });

  it("ueberlagert keine Lezante, die es im englischen Korpus gar nicht gibt", () => {
    // Ein Tippfehler im Schluessel waere sonst eine stumme Null-Wirkung: die Zeile stuende da und
    // erreichte nichts.
    const unbekannt = SCHLUESSEL.filter((k) => !LAENDER_JE_LEZANTE.has(k));
    expect(unbekannt, `kein Ziel traegt diese Lezante: ${JSON.stringify(unbekannt)}`).toEqual([]);
  });

  it("aendert jeden ueberlagerten Wert wirklich — keine Zeile ist ein No-op", () => {
    const gleich = SCHLUESSEL.filter((k) => BLURB_EL[k] === TRAVEL_BLURB_EL_GR[k]);
    expect(gleich, `identisch mit der generierten Fassung: ${JSON.stringify(gleich)}`).toEqual([]);
  });
});

describe("griechische Lezanten: die Wirkung", () => {
  it("liefert auf Griechisch die ueberlagerte Fassung", () => {
    for (const k of SCHLUESSEL) {
      expect(localizedBlurb(k, "el"), k).toBe(tidyBlurb(TRAVEL_BLURB_EL_GR[k]!));
    }
  });

  it("laesst JEDE andere Sprache byte-gleich", () => {
    for (const lang of TRAVEL_BLURB_LANGS.filter((l) => l !== "el")) {
      for (const k of SCHLUESSEL) {
        expect(localizedBlurb(k, lang), `${lang}/${k}`).toBe(tidyBlurb(TRAVEL_BLURB_DICTS[lang]![k]!));
      }
    }
  });

  it("mutiert die generierte Tabelle NICHT", () => {
    // Object.assign auf BLURB_EL haette jeden anderen Importeur mitgeaendert — jetzt und spaeter.
    for (const k of SCHLUESSEL) {
      expect(BLURB_EL[k], k).not.toBe(TRAVEL_BLURB_EL_GR[k]);
    }
  });

  it("laesst die 44 unangetasteten griechischen Lezanten in Ruhe", () => {
    const grLezanten = [...LAENDER_JE_LEZANTE.entries()]
      .filter(([, cs]) => cs.size === 1 && cs.has("Greece"))
      .map(([b]) => b);
    const unberuehrt = grLezanten.filter((b) => !SCHLUESSEL.includes(b));
    expect(unberuehrt.length).toBeGreaterThan(30);
    for (const b of unberuehrt) expect(localizedBlurb(b, "el")).toBe(tidyBlurb(BLURB_EL[b]!));
  });
});

describe("griechische Lezanten: die Form", () => {
  it("schreibt jeden Wert in griechischer Schrift, ohne lateinische Reste", () => {
    const bad = SCHLUESSEL.filter((k) => !/[Ͱ-Ͽ]/.test(TRAVEL_BLURB_EL_GR[k]!) || /[a-zA-Z]/.test(TRAVEL_BLURB_EL_GR[k]!))
      .map((k) => `${k} -> ${TRAVEL_BLURB_EL_GR[k]}`);
    expect(bad).toEqual([]);
  });

  it("bleibt in der Laengenspanne, die die Karte abschneidet", () => {
    // Die Lezante steht als eine `truncate`-Zeile unter dem Namen. Die laengste bestehende
    // griechische hat 40 Zeichen; mehr als knapp darueber wird auf dem Telefon weggeschnitten.
    const zu_lang = SCHLUESSEL.filter((k) => TRAVEL_BLURB_EL_GR[k]!.length > 44)
      .map((k) => `${TRAVEL_BLURB_EL_GR[k]} (${TRAVEL_BLURB_EL_GR[k]!.length})`);
    expect(zu_lang, `zu lang fuer die Karte:\n${zu_lang.join("\n")}`).toEqual([]);
  });

  it("traegt kein Anfuehrungszeichen und keinen Halbgeviertstrich", () => {
    const DQ = String.fromCharCode(34);
    const bad = SCHLUESSEL.filter((k) => {
      const v = TRAVEL_BLURB_EL_GR[k]!;
      return v.includes(DQ) || /[–—]/.test(v) || v !== v.trim();
    });
    expect(bad).toEqual([]);
  });

  it("schreibt nirgends mehr «άμμοι» als Plural fuer Straende", () => {
    // Die eine falsche WORTWAHL, die in diesem Korpus zweimal vorkam: das Griechische sagt
    // «αμμουδιές», nicht «άμμοι». Wo die Ueberlagerung greift, darf sie nicht zurueckkehren.
    const bad = SCHLUESSEL.filter((k) => /\bάμμοι\b/.test(TRAVEL_BLURB_EL_GR[k]!));
    expect(bad).toEqual([]);
  });

  it("sagt «Ναυάγιο» genau einmal, wo es der NAME der Bucht ist", () => {
    // «Όρμος του ναυαγίου Ναυάγιο» war die doppelte Uebersetzung: «Ναυάγιο» IST das griechische
    // Wort fuer wreck UND der Name des Strandes.
    for (const k of ["Navagio wreck cove", "Shipwreck cliff cove"]) {
      const v = TRAVEL_BLURB_EL_GR[k]!;
            // Akzentblind, weil der Akzent im Genitiv WANDERT: Ναυάγιο -> Ναυαγίου. Ein Muster mit
      // festem Akzent haette hier still nie getroffen.
      expect((v.match(/ναυ[αά]γ/gi) ?? []).length, `${k}: ${v}`).toBe(1);
    }
  });

  it("behauptet kein Fjord in Kreta und keine Insel der Insel", () => {
    expect(TRAVEL_BLURB_EL_GR["Fjord-cliff hidden cove"]).not.toMatch(/φιόρδ/);
    expect(TRAVEL_BLURB_EL_GR["Crete island capital"]).not.toMatch(/νησιού της Κρήτης/);
  });
});
