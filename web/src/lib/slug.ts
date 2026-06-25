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

/** English country slug from an ISO-2 code — MUST match the server's
 *  countrySlug() (slugify of the Intl 'en' region name), so client-built routes
 *  (compare tokens, location redirects) resolve to the same SEO paths. */
export function countrySlugFromCode(cc: string): string {
  try {
    const en = new Intl.DisplayNames(["en"], { type: "region" }).of((cc || "").toUpperCase());
    return en ? slugify(en) : "";
  } catch {
    return "";
  }
}
