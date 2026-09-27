// Reines Rechenstueck, bewusst OHNE "use client": es laeuft im SERVER-Baum von CityWeather,
// und dort ist ein Export aus einer Client-Datei kein Aufruf, sondern eine Referenz — Next wirft
// dann "Attempted to call kuerzeFuerLiveKarten() from the server". Es stand bis v1.35.46 in
// components/seo/CityLiveCards.tsx und hat jede Ortsseite auf 500 gelegt.

import type { Forecast } from "@/lib/types";

/**
 * WIE WEIT DIE KARTEN IN DIE STUNDENREIHE GREIFEN — und warum das hier steht.
 *
 * Gemessen am 27.09.2026 an /de/weather/germany/frankfurt-am-main: **665 KB HTML fuer 1.528
 * Woerter sichtbaren Text**. 60,5 % davon (412 KB) ist die RSC-Nutzlast, und deren groesster
 * Posten sind **385 Stundeneintraege mit je fuenfzehn ausgeschriebenen Feldnamen** — die
 * volle Sechzehn-Tage-Reihe, einmal als Prop an diesen Baum serialisiert.
 *
 * Gelesen wird davon:
 *   NextHoursPrecipCard     24 Stunden ab jetzt  <- das Maximum seit v1.35.62
 *   (NextHoursTempCard      48 Stunden — steht seit v1.35.62 NICHT mehr in diesem Baum,
 *    sondern serverseitig in CityWeather; die Zahl unten ist seitdem grosszuegiger als
 *    noetig und bleibt es bewusst: sie ist ein Deckel, kein Ziel.)
 *   Metrics                 der laufende Tag + die naechsten ~3 h
 *   CopilotRecommendations  14 Stunden
 *   NowcastCard             die Minutenreihe, nicht die Stunden
 *   StatsChart / AlertsCard die Tagesreihe, nicht die Stunden
 *
 * Der Schnitt liegt bei 120 Stunden, nicht bei 48: die Seite wird per ISR ausgeliefert und
 * kann beim Abruf aelter sein als ihr Renderzeitpunkt (`stale-while-revalidate` haelt sie
 * im Zweifel lange). 72 Stunden Puffer heisst, dass selbst eine drei Tage alte Seite dem
 * 48-Stunden-Fenster noch volle Daten gibt — und die Reihe trotzdem auf ein knappes Drittel
 * schrumpft.
 *
 * WICHTIG: Der SERVER-Baum behaelt die volle Reihe. Gekuerzt wird nur, was den Weg durch das
 * HTML antritt. Wer hier eine Karte einhaengt, die weiter greift, muss die Zahl erhoehen —
 * `CityLiveCards.horizont.test.tsx` haelt sie gegen die Aufrufe der Karten.
 */
export const LIVE_CARDS_STUNDEN = 120;

/**
 * Die Stundenreihe auf das Fenster kuerzen, das die Karten wirklich lesen — ab der letzten
 * Stunde, die nicht in der Zukunft liegt, damit "jetzt" im Fenster bleibt.
 */
export function kuerzeFuerLiveKarten(forecast: Forecast, stunden = LIVE_CARDS_STUNDEN): Forecast {
  const reihe = forecast.hourly;
  if (!Array.isArray(reihe) || reihe.length <= stunden) return forecast;
  // Zeichenketten-Vergleich wie in lib/weather/current-hour: die Zeitstempel tragen keinen
  // Versatz und meinen Ortszeit, `new Date()` laese sie als Zeit des Servers.
  const jetzt = forecast.current?.time ?? "";
  let start = 0;
  for (let i = 0; i < reihe.length; i++) {
    if (reihe[i].time <= jetzt) start = i;
    else break;
  }
  return { ...forecast, hourly: reihe.slice(start, start + stunden) };
}

