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
import { ChevronDown } from "lucide-react";
import { StaleForecastProvider } from "@/lib/forecast-context";
import { CityLocationProvider } from "@/lib/location-context";
import {
  AirQualityCard,
  HumidityCard,
  PressureCard,
  SunriseSunsetCard,
  VisibilityCard,
  WindCard,
} from "@/components/dashboard/Metrics";
import { NextHoursTempCard, NextHoursPrecipCard } from "@/components/dashboard/NextHours";
import { NowcastCard } from "@/components/dashboard/NowcastCard";
import { StatsChart } from "@/components/dashboard/StatsChart";
import { AlertsCard } from "@/components/dashboard/AlertsCard";
import { CopilotRecommendations } from "@/components/copilot/CopilotRecommendations";
import { useLocale } from "@/lib/i18n";
import { useLargeViewport } from "@/lib/use-small-viewport";
import type { Forecast, GeoPlace } from "@/lib/types";

export function CityLiveCards({ forecast, place, label }: { forecast: Forecast; place: GeoPlace; label?: string }) {
  const [mounted, setMounted] = useState(false);
  // Dieselbe Aufteilung wie im Kopfbereich der Uebersicht: Wind und Luftfeuchtigkeit stehen,
  // Luftdruck und Sichtweite kommen auf Wunsch. Beide Beschriftungen sind vorhandene
  // Schluessel in allen 34 Sprachen (nav.more / act.close), also kein erfundener Text.
  const [detailsOffen, setDetailsOffen] = useState(false);
  const grossAnsicht = useLargeViewport();
  const { t } = useLocale();
  const reduce = useReducedMotion();
  useEffect(() => {
    const frame = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(frame);
  }, []);
  if (!mounted) return null;

  // Subtle staggered entrance: each section fades + rises in after the mount gate,
  // so the rich card stack assembles elegantly instead of popping. Reduced-motion
  // collapses the variants to an instant reveal (no offset, no duration).
  const container = { hidden: {}, show: { transition: { staggerChildren: reduce ? 0 : 0.07 } } };
  const item = {
    hidden: { opacity: reduce ? 1 : 0, y: reduce ? 0 : 10 },
    show: { opacity: 1, y: 0, transition: { duration: reduce ? 0 : 0.4, ease: [0.2, 0.8, 0.2, 1] as const } },
  };

  // These cards restate five values the page's SSR fact tiles already show (UV, wind, humidity,
  // pressure, visibility) — deliberately, because each adds what a single number cannot: the
  // day's wind low/high and gusts, the dew point behind the humidity, the 3h barometric
  // tendency, today's visibility range, the UV dial and its sun-protection advice. What made the
  // repeat read as a bug was that the UV card DISAGREED with the tile (see lib/weather/uv-scale);
  // with that fixed the two are a summary and its detail. Labelling the region says so to
  // assistive tech, which otherwise meets the same six metric names twice with nothing between.
  return (
    <CityLocationProvider place={place}>
      <StaleForecastProvider stale={{ forecast, ts: 0 }} retry={() => {}}>
        <motion.section aria-label={label} className="space-y-4" variants={container} initial="hidden" animate="show">
          {/* Luftqualitaet + die Kernwerte.

              KEINE UV-KARTE MEHR — dieselbe Entscheidung wie auf der Uebersicht: an den
              meisten Tagen eine ganze Karte samt Farbskala und Schutzhinweis, um zu sagen,
              dass nichts zu tun ist. Der Wert steht als Faktenkachel weiter oben auf dieser
              Seite (server-gerendert, also auch fuer einen Crawler), und /uv-index fuehrt
              die volle Ansicht.

              LUFTDRUCK UND SICHTWEITE hinter "Mehr". Sie beantworten eine Frage, die selten
              jemand stellt, und standen hier als zwei volle Karten in einer Spalte, die auf
              dem Telefon ohnehin zu lang ist. Geloescht ist nichts. */}
          <motion.div variants={item} className="grid items-start gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <AirQualityCard />
            <WindCard />
            <HumidityCard />
            {detailsOffen && (
              <>
                <PressureCard />
                <VisibilityCard />
              </>
            )}
          </motion.div>
          <motion.div variants={item}>
            <button
              type="button"
              onClick={() => setDetailsOffen((v) => !v)}
              aria-expanded={detailsOffen}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-xl bg-veil px-3 text-xs font-medium text-ink-soft transition hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50 pointer-coarse:min-h-11"
            >
              <ChevronDown className={`size-3.5 transition-transform${detailsOffen ? " rotate-180" : ""}`} aria-hidden="true" />
              {detailsOffen ? t("act.close") : t("nav.more")}
            </button>
          </motion.div>
          {/* Minute nowcast — the next 2h of precip at 15-min radar resolution. */}
          <motion.div variants={item}>
            <NowcastCard />
          </motion.div>
          {/* 48h temperature heatstrip + 24h precip bars. */}
          <motion.div variants={item} className="grid items-start gap-4 lg:grid-cols-2">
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
          <motion.div variants={item} className="grid items-start gap-4 lg:grid-cols-2">
            {grossAnsicht && <SunriseSunsetCard />}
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
