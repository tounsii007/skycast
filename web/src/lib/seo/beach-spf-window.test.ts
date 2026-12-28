import { describe, expect, it } from "vitest";
import { beachStrings } from "./beach-i18n";
import { SEO_LANGS } from "./i18n-seo";
import { spfWindow } from "@/components/seo/BeachView";

/**
 * Der Sonnenschutz-Hinweis nannte in allen 34 Sprachen fest „zwischen etwa 11:00 und 15:00".
 *
 * Das ist ein Fenster um 13:00 Uhr — und der Sonnenhoechststand liegt fast nirgends um 13:00.
 * Er haengt davon ab, wo ein Ort INNERHALB seiner Zeitzone liegt. Gemessen am 04.10.2026 aus
 * den Sonnenzeiten, die die Seite selbst anzeigt:
 *
 *   Tulum          06:41-18:35 → Hoechststand 12:38   (-22 Min.)
 *   Dubrovnik      06:48-18:24 → 12:36                (-24 Min.)
 *   Sylt           07:34-18:55 → 13:15                (+15 Min.)
 *   Tavira         07:28-19:09 → 13:19                (+19 Min.)
 *   Scheveningen   07:48-19:13 → 13:31                (+31 Min.)
 *
 * Und am westlichen Rand einer breiten Zeitzone wird daraus mehr als eine Stunde: Spanien
 * liegt im Sommer auf UTC+2, dessen Meridian 30° O ist — A Coruña auf 8,4° W hat seinen
 * Hoechststand gegen 14:20. Der Satz empfahl dort Schatten ab 11:00, also zwei Stunden bevor
 * es darauf ankommt, und liess ihn um 15:00 enden, 40 Minuten nach dem Hoechststand.
 *
 * Die Zeiten stehen in allen 34 Sprachen als „11:00" und „15:00" — ASCII, 24 Stunden, mit
 * Doppelpunkt, genau wie die Seite Sonnenauf- und -untergang schreibt. Deshalb laesst sich das
 * Fenster rechnen und einsetzen, OHNE einen einzigen Satz umzuformulieren. Diese Pruefung
 * haelt die Voraussetzung fest: wer den Satz umschreibt, erfaehrt hier, dass eine Rechnung
 * daran haengt.
 */
describe("spfNote — die Voraussetzung", () => {
  it("traegt in JEDER Sprache genau einmal 11:00 und einmal 15:00", () => {
    const bad: string[] = [];
    for (const lang of SEO_LANGS) {
      const s = beachStrings(lang)("spfNote", { uvlabel: "hoch" });
      const a = (s.match(/11:00/g) ?? []).length;
      const b = (s.match(/15:00/g) ?? []).length;
      if (a !== 1 || b !== 1) bad.push(`${lang}: ${a}x 11:00, ${b}x 15:00 — ${s}`);
    }
    expect(bad).toEqual([]);
  });
});

describe("spfWindow", () => {
  const note = "Schatten zwischen etwa 11:00 und 15:00 Uhr.";

  it("legt das Fenster um den Hoechststand, nicht um 13:00", () => {
    // Tulum: 06:41-18:35, Mitte 12:38 → auf die halbe Stunde 10:30-14:30.
    expect(spfWindow(note, 6 * 60 + 41, 18 * 60 + 35)).toBe("Schatten zwischen etwa 10:30 und 14:30 Uhr.");
    // A Coruña im Sommer, gerechnet: 07:50-21:00, Mitte 14:25 → 12:30-16:30.
    expect(spfWindow(note, 7 * 60 + 50, 21 * 60)).toBe("Schatten zwischen etwa 12:30 und 16:30 Uhr.");
  });

  it("laesst den Satz unveraendert, wo es nichts zu rechnen gibt", () => {
    expect(spfWindow(note, null, 18 * 60)).toBe(note);
    expect(spfWindow(note, 6 * 60, null)).toBe(note);
    // Mitternachtssonne / Polarnacht: kein Auf- und Untergang, also keine Mitte.
    expect(spfWindow(note, 10 * 60, 10 * 60)).toBe(note);
    expect(spfWindow(note, 12 * 60, 6 * 60)).toBe(note);
  });

  it("bleibt im Tageslicht und kippt bei einem zu kurzen Tag zurueck", () => {
    // Kurzer Wintertag 10:00-14:00: das Fenster waere 10:00-14:00 — dann steht der Satz
    // ueber den ganzen Tag und sagt nichts mehr. Also lieber unveraendert.
    expect(spfWindow(note, 10 * 60, 14 * 60)).toBe("Schatten zwischen etwa 10:00 und 14:00 Uhr.");
    expect(spfWindow(note, 11 * 60, 12 * 60)).toBe(note);
  });

  it("ruehrt einen Satz ohne die beiden Zeiten nicht an", () => {
    expect(spfWindow("Kein Fenster hier.", 6 * 60, 18 * 60)).toBe("Kein Fenster hier.");
  });

  it("schreibt zweistellig, wie die Seite ihre Sonnenzeiten schreibt", () => {
    // Mitte 11:00 → 09:00-13:00, nicht „9:00".
    expect(spfWindow(note, 5 * 60, 17 * 60)).toContain("09:00");
  });
});
