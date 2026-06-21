import { redirect } from "next/navigation";

/**
 * The standalone city map was merged into the unified weather map at /map (city
 * weather pills are now a toggle there, alongside the radar/temp/wind overlays
 * and the basemap-style palette). This route stays as a permanent-feeling 307
 * redirect so old links and bookmarks keep working.
 */
export default function CitiesPage() {
  redirect("/map");
}
