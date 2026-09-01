/**
 * The identity of the SITE-LEVEL social card, in one place.
 *
 * Three files need to agree about it and used to have no way to: app/opengraph-image.tsx renders
 * it and exports `alt`/`size` for Next's file convention, app/twitter-image.tsx re-exports that,
 * and lib/seo/root-metadata names the URL in <head>. The metadata module cannot import from the
 * image route (that would pull `next/og` and the whole satori render into every page's metadata),
 * so the shared facts live here and both sides import them.
 *
 * `url` is a PATH on purpose: ROOT_METADATA sets metadataBase, so Next resolves it to an absolute
 * URL — and a hard-coded origin here would be a second place to get the domain wrong.
 */
export const OG_CARD = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: "Weathervio — Weather Intelligence",
} as const;

/** What Next's file convention reads off app/opengraph-image.tsx. */
export const OG_CARD_SIZE = { width: OG_CARD.width, height: OG_CARD.height };
