"use client";

// Rich "dashboard" cards for the SEO city page — the same polished gauges, charts and copilot
// advice shown on the home dashboard, but keyed to THIS city. The forecast is seeded from the
// page's server fetch (StaleForecastProvider); a CityLocationProvider overrides only the active
// place so the air-quality / copilot / alerts cards fetch the CITY's air + warnings (not the
// visitor's geolocation) while °C/°F still follows the visitor. Mount-gated: it renders nothing
// on SSR / the first paint (so it adds no hydration-sensitive markup and the page's crawlable
// SEO content is untouched), then mounts the live cards client-side.
import { useEffect, useState } from "react";
import { m as motion, useReducedMotion } from "framer-motion";
import { StaleForecastProvider } from "@/lib/forecast-context";
import { CityLocationProvider } from "@/lib/location-context";
import { SunriseSunsetCard } from "@/components/dashboard/Metrics";
import { NextHoursTempCard, NextHoursPrecipCard } from "@/components/dashboard/NextHours";
import { NowcastCard } from "@/components/dashboard/NowcastCard";
import { StatsChart } from "@/components/dashboard/StatsChart";
import { AlertsCard } from "@/components/dashboard/AlertsCard";
import { CopilotRecommendations } from "@/components/copilot/CopilotRecommendations";
import { useLargeViewport } from "@/lib/use-small-viewport";
import type { Forecast, GeoPlace } from "@/lib/types";

/**
 * WIE WEIT DIE KARTEN IN DIE STUNDENREIHE GREIFEN — und warum das hier steht.
 *
 * Gemessen am 27.09.2026 an /de/weather/germany/frankfurt-am-main: **665 KB HTML fuer 1.528
 * Woerter sichtbaren Text**. 60,5 % davon (412 KB) ist die RSC-Nutzlast, und deren groesster
 * Posten sind **385 Stundeneintraege mit je fuenfzehn ausgeschriebenen Feldnamen** — die
 * volle Sechzehn-Tage-Reihe, einmal als Prop an diesen Baum serialisiert.
 *
 * Gelesen wird davon:
 *   NextHours               48 Stunden ab jetzt  <- das Maximum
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

export function CityLiveCards({ forecast, place, label }: { forecast: Forecast; place: GeoPlace; label?: string }) {
  const [mounted, setMounted] = useState(false);
  const grossAnsicht = useLargeViewport();
  const reduce = useReducedMotion();
  useEffect(() => {
    const frame = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(frame);
  }, []);
  // Reserve the stack's room until it mounts. `null` here meant the page rendered without it
  // and then pushed ~1,700 px of content down on hydration — the whole second half of the page,
  // starting right under the hero (measured 11.09.2026: 1,698 px at 375, 1,631 at 768, 1,281 at
  // 1440 wide). The reserve is deliberately a little SHORTER than those heights: the real stack
  // varies with the data (nowcast, alerts, advice groups), and a reserve that overshoots would
  // make the content jump UP instead.
  if (!mounted) return <div aria-hidden className="min-h-[1500px] md:min-h-[1450px] lg:min-h-[1150px]" />;

  // Subtle staggered entrance: each section fades + rises in after the mount gate,
  // so the rich card stack assembles elegantly instead of popping. Reduced-motion
  // collapses the variants to an instant reveal (no offset, no duration).
  const container = { hidden: {}, show: { transition: { staggerChildren: reduce ? 0 : 0.07 } } };
  const item = {
    hidden: { opacity: reduce ? 1 : 0, y: reduce ? 0 : 10 },
    show: { opacity: 1, y: 0, transition: { duration: reduce ? 0 : 0.4, ease: [0.2, 0.8, 0.2, 1] as const } },
  };

  // Was hier bleibt, hat die Seite NICHT schon woanders: der Minuten-Nowcast, die 48 Stunden
  // Temperatur, das Regenfenster, der Sonnenbogen (ab `lg`), die amtlichen Warnungen, die
  // Copilot-Empfehlungen und die Statistik.
  return (
    <CityLocationProvider place={place}>
      <StaleForecastProvider stale={{ forecast, ts: 0 }} retry={() => {}}>
        <motion.section aria-label={label} className="space-y-4" variants={container} initial="hidden" animate="show">
          {/* KEINE MESSKARTEN MEHR — Luftqualitaet, Wind, Luftfeuchtigkeit, Luftdruck,
              Sichtweite.

              Ihr eigener Docblock hat den Grund schon benannt und dann verteidigt: sie
              wiederholten fuenf Werte, die die Faktenkacheln WEITER OBEN auf derselben Seite
              server-gerendert fuehren — und die der Absatz daneben noch einmal in Worte
              fasst ("Luftfeuchtigkeit 59 %, Wind 17 km/h aus NW"). Die Rechtfertigung war,
              dass jede Karte etwas hinzufuegt, das eine einzelne Zahl nicht kann: Tagesspanne
              und Boeen, Taupunkt, Drucktendenz, Sichtweitenspanne. Das stimmt — es ist nur
              nicht genug fuer fuenf Karten, die ein Leser durchscrollen muss, bevor die Seite
              zu dem kommt, was sie als Einzige hat: Stundenverlauf, Warnungen, Statistik.

              Wer die Tiefe will, findet sie eine Ebene weiter: /air-quality, /uv-index und
              die Wetteruebersicht selbst fuehren dieselben Werte mit ihren Zifferblaettern.

              Mit den Karten faellt der "Mehr"-Knopf weg, der nur Luftdruck und Sichtweite
              aufklappte. */}
          {/* Minute nowcast — the next 2h of precip at 15-min radar resolution. */}
          <motion.div variants={item}>
            <NowcastCard />
          </motion.div>
          {/* 48h temperature heatstrip + 24h precip bars. */}
          {/* [&>*:only-child]:col-span-2 — the precip card renders nothing on a dry day, and the
              temperature card then sat in the left half of an otherwise empty row (11.09.2026). */}
          <motion.div variants={item} className="grid items-start gap-4 lg:grid-cols-2 lg:[&>*:only-child]:col-span-2">
            <NextHoursTempCard />
            <NextHoursPrecipCard />
          </motion.div>
          {/* Sonnenbogen + amtliche Warnungen.

              Der Bogen nur auf schreibtischgrossen Ansichten, wie auf der Uebersicht: ein
              animierter Halbkreis mit Wolken, in dem drei Zahlen stehen, die auch als drei
              Zeilen dastehen koennten — auf dem Telefon 643 px am Ende einer langen Spalte.
              AUSGEHAENGT, nicht versteckt: `hidden lg:block` haette die schwerste Karte der
              Seite weiterhin auf jedem Telefon montiert.

              Die Warnkarte bleibt, wo sie ist. Auf dieser Ansicht wird ihr Platz bei ruhiger
              Lage zur Anzeige (`adWhenClear`) — sie steht hier also nie leer da. */}
          <motion.div variants={item} className="grid items-start gap-4 lg:grid-cols-2 lg:[&>*:only-child]:col-span-2">
            {/* Only with real sun times. A fallback provider (MET Norway compact) omits them, and
                the card then drew its full arc around three dashes — the biggest card in the row
                saying nothing (11.09.2026). The card itself keeps its "—" guard for the home
                dashboard, where it has a fixed slot. */}
            {grossAnsicht && !!forecast.daily[0]?.sunrise && !!forecast.daily[0]?.sunset && <SunriseSunsetCard />}
            <AlertsCard adWhenClear />
          </motion.div>
          {/* Outdoor-conditions score + hourly suitability + activity / allergy advice
              (showSun off — the arc above already covers sunrise/sunset). */}
          <motion.div variants={item}>
            <CopilotRecommendations showSun={false} />
          </motion.div>
          {/* 16-day temperature / precip / wind statistics chart. */}
          <motion.div variants={item}>
            <StatsChart />
          </motion.div>
        </motion.section>
      </StaleForecastProvider>
    </CityLocationProvider>
  );
}
