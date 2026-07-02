import { NextResponse } from "next/server";
import { isLocale, LOCALE_META, LOCALES } from "@/i18n/config";
import { getDict } from "@/i18n/dictionaries";

// Locale-aware web app manifest: start_url follows the user's language instead of
// being hardcoded to /de (a French install should open on /fr).
export const revalidate = 86400;

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export async function GET(_req: Request, ctx: { params: Promise<{ locale: string }> }) {
  const { locale } = await ctx.params;
  const l = isLocale(locale) ? locale : "de";
  const dict = getDict(l);
  const manifest = {
    name: `${dict.brand}.de`,
    short_name: dict.brand,
    description: dict.seo.homeDesc,
    lang: LOCALE_META[l].htmlLang,
    start_url: `/${l}`,
    scope: "/",
    display: "standalone",
    background_color: "#020817",
    theme_color: "#020817",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any maskable" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any maskable" },
    ],
  };
  return NextResponse.json(manifest, {
    headers: { "Content-Type": "application/manifest+json; charset=utf-8" },
  });
}
