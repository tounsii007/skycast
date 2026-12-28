"use client";

import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/Skeleton";
import { useLargeViewport } from "@/lib/use-small-viewport";
import { ViewportDeferred } from "@/components/ui/ViewportDeferred";
import type { ComponentProps } from "react";

// Below-the-fold, purely-visual dashboard cards (NO crawlable links, so SEO is unaffected) split into
// lazy client chunks so their JavaScript — StatsChart's d3-shape path math, the Copilot advice engine
// — is NOT in the initial homepage bundle. `ssr: false` keeps them out of the SSR payload too (they
// sit well below the LCP hero, so this costs no above-the-fold content). The `loading` placeholder is
// byte-identical to each card's OWN loading skeleton (same height), so the client mount/swap adds no
// layout shift. Cards that carry crawlable links (TravelCard, the city-suggestion lists) are
// deliberately left server-rendered.
const StatsChartChunk = dynamic(
  () => import("@/components/dashboard/StatsChart").then((m) => m.StatsChart),
  { ssr: false, loading: () => <Skeleton className="h-[290px] rounded-3xl glass" /> },
);

const AirQualityCardChunk = dynamic(
  () => import("@/components/dashboard/Metrics").then((m) => m.AirQualityCard),
  { ssr: false, loading: () => <Skeleton className="h-[230px] rounded-3xl glass" /> },
);

export function AirQualityCardLazy() {
  return <ViewportDeferred placeholder={<Skeleton className="h-[230px] rounded-3xl glass" />}><AirQualityCardChunk /></ViewportDeferred>;
}

const CopilotRecommendationsChunk = dynamic(
  () => import("@/components/copilot/CopilotRecommendations").then((m) => m.CopilotRecommendations),
  { ssr: false, loading: () => <Skeleton className="h-[520px] rounded-3xl glass" /> },
);

// TravelCard + WorldMetros are the homepage's only RUNTIME importers of the big travel-data arrays
// (CITIES/BEACHES/ISLANDS — BEACHES alone is ~3k rows; both filter the full list to show a handful).
// CitySurroundings/NearbyCities/Sidebar import only the TYPE (erased). Splitting these two into lazy
// chunks moves those arrays out of the INITIAL homepage bundle — the largest single "unused JS" item.
// Both are below the LCP hero and carry only dynamic (reshuffled, non-canonical) links, so ssr:false
// costs no stable SEO content. Skeleton heights approximate the loaded cards (both below the fold, so
// any residual shift is within the ~0.006 non-forecast CLS budget).

const WorldMetrosChunk = dynamic(
  () => import("@/components/dashboard/WorldMetros").then((m) => m.WorldMetros),
  // Das Skelett steht INNERHALB der gemeinsamen Karte der drei Ortsspuren (HomeBody), nicht
  // mehr an ihrer Stelle: eine Glaskarte waere dort eine Karte in einer Karte. Die Hoehe ist
  // die einer Spur (Beschriftung + eine Zeile Chips), nicht die einer Karte.
  { ssr: false, loading: () => <Skeleton className="h-[66px] rounded-2xl" /> },
);

// #6.3 (reduce initial hydration): the DEEPEST below-the-fold cards on BOTH desktop and mobile —
// the sunrise/sunset arc (its own animated SVG scene, the single heaviest card to hydrate) and the
// two next-hours charts. Deferring them with ssr:false takes them out of the initial hydration
// burst (lower TBT / main-thread on the critical path); they mount just after hydration. They carry
// NO crawlable links (pure data viz), so SSR-skipping costs no SEO. The loading skeleton matches
// each card's OWN skeleton height EXACTLY, and all three sit well below the fold, so the mount adds
// no CLS-counting shift (same contract as the lazy cards above). The metric GAUGES are deliberately
// NOT deferred — on desktop they sit near the fold, where a deferred mount could shift visible
// content and regress the (good) desktop CLS.
const SunriseSunsetCardChunk = dynamic(
  () => import("@/components/dashboard/Metrics").then((m) => m.SunriseSunsetCard),
  { ssr: false, loading: () => <Skeleton className="h-[230px] rounded-3xl glass" /> },
);
const NextHoursTempCardChunk = dynamic(
  () => import("@/components/dashboard/NextHours").then((m) => m.NextHoursTempCard),
  { ssr: false, loading: () => <Skeleton className="h-[188px] rounded-3xl glass" /> },
);
const NextHoursPrecipCardChunk = dynamic(
  () => import("@/components/dashboard/NextHours").then((m) => m.NextHoursPrecipCard),
  { ssr: false, loading: () => <Skeleton className="h-[132px] rounded-3xl glass" /> },
);

/**
 * Die Sonnenauf-/untergangskarte gibt es nur auf schreibtischgrossen Ansichten.
 *
 * Sie ist die groesste reine Schaukarte der Uebersicht: ein animierter Bogen mit Wolken, in
 * dem drei Zahlen stehen, die auch als drei Zeilen dastehen koennten. Auf dem Telefon stand
 * sie am Ende einer ohnehin langen Spalte und kostete dort das schwerste Hydrations-Buendel
 * aller Karten. Auf dem Schreibtisch fuellt sie Platz in der Seitenspalte, der sonst leer
 * bliebe — dort darf sie bleiben.
 *
 * Ausgehaengt, nicht bloss versteckt: `hidden lg:block` haette ihr Buendel weiterhin auf jedem
 * Telefon angefordert.
 */
export function SunriseSunsetCardDesktop() {
  return useLargeViewport() ? <SunriseSunsetCardLazy /> : null;
}

export function StatsChartLazy() {
  return <ViewportDeferred placeholder={<Skeleton className="h-[290px] rounded-3xl glass" />}><StatsChartChunk /></ViewportDeferred>;
}
export function CopilotRecommendationsLazy(props: { showSun?: boolean; pollenElsewhere?: boolean }) {
  return <ViewportDeferred placeholder={<Skeleton className="h-[520px] rounded-3xl glass" />}><CopilotRecommendationsChunk {...props} /></ViewportDeferred>;
}
export function WorldMetrosLazy(props: ComponentProps<typeof WorldMetrosChunk>) {
  return <ViewportDeferred placeholder={<Skeleton className="h-[66px] rounded-2xl" />}><WorldMetrosChunk {...props} /></ViewportDeferred>;
}
export function SunriseSunsetCardLazy() {
  return <ViewportDeferred placeholder={<Skeleton className="h-[230px] rounded-3xl glass" />}><SunriseSunsetCardChunk /></ViewportDeferred>;
}
export function NextHoursTempCardLazy() {
  return <ViewportDeferred placeholder={<Skeleton className="h-[188px] rounded-3xl glass" />}><NextHoursTempCardChunk /></ViewportDeferred>;
}
export function NextHoursPrecipCardLazy() {
  return <ViewportDeferred placeholder={<Skeleton className="h-[132px] rounded-3xl glass" />}><NextHoursPrecipCardChunk /></ViewportDeferred>;
}
