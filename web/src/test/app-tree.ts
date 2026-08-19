// Where the App Router's two ROUTE GROUPS live on disk.
//
// The tree is split in two so each half can own a root layout and therefore server-render its
// own `<html lang>` (see components/shell/RootDocument for why that matters):
//   app/(en)/…           the un-prefixed English tree — the x-default SEO surface
//   app/(intl)/[lang]/…  the localized twin of every route above
//
// Route groups are invisible in URLs: /weather/germany/marburg and /de/weather/germany/marburg
// are unchanged, only the FILE paths moved. The guards that read route files by path go through
// these constants, so the next regrouping is one edit here instead of a scavenger hunt through
// the suite. Kept as forward-slash strings (not path.join) so they read the same as the URLs
// they mirror; callers pass them through join()/resolve(), which normalise on Windows.

/** src/app — holds only the route groups plus the layout-free routes (api, og, sitemaps, …). */
export const APP_DIR = "src/app";

/** src/app/(en) — every un-prefixed route (the English x-default tree). */
export const EN_DIR = "src/app/(en)";

/** src/app/(intl)/[lang] — the localized twin of every route in EN_DIR. */
export const INTL_DIR = "src/app/(intl)/[lang]";
