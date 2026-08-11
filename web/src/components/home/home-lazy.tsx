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
