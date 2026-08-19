import { isSeoLang, type PageLang } from "@/lib/seo/i18n-seo";
import { renderWeatherOg } from "@/lib/seo/og-weather";
import { ogEyebrow } from "@/lib/seo/og-url";
import { isOgKind, ogKindLabel, ogKindChips, type OgKind } from "@/lib/seo/og-kind";

// DYNAMIC per-city social card (Open Graph + Twitter) for the weather pages.
// Referenced explicitly from generateMetadata via ogCityImage() rather than the
// file convention, because this framework forbids an opengraph-image segment
// AFTER a catch-all ([...slug]) — the catch-all must be the last segment. A plain
// route handler at /og/city sidesteps that and stays crawlable (robots only
// disallows /api/). All labels come from the natively-reviewed dictionaries for `lang`,
// so a localized share never leaks English copy.
//   /og/city?c=<City>&co=<Country>&cc=<iso2>&k=<kind>&lang=<lang>
export function GET(req: Request): Response {
  const { searchParams } = new URL(req.url);
  const cityName = searchParams.get("c") || "Weathervio";
  const country = searchParams.get("co") || "";
  const countryCode = searchParams.get("cc") || "";
  const raw = searchParams.get("lang") || "en";
  const lang: PageLang = raw === "en" || isSeoLang(raw) ? (raw as PageLang) : "en";
  // `k` picks the page type's identity (accent, pictogram, kicker, chips). An unknown value
  // degrades to the generic city-weather card rather than failing the render.
  const kindRaw = searchParams.get("k") || "";
  const kind: OgKind = isOgKind(kindRaw) ? kindRaw : "weather";
  // Time-variant cards lead with the window (e.g. "Tomorrow") as the eyebrow so a
  // shared /tomorrow link previews distinctly; non-variant pages pass a free-text
  // eyebrow via `e` (airport → "Aviation", faq → "FAQ"); everything else falls back to
  // the KIND's own localized label ("Rain nowcast" / "Regen-Nowcast" / …).
  const eyebrow = ogEyebrow(searchParams.get("v") || "", searchParams.get("e") || "", lang, ogKindLabel(kind, lang));
  return renderWeatherOg({ cityName, country, countryCode, eyebrow, kind, chips: ogKindChips(kind, lang) });
}
