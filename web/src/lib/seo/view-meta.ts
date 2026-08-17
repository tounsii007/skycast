// Shared metadata builder for the app-view layouts (/map, /pro, /outlook, …). Emits a
// self-canonical plus MATCHING OpenGraph + Twitter cards from one {title, description,
// path} triple, so the X/Twitter preview never diverges from the OG preview (and the
// brand/casing can't drift). The root layout's title template appends " — Weathervio" to
// the <title>; OG/Twitter titles stay clean (siteName carries the brand).
import type { Metadata } from "next";
import { SITE_URL, SITE_NAME } from "@/lib/site";
import { selfHreflang } from "@/lib/seo/i18n-seo";
import type { OgKind } from "@/lib/seo/og-kind";

export function viewMetadata(opts: {
  title: string;
  description: string;
  path: string;
  // Optional branded social card. When given, a 1200×630 /og/view image is attached to
  // both the OpenGraph and Twitter cards so shares/crawls preview a real image instead of
  // a bare text card. eyebrow = small kicker, subtitle = feature line under the headline.
  og?: { eyebrow: string; title: string; subtitle: string; kind?: OgKind };
}): Metadata {
  const url = `${SITE_URL}${opts.path}`;
  const images = opts.og
    ? [
        {
          url: `${SITE_URL}/og/view?eyebrow=${encodeURIComponent(opts.og.eyebrow)}&title=${encodeURIComponent(
            opts.og.title,
          )}&subtitle=${encodeURIComponent(opts.og.subtitle)}&k=${opts.og.kind ?? "brand"}`,
          width: 1200,
          height: 630,
          alt: opts.title,
        },
      ]
    : undefined;
  return {
    title: opts.title,
    description: opts.description,
    // App-views are client-localized and consolidated via a self-canonical to the
    // un-prefixed /<view> URL (English SSR is the indexable surface). Even so, an
    // explicit x-default + en hreflang cluster is emitted so crawlers see a declared
    // language mapping instead of none — matching /cities, /countries and /about.
    alternates: { canonical: url, languages: selfHreflang(url, SITE_URL) },
    openGraph: { title: opts.title, description: opts.description, url, siteName: SITE_NAME, type: "website", images },
    twitter: { card: "summary_large_image", title: opts.title, description: opts.description, images },
  };
}
