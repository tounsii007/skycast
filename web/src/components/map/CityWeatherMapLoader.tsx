"use client";

import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/Skeleton";

/** Loading placeholder matching CityWeatherMap's outer frame (h-[80vh]
 *  glass-strong), so the dynamic-import swap is seamless — no layout shift. */
function MapSkeleton() {
  return <Skeleton className="h-[80vh] min-h-[600px] rounded-3xl glass-strong" />;
}

/** Client-only dynamic import of the MapLibre city view. `ssr: false` keeps the
 *  WebGL/window-touching maplibre-gl bundle off the server render and out of the
 *  shared chunk — it loads only when the /cities route mounts. `ssr: false` is
 *  illegal in a Server Component, so this thin Client wrapper is what the
 *  (server) page renders. */
export const CityWeatherMapLoader = dynamic(
  () => import("./CityWeatherMap").then((m) => m.CityWeatherMap),
  { ssr: false, loading: () => <MapSkeleton /> },
);
