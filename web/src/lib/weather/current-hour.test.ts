import { describe, it, expect } from "vitest";
import { istLaufendeStunde, laufendeStundeIndex, stundenFenster } from "./current-hour";

// Die Reihe, mit der die beiden alten Rechnungen am 27.09.2026 auseinanderliefen
// (echte Werte aus /api/forecast fuer Marburg, 10:45, gemessen 17,6 Grad).
const reihe = [
  { time: "2026-09-27T08:00", temperature: 10.9 },
  { time: "2026-09-27T09:00", temperature: 12.3 },
  { time: "2026-09-27T10:00", temperature: 15.5 },
  { time: "2026-09-27T11:00", temperature: 18.3 },
  { time: "2026-09-27T12:00", temperature: 19.6 },
];

describe("laufendeStundeIndex", () => {
  it("mitten in der Stunde trifft es die laufende, nicht die naechste", () => {
    // Der Fehler der ORTSSEITE: findIndex(t >= jetzt) ergab hier 11:00 — die Zukunft.
    expect(laufendeStundeIndex(reihe, "2026-09-27T10:45")).toBe(2);
    expect(reihe[laufendeStundeIndex(reihe, "2026-09-27T10:45")].time).toBe("2026-09-27T10:00");
  });

  it("exakt zur vollen Stunde trifft es DIESE Stunde, nicht die vergangene", () => {
    // Der Fehler der UEBERSICHT: `>= jetzt - 1h` liess um Punkt 10:00 die 09:00 durch
    // und klebte "Jetzt" darauf.
    expect(reihe[laufendeStundeIndex(reihe, "2026-09-27T10:00")].time).toBe("2026-09-27T10:00");
  });

  it("eine Sekunde vor der vollen Stunde bleibt es die alte Stunde", () => {
    expect(reihe[laufendeStundeIndex(reihe, "2026-09-27T09:59")].time).toBe("2026-09-27T09:00");
  });

  it("liegt die ganze Reihe in der Zukunft, ist es Index 0", () => {
    expect(laufendeStundeIndex(reihe, "2026-09-27T06:00")).toBe(0);
  });

  it("leere Reihe oder fehlende Zeit ergibt 0 statt einer Ausnahme", () => {
    expect(laufendeStundeIndex([], "2026-09-27T10:45")).toBe(0);
    expect(laufendeStundeIndex(reihe, "")).toBe(0);
  });

  it("vergleicht als Zeichenkette — die Zeitzone des Auswertenden aendert nichts", () => {
    // Derselbe Aufruf muss in jeder TZ dasselbe ergeben; `new Date("…T10:00")` wuerde je
    // nach Umgebung um Stunden verschieben (Node auf UTC, Browser auf Ortszeit).
    const tz = process.env.TZ;
    try {
      for (const z of ["UTC", "America/Los_Angeles", "Asia/Tokyo"]) {
        process.env.TZ = z;
        expect(reihe[laufendeStundeIndex(reihe, "2026-09-27T10:45")].time).toBe("2026-09-27T10:00");
      }
    } finally {
      process.env.TZ = tz;
    }
  });
});

describe("istLaufendeStunde — faengt die veraltete Antwort ab", () => {
  it("die Stunde, die den Moment traegt, darf 'Jetzt' heissen", () => {
    expect(istLaufendeStunde(reihe, 2, "2026-09-27T10:45")).toBe(true);
  });

  it("eine Stunde, die noch nicht begonnen hat, nicht", () => {
    expect(istLaufendeStunde(reihe, 3, "2026-09-27T10:45")).toBe(false);
  });

  it("eine vergangene Stunde nicht — der Fall 'Antwort kam aus dem Zwischenspeicher'", () => {
    // Genau der gemeldete Befund: um 09:33 stand in der Detailzeile 08:00.
    expect(istLaufendeStunde(reihe, 0, "2026-09-27T09:33")).toBe(false);
  });
});

describe("stundenFenster", () => {
  it("beginnt nach einer Datenlücke mit der nächsten Prognose, ohne Jetzt-Label", () => {
    const hours = [reihe[0], reihe[3], reihe[4]];
    expect(stundenFenster(hours, "2026-09-27T09:30")).toEqual({
      startIdx: 1, hours: reihe.slice(3), jetztIdx: -1,
    });
    expect(stundenFenster(hours, "2026-09-27T08:59").jetztIdx).toBe(0);
  });

  it("erkennt eine ungültige Ortszeit nicht als laufende Stunde", () => {
    expect(stundenFenster([{ time: "unbekannt" }], "2026-09-27T10:00").jetztIdx).toBe(-1);
  });

  it("vergleicht Z, Sekundenbruchteile und Versatz als denselben Zeitpunkt", () => {
    const hours = [
      { time: "2026-12-01T22:00:00Z" },
      { time: "2026-12-02T00:00:00+01:00" },
    ];
    expect(stundenFenster(hours, "2026-12-01T23:00:00.000Z")).toMatchObject({ startIdx: 1, jetztIdx: 0 });
    expect(stundenFenster(hours, "2026-12-02T00:00:00Z").jetztIdx).toBe(-1);
  });

  it("beginnt bei der laufenden Stunde und meldet die Jetzt-Position", () => {
    const { hours, jetztIdx, startIdx } = stundenFenster(reihe, "2026-09-27T10:45", 3);
    expect(startIdx).toBe(2);
    expect(hours.map((h) => h.time)).toEqual(["2026-09-27T10:00", "2026-09-27T11:00", "2026-09-27T12:00"]);
    expect(jetztIdx).toBe(0);
  });

  it("veraltete Vorhersage: kein Fenster traegt 'Jetzt'", () => {
    // Die Antwort ist zwei Stunden alt — die erste Stunde des Fensters ist vorbei.
    const alt = [reihe[0], reihe[1]];
    const { jetztIdx } = stundenFenster(alt, "2026-09-27T11:20", 24);
    expect(jetztIdx).toBe(-1);
  });
});
