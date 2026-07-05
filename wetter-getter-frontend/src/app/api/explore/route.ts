import { NextResponse } from "next/server";
import { getExplore } from "@/lib/api";
import { EXPLORE_CATEGORIES, type ExploreCategory } from "@/lib/explore";

// Travel-destination ranking by today's live weather. Fed by the Spring backend
// /explore (identical scoring) with a local Open-Meteo fallback — see lib/explore.
export const revalidate = 1800;

export async function GET(req: Request) {
  const raw = (new URL(req.url).searchParams.get("category") ?? "cities").toLowerCase();
  const category: ExploreCategory = (EXPLORE_CATEGORIES as string[]).includes(raw)
    ? (raw as ExploreCategory)
    : "cities";
  const destinations = await getExplore(category);
  return NextResponse.json(
    { category, destinations },
    { headers: { "Cache-Control": "public, max-age=900, s-maxage=1800, stale-while-revalidate=3600" } },
  );
}
