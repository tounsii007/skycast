import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { LIVE_CARDS_STUNDEN, kuerzeFuerLiveKarten } from "@/lib/weather/live-cards-window";
import type { Forecast, HourPoint } from "@/lib/types";

/**
 * 665 KB HTML fuer 1.528 Woerter sichtbaren Text (gemessen am 27.09.2026 an
 * /de/weather/germany/frankfurt-am-main). 60,5 % davon war RSC-Nutzlast, und deren groesster
 * Posten war die volle Sechzehn-Tage-Stundenreihe: 385 Eintraege mit je fuenfzehn
 * ausgeschriebenen Feldnamen, serialisiert als Prop an einen Baum, der beim ersten Paint
 * ueberhaupt nichts rendert (CityLiveCards ist mount-gated).
 *
 * Dieser Test haelt zwei Dinge zusammen, die sonst auseinanderlaufen: die Zahl, auf die
 * gekuerzt wird, und das, was die Karten wirklich lesen.
 */
const HIER = __dirname;
const DASH = join(HIER, "..", "dashboard");

function reihe(n: number, ab = 0): HourPoint[] {
  return Array.from({ length: n }, (_, i) => ({
    time: `2026-09-${String(20 + Math.floor((ab + i) / 24)).padStart(2, "0")}T${String((ab + i) % 24).padStart(2, "0")}:00`,
    temperature: 15,
    apparentTemperature: 14,
    weatherCode: 1,
    isDay: true,
    humidity: 60,
    windSpeed: 10,
    windDirection: 180,
    windGusts: 15,
    precipitation: 0,
    precipitationProbability: 10,
    pressure: 1015,
    cloudCover: 30,
    uvIndex: 3,
    visibility: 20000,
  })) as HourPoint[];
}

const fc = (hourly: HourPoint[], jetzt: string): Forecast =>
  ({
    latitude: 50,
    longitude: 8,
    timezone: "Europe/Berlin",
    current: { time: jetzt, temperature: 15 },
    hourly,
    daily: [],
  }) as unknown as Forecast;

describe("kuerzeFuerLiveKarten", () => {
  it("kuerzt die Sechzehn-Tage-Reihe auf das Fenster der Karten", () => {
    const voll = reihe(385);
    const k = kuerzeFuerLiveKarten(fc(voll, "2026-09-20T00:00"));
    expect(voll.length).toBe(385);
    expect(k.hourly.length).toBe(LIVE_CARDS_STUNDEN);
  });

  it("beginnt bei der laufenden Stunde, nicht am Anfang der Reihe", () => {
    // Die Karten filtern ab "jetzt". Waere der Schnitt am Reihenanfang, faenden sie in einer
    // ISR-Seite, die einen Tag alt ist, nur noch Vergangenheit.
    const k = kuerzeFuerLiveKarten(fc(reihe(385), "2026-09-22T05:00"));
    expect(k.hourly[0].time).toBe("2026-09-22T05:00");
  });

  it("laesst eine ohnehin kurze Reihe unveraendert (und gibt dasselbe Objekt zurueck)", () => {
    const kurz = fc(reihe(48), "2026-09-20T00:00");
    expect(kuerzeFuerLiveKarten(kurz)).toBe(kurz);
  });

  it("behaelt ein volles 48-Stunden-Fenster, auch wenn die Seite drei Tage alt ist", () => {
    // Der eigentliche Grund fuer 120 statt 48: `stale-while-revalidate` kann eine Seite lange
    // ausliefern. Gerechnet wird ab dem Renderzeitpunkt; der Leser kommt spaeter.
    const k = kuerzeFuerLiveKarten(fc(reihe(385), "2026-09-20T00:00"));
    const dreiTageSpaeter = "2026-09-23T00:00";
    const nochVorhanden = k.hourly.filter((h) => h.time >= dreiTageSpaeter).length;
    expect(nochVorhanden).toBeGreaterThanOrEqual(48);
  });

  it("ruehrt die uebrigen Felder des Forecasts nicht an", () => {
    const voll = fc(reihe(385), "2026-09-20T00:00");
    const k = kuerzeFuerLiveKarten(voll);
    expect(k.daily).toBe(voll.daily);
    expect(k.timezone).toBe(voll.timezone);
    expect(k.current).toBe(voll.current);
  });
});

describe("die Zahl deckt, was die Karten lesen", () => {
  it("keine Karte im Baum greift weiter als LIVE_CARDS_STUNDEN", () => {
    // Liest die Aufrufe aus dem Quelltext, statt sie hier abzuschreiben: so faellt es auf,
    // wenn jemand das Fenster einer Karte vergroessert, ohne diese Zahl mitzuziehen.
    const nextHours = readFileSync(join(DASH, "NextHours.tsx"), "utf8");
    const fenster = [...nextHours.matchAll(/forwardHours\([^,]+,\s*(\d+)\)/g)].map((m) => Number(m[1]));
    expect(fenster.length, "forwardHours-Aufrufe nicht gefunden — Muster geaendert?").toBeGreaterThan(0);
    for (const f of fenster) {
      expect(f, `NextHours liest ${f} Stunden, gekuerzt wird auf ${LIVE_CARDS_STUNDEN}`).toBeLessThanOrEqual(
        LIVE_CARDS_STUNDEN,
      );
    }
    // Der groesste bekannte Griff ist 48; bleibt Luft fuer den ISR-Versatz.
    expect(Math.max(...fenster)).toBeLessThanOrEqual(48);
  });
});
