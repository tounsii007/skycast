"use client";

import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/Skeleton";

/** Loading placeholder matching WeatherMap's outer frame (h-[80vh] glass-strong),
 *  so the dynamic-import swap is seamless — no layout shift, no flash. */
function MapSkeleton() {
  return <Skeleton className="h-[80vh] min-h-[600px] rounded-3xl glass-strong" />;
}

/** Client-only dynamic import of the unified MapLibre weather map. `ssr: false`
 *  keeps the WebGL/window-touching maplibre-gl bundle out of the server render
 *  AND out of the shared chunk — it loads only when the /map route mounts.
 *  `ssr: false` is illegal in a Server Component, so this thin Client wrapper is
 *  what the (server) page renders. */
export const WeatherMapLoader = dynamic(
  () => import("./WeatherMap").then((m) => m.WeatherMap),
  { ssr: false, loading: () => <MapSkeleton /> },
);
