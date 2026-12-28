/**
 * GET /embed/weather?place=germany/berlin&lang=de&unit=c&theme=light&days=3
 *
 * The iframe document of the embeddable weather widget (builder: /weather-widget). Rendering and
 * the reasons for a route handler instead of a page are in lib/embed/weather-widget.ts.
 *
 * Framing: next.config.ts exempts /embed/* from X-Frame-Options DENY and frame-ancestors 'none',
 * and deploy/nginx.conf does the same for the edge header. Everything else stays DENY.
 *
 * Indexing: the document is noindex (X-Robots-Tag and meta) — it is a fragment of the city page,
 * and thousands of query-string variants must never compete with it. The link inside is followed.
 */
import { resolveCityLoose } from "@/lib/db/seo";
import { resolveCityServer } from "@/lib/seo/resolve-city-server";
import { getForecastDirect } from "@/lib/forecast-server";
import { cityPath } from "@/lib/seo/place-format";
import { withLangPrefix } from "@/lib/seo/view-path";
import { primaryCityRobots } from "@/lib/seo/robots";
import { BCP47, isRtlLang } from "@/lib/seo/i18n-seo";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { localizedCondition, weatherKind } from "@/lib/weather-codes";
import { SITE_URL } from "@/lib/site";
import { parseWidgetParams, renderWidgetError, renderWidgetHtml } from "@/lib/embed/weather-widget";

const HEADERS = {
  "Content-Type": "text/html; charset=utf-8",
  "X-Robots-Tag": "noindex, follow",
  // Host pages can be busy; the forecast itself refreshes every 30 minutes.
  "Cache-Control": "public, max-age=900, s-maxage=1800, stale-while-revalidate=3600",
};

export async function GET(req: Request): Promise<Response> {
  const { place, lang, unit, theme, days } = parseWidgetParams(new URL(req.url).searchParams);
  const fail = () => new Response(renderWidgetError(theme), { status: 404, headers: { ...HEADERS, "Cache-Control": "public, max-age=300" } });
  if (!place) return fail();

  const segs = place.split("/");
  // Same fallback as the city page: the place store first, then the server geocoder, so a
  // backend hiccup does not blank every embed at once.
  const city = (await resolveCityLoose(segs).catch(() => null))?.city ?? (await resolveCityServer(segs).catch(() => null));
  if (!city) return fail();
  const r = { city };
  const fc = await getForecastDirect(r.city.lat, r.city.lon, 1800, r.city.timezone).catch(() => null);
  if (!fc?.current || !Number.isFinite(fc.current.temperature)) {
    return new Response(renderWidgetError(theme), {
      status: 503,
      headers: { ...HEADERS, "Cache-Control": "no-store", "Retry-After": "60" },
    });
  }

  // Link the language version only where that page is indexable — a backlink into a noindex page
  // is wasted. The primary /weather page uses the same floor in every language.
  const base = cityPath(r.city);
  const indexable = (primaryCityRobots(r.city, true) as { index?: boolean } | undefined)?.index !== false;
  const href = `${SITE_URL}${indexable ? withLangPrefix(base, lang) : base}`;

  const list = (fc.daily ?? []).slice(0, days);
  const html = renderWidgetHtml({
    locale: BCP47[lang] ?? "en",
    rtl: isRtlLang(lang),
    city: localizedCity(r.city.name, lang, r.city.countryCode) || r.city.name,
    country: localizedCountry(r.city.countryCode, lang, ""),
    href,
    temperature: fc.current.temperature,
    kind: weatherKind(fc.current.weatherCode),
    condition: localizedCondition(fc.current.weatherCode, lang),
    days: list.map((d) => ({ date: d.date, weatherCode: d.weatherCode, tempMax: d.tempMax, tempMin: d.tempMin })),
    dayKinds: list.map((d) => weatherKind(d.weatherCode)),
    unit,
    theme,
  });
  return new Response(html, { status: 200, headers: HEADERS });
}
