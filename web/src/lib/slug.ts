/**
 * URL-safe slug: diacritics folded, lowercased, non-alphanumerics → single dash.
 * Kept here (pure, dependency-free) so CLIENT code can build SEO paths (e.g. the
 * "air quality / pollen / best weather for my location" menu redirects) without
 * importing lib/seo/locations, which pulls the server-only 50 MB world-places
 * dataset into the bundle. lib/seo/locations re-exports this so there is one
 * canonical implementation shared by client and server.
 */
export function slugify(s: string): string {
  return s
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[’'.]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
