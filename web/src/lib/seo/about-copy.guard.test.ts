// WAECHTER fuer /about — die Seite, die es vorher NICHT hatte.
//
// Beim Nachtragen des dritten Blend-Absatzes (19.09.2026) fiel auf, dass keine einzige
// Zusicherung auf `about-copy.ts` zeigt: 34 Sprachtabellen, 13 Schluessel, und niemand pruefte,
// ob eine Sprache einen davon verliert. `aboutCopy()` faellt still auf Englisch zurueck — eine
// fehlende Zeile sieht man auf einer deutschen Seite also erst beim Lesen. Ausgerechnet auf dem
// Anker, an dem die Website ihre Verlaesslichkeit belegt.
//
// Drei Pruefungen: vollstaendig, mechanisch sauber, und — fuer den neuen Absatz — dass er die
// fuenf Modellnamen wirklich traegt, denn er ist der einzige Text der Seite, der eine
// UEBERPRUEFBARE Behauptung ueber die Rechnung macht.
import { describe, it, expect } from "vitest";
import { ABOUT_COPY, ABOUT_COPY_EN, ABOUT_SOURCES, aboutCopy } from "./about-copy";

const LANGS = Object.keys(ABOUT_COPY);
const KEYS = Object.keys(ABOUT_COPY_EN);

/** Vier erfundene Fehler, die der Durchgang melden MUSS — sonst belegt sein „sauber" nichts. */
const PROBE: Record<string, Record<string, string>> = {
  zzprobe: {
    a: "Ein Satz ohne Punkt",
    b: "Doppeltes  Leerzeichen.",
    c: "Klammer auf (ohne zu.",
    d: "Anführungszeichen „offen und nie zu.",
  },
};

function scan(tables: Record<string, Record<string, string>>): string[] {
  const hits: string[] = [];
  const add = (l: string, k: string, why: string, v: string) => hits.push(`${l}.${k} — ${why}: ${v.slice(0, 90)}`);
  for (const [lang, dict] of Object.entries(tables)) {
    for (const [k, v] of Object.entries(dict)) {
      // Ueberschriften (…H) sind Titel und tragen keinen Schlusspunkt.
      const isHeading = k.endsWith("H");
      const ends = lang === "ja" || lang === "zh" ? ["。"] : [".", "!", "?", "؟", "।"];
      if (!isHeading && !ends.some((e) => v.endsWith(e))) add(lang, k, "kein Satzschluss", v);
      if (/ {2}/.test(v)) add(lang, k, "doppeltes Leerzeichen", v);
      if (/ [,;](?!\d)/.test(v) && lang !== "fr") add(lang, k, "Leerzeichen vor Satzzeichen", v);
      const brk = (v.split("(").length - 1) - (v.split(")").length - 1);
      if (brk !== 0) add(lang, k, "unpaarige Klammern", v);
      const gui = (v.split("«").length - 1) - (v.split("»").length - 1);
      if (gui !== 0) add(lang, k, "unpaarige Guillemets", v);
      // Gezaehlt wird die ANZAHL der typografischen Anfuehrungszeichen, nicht welches Glyph zu
      // welchem passt: „…" ist im Polnischen, Rumaenischen und Ungarischen richtig, "…" im
      // Tuerkischen und Chinesischen, und eine feste Paarung haette alle fuenf als Fehler
      // gemeldet. Unpaarig ist unpaarig — und genau das faellt ungerade aus.
      const q = (v.match(/[„“”]/g) ?? []).length;
      if (q % 2 !== 0) add(lang, k, "unpaariges Anfuehrungszeichen", v);
    }
  }
  return hits;
}

describe("about-copy", () => {
  it("die Selbstprobe schlaegt an", () => {
    expect(scan(PROBE).length, "der Durchgang findet seine eigenen Fehler nicht").toBe(4);
  });

  it("keine Sprache verliert einen Schluessel", () => {
    expect(LANGS.length, "die Sprachtabelle ist geschrumpft").toBeGreaterThanOrEqual(33);
    const missing: string[] = [];
    for (const l of LANGS) for (const k of KEYS) if (!ABOUT_COPY[l as never]?.[k]) missing.push(`${l}.${k}`);
    expect(missing.join(", ")).toBe("");
  });

  it("und keine traegt einen Schluessel, den es auf Englisch nicht gibt", () => {
    const extra: string[] = [];
    for (const l of LANGS) for (const k of Object.keys(ABOUT_COPY[l as never] ?? {})) if (!KEYS.includes(k)) extra.push(`${l}.${k}`);
    // Ein Schluessel ohne englische Entsprechung wird nie gelesen — aboutCopy() sucht ihn nicht.
    expect(extra.join(", ")).toBe("");
  });

  it("ist mechanisch sauber", () => {
    const hits = scan(ABOUT_COPY as unknown as Record<string, Record<string, string>>);
    expect(hits.join("\n"), `${hits.length} Befunde`).toBe("");
  });

  it("nennt in JEDER Sprache die fuenf Laeufe, die die Mischung wirklich bildet", () => {
    // Die Modellnamen sind Eigennamen und bleiben lateinisch, auch in kyrillischer, arabischer
    // und ostasiatischer Schrift — der Satz ist nur dann belegbar, wenn sie dastehen. ICON, GFS
    // und GEM stehen in den Tabellen so; best_match und IFS ebenso.
    const NAMES = ["best_match", "IFS", "ICON", "GFS", "GEM"];
    const gaps: string[] = [];
    for (const l of ["en", ...LANGS]) {
      const v = aboutCopy(l, "blendBody3");
      for (const n of NAMES) if (!v.includes(n)) gaps.push(`${l}: ${n}`);
    }
    expect(gaps.join(", ")).toBe("");
  });

  it("verlinkt jede genannte Quelle und beschreibt sie in jeder Sprache", () => {
    for (const s of ABOUT_SOURCES) {
      expect(s.url.startsWith("https://"), `${s.key} ohne https`).toBe(true);
      expect(KEYS, `${s.key} fehlt in der englischen Tabelle`).toContain(s.key);
    }
  });
});
