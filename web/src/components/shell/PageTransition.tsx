"use client";

import { Suspense, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { ViewSkeleton } from "./ViewSkeleton";
import { stripLocale } from "@/lib/seo-url";

/**
 * Keep the page fully readable from SSR, including while lazy animation features load.
 * The pathname key retains the route's reset behavior without dimming its content.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  // A segment-level loading file would put the entire page in a hidden React
  // stream segment. City weather must expose its initial conditions before scripts run.
  const isWeather = stripLocale(pathname ?? "").startsWith("/weather/");
  return (
    <div key={pathname} data-page-content>
      {isWeather ? children : <Suspense fallback={<ViewSkeleton />}>{children}</Suspense>}
    </div>
  );
}
