import { NextResponse } from "next/server";
import { isLocale, LOCALE_META, LOCALES } from "@/i18n/config";
import { getDict } from "@/i18n/dictionaries";
import { SECTIONS } from "@/components/shell/nav";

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
  // App-launcher shortcuts (long-press the installed icon / Play "app actions") deep-
  // link straight into the most-used sections, localized. Real installability win for
  // the PWA + a future TWA/Play shell — reuses the existing icon, no new assets.
  const shortcutIcons = [{ src: "/icon-192.png", sizes: "192x192", type: "image/png" }];
  const manifest = {
    // Stable identity so browsers/stores treat every locale as the SAME installed app.
    id: "/?app=wettergetter",
    name: `${dict.brand}.de`,
    short_name: dict.brand,
    description: dict.seo.homeDesc,
    lang: LOCALE_META[l].htmlLang,
    dir: "ltr",
    start_url: `/${l}?utm_source=pwa`,
    scope: "/",
    display: "standalone",
    display_override: ["standalone", "minimal-ui"],
    orientation: "portrait-primary",
    categories: ["weather", "news", "utilities"],
    background_color: "#020817",
    theme_color: "#020817",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any maskable" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any maskable" },
    ],
    shortcuts: [
      { name: dict.nav.radar, url: `/${l}/${SECTIONS.radar}`, icons: shortcutIcons },
      { name: dict.nav.forecast14, url: `/${l}/${SECTIONS.forecast14}`, icons: shortcutIcons },
      { name: dict.nav.pollen, url: `/${l}/${SECTIONS.pollen}`, icons: shortcutIcons },
      { name: dict.nav.severe, url: `/${l}/${SECTIONS.severe}`, icons: shortcutIcons },
    ],
  };
  return NextResponse.json(manifest, {
    headers: { "Content-Type": "application/manifest+json; charset=utf-8" },
  });
}
