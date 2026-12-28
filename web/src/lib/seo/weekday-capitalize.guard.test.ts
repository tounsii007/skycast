// `capitalize` darf nicht an einen Wochentag, der MITTEN in einer Phrase steht.
//
// DIE MESSUNG, DIE ES ENTSCHEIDET. `text-transform: capitalize` am Wochentags-Span veraendert
// genau 21 der 34 Sprachen — die, in denen ICU die Abkuerzung kleinschreibt:
//
//   fr jeu.->Jeu.  es jue->Jue  it gio->Gio  pt qui.->Qui.  nl do->Do  pl czw.->Czw.
//   ru чт->Чт  uk чт->Чт  ro joi->Joi  sk št->Št  sv tors->Tors  fi to->To  nb tor.->Tor.
//   bg чт->Чт  hr čet->Čet  ca dj.->Dj.  is fim.->Fim.  cs čt->Čt  da tors.->Tors.
//   sl čet.->Čet.  lt kt->Kt
//
// Unberuehrt bleiben 13, darunter **en „Thu" und de „Do"** — also genau die zwei Sprachen,
// deren Rechtschreibung den Grossbuchstaben verlangt. Sie bekommen ihn schon von ICU.
//
// Die Klasse tat damit nichts, wo sie richtig gewesen waere, und wirkte ausschliesslich dort,
// wo sie falsch ist: „Fiable jusqu'a Jeu.", „Spolehlive do Ct", „Tillforlitligt till Tors",
// „Betrouwbaar tot Do". In allen 21 Sprachen werden Wochentagsnamen kleingeschrieben, und an
// diesen vier Stellen steht der Tag hinter einem Etikett bzw. hinter einer Praeposition — nicht
// satzinitial. **Fuenf der sechs Gegenleser-Gruppen haben es unabhaengig voneinander gemeldet**
// (romanisch, germanisch, slawisch-lateinisch, kyrillisch/griechisch, finno-baltisch), und der
// germanische Leser hat den Grund genannt, warum es so lange stand: aus deutscher Sicht ist der
// Fehler unsichtbar.
//
// DIE SPALTENKOEPFE SIND DER ANDERE FALL und behalten `capitalize`: dort steht der Tag ALLEIN
// in einer Zelle, und eine Zelle darf satzinitial sein. Zwei Gegenleser haben genau diese
// Unterscheidung gemacht, statt die Klasse pauschal zu verwerfen — der Waechter macht sie mit.
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { SEO_LANGS } from "./i18n-seo";

const SEO = join(process.cwd(), "src", "components", "seo");

/** Die vier Chips, in denen der Wochentag hinter einem Etikett steht. */
const CHIPS: Array<[string, string]> = [
  ["ForecastConfidence.tsx", "wd(reliableThrough.date)"],
  ["FireWeather.tsx", "wd(peakDay.date)"],
  ["FireWeather.tsx", "wd(firstHighDay.date)"],
  ["SurfSpotView.tsx", "wd(bestDay.date)"],
];

describe("der Wochentag mitten in der Phrase", () => {
  it.each(CHIPS)("%s / %s steht ohne capitalize", (file, call) => {
    const src = readFileSync(join(SEO, file), "utf8");
    const line = src.split(/\r?\n/).find((l) => l.includes(call) && l.includes("<span"));
    expect(line, `${file}: ${call} nicht gefunden — der Waechter zeigt ins Leere`).toBeTruthy();
    expect(line, `${file}: ${line?.trim()}`).not.toContain("capitalize");
  });

  // Ohne diesen Test koennte der obere gruen sein, weil `capitalize` niemandem etwas tut.
  it("die Klasse wuerde wirklich 21 Sprachen veraendern, und en/de NICHT", () => {
    const changed: string[] = [];
    const untouched: string[] = [];
    for (const l of ["en", ...SEO_LANGS]) {
      const s = new Intl.DateTimeFormat(l, { weekday: "short" }).format(new Date(2026, 0, 8));
      const cap = s.charAt(0).toLocaleUpperCase(l) + s.slice(1);
      (cap === s ? untouched : changed).push(l);
    }
    expect(changed.length, `veraendert: ${changed.join(" ")}`).toBeGreaterThanOrEqual(18);
    // Der Kern des Befundes: die zwei Sprachen, die den Grossbuchstaben brauchen, haben ihn schon.
    expect(untouched, "en und de muessen unberuehrt sein").toContain("en");
    expect(untouched, "en und de muessen unberuehrt sein").toContain("de");
    for (const l of ["fr", "es", "it", "pt", "nl", "cs", "pl", "ru", "sv", "da", "nb", "fi", "lt"]) {
      expect(changed, `${l} muesste betroffen sein`).toContain(l);
    }
  });
});

describe("die Spaltenkoepfe", () => {
  // Hier ist `capitalize` eine Entscheidung, keine Falle: der Tag steht allein in einer Zelle.
  // Der Test haelt die UNTERSCHEIDUNG fest, damit ein spaeterer Durchgang nicht pauschal
  // aufraeumt — in die eine oder die andere Richtung.
  it.each([
    ["ForecastConfidence.tsx", "dayColumnLabel(d.date, bcp)"],
    ["FireWeather.tsx", "dayColumnLabel(day.date, bcp)"],
    ["SurfSpotView.tsx", "dayColumnLabel(d.date, bcp)"],
  ])("%s / %s behaelt es", (file, call) => {
    const src = readFileSync(join(SEO, file), "utf8");
    const line = src.split(/\r?\n/).find((l) => l.includes(call) && l.includes("<span"));
    expect(line, `${file}: ${call} nicht gefunden`).toBeTruthy();
    expect(line, `${file}: ${line?.trim()}`).toContain("capitalize");
  });
});
