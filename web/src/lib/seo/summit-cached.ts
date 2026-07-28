import "server-only";
import { cache } from "react";
import { getSummitDirect, type SummitData } from "@/lib/summit-server";
import type { Mountain } from "@/lib/mountains-data";

// React per-request memo shared by generateMetadata (the index gate) and render, so a
// mountain page fetches its summit data once. Returns null on upstream failure (429 etc.),
// which the page turns into a graceful "unavailable" cell.
export const getSummitCached = cache(async (mt: Pick<Mountain, "lat" | "lon" | "summitM" | "tier">): Promise<SummitData | null> => {
  try {
    return await getSummitDirect(mt);
  } catch {
    return null;
  }
});
