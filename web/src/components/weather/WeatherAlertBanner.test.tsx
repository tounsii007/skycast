/**
 * Der Waechter fuer die Regel aus §18 und §28: Rot gehoert der Behoerde.
 *
 * `lib/alerts.ts` leitet aus der reinen Vorhersage Meldungen ab und gibt dem abgeleiteten
 * Gewitter `severity: "warning"`. Ohne Deckel faerbt das die Karte rot — mit demselben Rot,
 * das eine Meteoalarm- oder NWS-Warnung bekommt. Dieser Test haelt den Deckel fest.
 */
import { describe, expect, it } from "vitest";
import { tierOf } from "./WeatherAlertBanner";

describe("tierOf — Rot gehoert der amtlichen Warnung (§18/§28)", () => {
  it("eine ABGELEITETE Gewitterwarnung wird hoechstens orange", () => {
    // Genau der Fall aus lib/alerts.ts: deriveAlerts vergibt dem Gewitter "warning".
    expect(tierOf({ severity: "warning", derived: true })).toBe("elevated");
  });

  it("eine abgeleitete Beobachtung bleibt orange", () => {
    expect(tierOf({ severity: "watch", derived: true })).toBe("elevated");
  });

  it("ein abgeleiteter Hinweis bleibt gelb", () => {
    expect(tierOf({ severity: "advisory", derived: true })).toBe("info");
  });

  it("eine AMTLICHE Warnung behaelt ihre volle Stufe", () => {
    expect(tierOf({ severity: "warning", derived: false })).toBe("severe");
    expect(tierOf({ severity: "watch", derived: false })).toBe("elevated");
    expect(tierOf({ severity: "advisory", derived: false })).toBe("info");
  });

  it("es gibt keinen Weg zu Rot, der nicht ueber eine amtliche Warnung fuehrt", () => {
    // Die Probe ueber ALLE Kombinationen — damit eine spaetere Stufe (oder ein spaeterer
    // Sonderfall) die Regel nicht an einer Stelle umgeht, die niemand einzeln geprueft hat.
    const stufen = ["advisory", "watch", "warning"] as const;
    for (const severity of stufen) {
      for (const derived of [true, false]) {
        const tier = tierOf({ severity, derived });
        if (tier === "severe") {
          expect(derived, `severity=${severity} derived=${derived} wurde rot`).toBe(false);
          expect(severity).toBe("warning");
        }
      }
    }
  });
});
