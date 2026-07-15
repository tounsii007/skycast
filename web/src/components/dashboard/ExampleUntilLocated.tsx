"use client";

import type { ReactNode } from "react";
import { useLocation } from "@/lib/location-context";

/**
 * Wraps the SSR "example" forecast (a FIXED anchor city, e.g. London) that a view renders
 * for crawlers, no-JS visitors and the brief moment before the visitor's own location
 * resolves. Once a REAL place is known ({@code resolved} — saved, IP or device geolocation),
 * the example is hidden: the interactive strip/table below already shows the visitor's OWN
 * city, so leaving the fixed-city example up would be a confusing duplicate ("why does /hourly
 * show London when I'm in Marburg?"). The example stays in the initial SSR HTML (resolved is
 * false on first paint), so search engines and no-JS users still get a real hour-by-hour table.
 */
export function ExampleUntilLocated({ children }: { children: ReactNode }) {
  const { resolved } = useLocation();
  if (resolved) return null;
  return <>{children}</>;
}
