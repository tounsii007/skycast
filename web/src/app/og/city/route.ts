import { seoDict, isSeoLang, type PageLang } from "@/lib/seo/i18n-seo";
import { renderWeatherOg } from "@/lib/seo/og-weather";

// DYNAMIC per-city social card (Open Graph + Twitter) for the weather pages.
// Referenced explicitly from generateMetadata via ogCityImage() rather than the
// file convention, because this framework forbids an opengraph-image segment
// AFTER a catch-all ([...slug]) — the catch-all must be the last segment. A plain
// route handler at /og/city sidesteps that and stays crawlable (robots only
// disallows /api/). All labels come from the natively-reviewed SeoDict of `lang`,
// so a localized share never leaks English copy.
//   /og/city?c=<City>&co=<Country>&lang=<lang>
export function GET(req: Request): Response {
  const { searchParams } = new URL(req.url);
  const cityName = searchParams.get("c") || "Weathervio";
  const country = searchParams.get("co") || "";
  const raw = searchParams.get("lang") || "en";
  const lang: PageLang = raw === "en" || isSeoLang(raw) ? (raw as PageLang) : "en";
  const t = seoDict(lang);
  const subtitle = `${t.forecast16} · ${t.hourlyForecast} · ${t.airQuality}`;
  return renderWeatherOg({ cityName, country, eyebrow: t.currentConditions, subtitle });
}
