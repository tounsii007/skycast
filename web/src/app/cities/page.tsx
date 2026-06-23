import { permanentRedirect } from "next/navigation";

/**
 * The standalone city map was merged into the unified weather map at /map. This route
 * is a PERMANENT 308 redirect so old links/bookmarks keep working AND search engines
 * pass link equity to /map and drop /cities from the index (it is no longer listed in
 * the sitemap either).
 */
export default function CitiesPage() {
  permanentRedirect("/map");
}
