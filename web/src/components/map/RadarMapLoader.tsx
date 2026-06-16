"use client";

import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/Skeleton";

/** Loading placeholder matching RadarMap's outer frame (h-[78vh] glass-strong),
 *  so the dynamic-import swap is seamless — no layout shift, no flash. */
function MapSkeleton() {
  return <Skeleton className="h-[78vh] min-h-[560px] rounded-3xl glass-strong" />;
}

/** Client-only dynamic import of the MapLibre radar view. `ssr: false` keeps the
 *  WebGL/window-touching bundle (maplibre-gl) out of the server render AND out of
 *  the shared/dashboard chunk — it loads only when the /map route mounts.
 *  `ssr: false` is illegal in a Server Component, so this thin Client wrapper is
 *  what the (server) page renders. */
export const RadarMapLoader = dynamic(
  () => import("./RadarMap").then((m) => m.RadarMap),
  { ssr: false, loading: () => <MapSkeleton /> },
);
