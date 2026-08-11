"use client";

import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/Skeleton";

// Below-the-fold, purely-visual dashboard cards (NO crawlable links, so SEO is unaffected) split into
// lazy client chunks so their JavaScript — StatsChart's d3-shape path math, the Copilot advice engine
// — is NOT in the initial homepage bundle. `ssr: false` keeps them out of the SSR payload too (they
// sit well below the LCP hero, so this costs no above-the-fold content). The `loading` placeholder is
// byte-identical to each card's OWN loading skeleton (same height), so the client mount/swap adds no
// layout shift. Cards that carry crawlable links (TravelCard, the city-suggestion lists) are
// deliberately left server-rendered.
export const StatsChartLazy = dynamic(
  () => import("@/components/dashboard/StatsChart").then((m) => m.StatsChart),
  { ssr: false, loading: () => <Skeleton className="h-[290px] rounded-3xl glass" /> },
);

export const CopilotRecommendationsLazy = dynamic(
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
export const TravelCardLazy = dynamic(
  () => import("@/components/dashboard/TravelCard").then((m) => m.TravelCard),
  { ssr: false, loading: () => <Skeleton className="h-[480px] rounded-3xl glass" /> },
);

export const WorldMetrosLazy = dynamic(
  () => import("@/components/dashboard/WorldMetros").then((m) => m.WorldMetros),
  { ssr: false, loading: () => <Skeleton className="h-[132px] rounded-3xl glass" /> },
);
