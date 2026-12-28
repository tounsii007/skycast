import Link from "next/link";
import { Plus, ChevronRight } from "lucide-react";
import { isLocale, type Locale } from "@/i18n/config";
import { getDict } from "@/i18n/dictionaries";
import { notFound } from "next/navigation";
import { loadDashboard, loadWorldGrid } from "@/lib/bundle";
import { DEFAULT_CITY, worldGrid } from "@/lib/cities";
import { cityPath } from "@/lib/seo";
import { controlledWeather, readControlledWeather } from "@/lib/controlled-weather";
import { resolveCoordPlace, reverseGeocodeAddress } from "@/lib/db";
import { regionName } from "@/lib/utils";
import { bestImage } from "@/lib/seo-city";
import { SECTIONS } from "@/components/shell/nav";
import { HeroCard } from "@/components/weather/HeroCard";
import { LocationWelcome } from "@/components/weather/LocationWelcome";
import { NowcastCard } from "@/components/weather/NowcastCard";
import { CityCard } from "@/components/weather/CityCard";
import { HourlyStrip } from "@/components/weather/HourlyStrip";
import { DailyList } from "@/components/weather/DailyList";
import { Card, CardTitle } from "@/components/ui/Card";
import { SunPathCard, SevereCard, AqiCard, RadarCard, MoonCard, PrecipCard, UvCard, PollenCard, WaterTempCard, WindCard } from "@/components/dashboard/cards";
import { SetActiveLocation } from "@/components/providers/SetActiveLocation";
import { GeolocateOnLoad } from "@/components/providers/GeolocateOnLoad";
import { AdBanner, AdSidebar, AdMobileBanner } from "@/components/ads";
import { Suspense } from "react";
import { ControlledWeatherCard } from "@/components/weather/ControlledWeatherCard";

export const revalidate = 1800; // Wetterdaten max. 30 Min alt (siehe api.ts fetch-TTL)

export default async function DashboardPage({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<Record<string, string>> }) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw as Locale;
  const dict = getDict(locale);
  // The overview follows a detected/selected location when passed (?lat&lon&name&cc);
  // otherwise the default home city.
  const sp = await searchParams;
  const lat = Number(sp.lat), lon = Number(sp.lon);
  const hasCoords = Boolean(sp.lat && sp.lon && !Number.isNaN(lat) && !Number.isNaN(lon));
  // The URL's name/cc are UNTRUSTED — validate against the real place store, so a made-up
  // place ("?name=Ridha007") or coords with no real place 404s instead of rendering as a city.
  // The display then uses DB truth (name, country, slug, parent), never the client text.
  const place = hasCoords ? await resolveCoordPlace(lat, lon, sp.name) : null;
  if (hasCoords && !place) notFound();

  if (controlledWeather) {
    const forecast = place && await readControlledWeather({ lat, lon, countryCode: place.countryCode });
    return <div className="mx-auto max-w-[1400px] space-y-4">
      <Suspense fallback={null}><GeolocateOnLoad locale={locale} /></Suspense>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1fr_340px]">
        <div className="min-w-0 space-y-4">
          {place ? <>
            <SetActiveLocation name={place.name} lat={lat} lon={lon} cc={place.countryCode} />
            <h1 className="text-2xl font-bold tracking-tight">{place.name}</h1>
            <ControlledWeatherCard result={forecast} locale={locale} heading={dict.cards.hourly} />
          </> : <LocationWelcome locale={locale} />}
          <section>
            <h2 className="mb-2.5 text-base font-semibold text-ink">{dict.common.worldwide}</h2>
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {worldGrid(8).map(city => <li key={city.slug}>
                <Link href={cityPath(locale, city.countrySlug, city.slug)} className="text-cyan hover:underline">{city.name}</Link>
              </li>)}
            </ul>
          </section>
          {place && <AdMobileBanner context={{ pageType: "overview", position: "after-grid" }} />}
          {place && <AdBanner className="hidden md:block" context={{ pageType: "overview", position: "after-hourly" }} />}
        </div>
        {place && <aside><AdSidebar context={{ pageType: "overview", position: "rail" }} /></aside>}
      </div>
      {place && <AdBanner className="hidden md:block" context={{ pageType: "overview", position: "before-footer" }} />}
    </div>;
  }

  // No location known → NEUTRAL welcome, never a Berlin default. The client GeolocateOnLoad
  // detects the position and redirects to /{locale}?lat=… to render the real local weather;
  // the world grid needs no location, so it renders immediately.
  if (!place) {
    const grid = await loadWorldGrid();
    return (
      <div className="mx-auto flex max-w-[1400px] flex-col gap-5">
        <Suspense fallback={null}><GeolocateOnLoad locale={locale} /></Suspense>
        <LocationWelcome locale={locale} />
        <section>
          <h2 className="mb-2.5 text-base font-semibold text-ink">{dict.common.worldwide}</h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {grid.map(({ city: c, forecast: f }) => (
              <div key={c.slug} className="h-[228px]"><CityCard city={c} forecast={f} dict={dict} locale={locale} /></div>
            ))}
          </div>
        </section>
      </div>
    );
  }

  const override = place
    // Keep the EXACT request coords (weather/map follow the real GPS point, not the district
    // centroid); the validated DB place supplies name/slug/parent/country. The street address
    // is RE-RESOLVED from the coordinates server-side (revgeo_cache → Nominatim), NEVER taken
    // from the URL — otherwise `?addr=<beliebiger Text>` würde als Adresse angezeigt (Spoofing).
    ? { ...DEFAULT_CITY, name: place.name, lat, lon,
        countryCode: place.countryCode, country: regionName(place.countryCode, locale),
        countrySlug: place.countrySlug ?? "", slug: place.slug, parent: place.parent ?? null,
        address: await reverseGeocodeAddress(lat, lon) }
    : undefined;
  const { city, forecast, air, alerts, grid } = await loadDashboard(override, locale);
  // A detected/searched city gets its OWN photo (Wikidata P18 — e.g. Marburger Schloss),
  // not the Berlin default. Flagship cities keep their curated image.
  const heroCity = override
    ? { ...city, image: await bestImage(city.slug, city.name, city.countryCode, override.parent ?? undefined, city.lat, city.lon) }
    : city;

  return (
    <div className="mx-auto max-w-[1400px]">
      {/* Reflect the shown city as the active location — but only for a real detected/
          searched city, never the Berlin default (which would clobber the user's place). */}
      {override && <SetActiveLocation name={city.name} lat={city.lat} lon={city.lon} cc={city.countryCode} />}
      {/* Overview always shows the user's location (restore persisted, else detect). */}
      <Suspense fallback={null}><GeolocateOnLoad locale={locale} /></Suspense>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1fr_340px]">
        {/* Main column */}
        <div className="flex min-w-0 flex-col gap-4">
          <HeroCard city={heroCity} forecast={forecast} dict={dict} locale={locale} badge={dict.common.myLocation} />
          <NowcastCard minutely={forecast.minutely} dict={dict} />

          {/* Weather worldwide */}
          <section>
            <div className="mb-2.5 flex items-center justify-between">
              <h2 className="text-base font-semibold text-ink">{dict.common.worldwide}</h2>
              <Link href={`/${locale}/${SECTIONS.locations}`} className="flex items-center gap-1 text-sm text-cyan hover:underline">
                {dict.common.edit} <ChevronRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {grid.map(({ city: c, forecast: f }) => (
                <div key={c.slug} className="h-[228px]">
                  <CityCard city={c} forecast={f} dict={dict} locale={locale} />
                </div>
              ))}
            </div>
            <Link
              href={`/${locale}/${SECTIONS.locations}`}
              className="glass glass-hover mt-3 flex items-center justify-center gap-2 rounded-2xl py-3 text-sm font-medium text-ink-muted hover:text-ink"
            >
              <Plus className="h-4 w-4" /> {dict.common.addCity}
            </Link>
          </section>

          {/* Ad — mobile only, inline after a few content blocks (never at the top, never sticky). */}
          <AdMobileBanner context={{ pageType: "overview", position: "after-grid" }} />

          {/* Hourly */}
          <Card className="card-pad">
            <CardTitle className="mb-3">
              {dict.cards.hourly} <span className="font-normal text-ink-muted">· {city.name}</span>
            </CardTitle>
            <HourlyStrip hours={forecast.hourly} dict={dict} locale={locale} count={12} timezone={forecast.timezone} />
          </Card>

          {/* Ad — between sections, desktop/tablet only (mobile is covered by AdMobileBanner). */}
          <AdBanner className="hidden md:block" context={{ pageType: "overview", position: "after-hourly" }} />

          {/* 14-day compact */}
          <Card className="card-pad">
            <CardTitle className="mb-1" right={
              <Link href={`/${locale}/${SECTIONS.forecast14}`} className="flex items-center gap-1 text-sm text-cyan hover:underline">
                {dict.common.showMore} <ChevronRight className="h-4 w-4" />
              </Link>
            }>
              {dict.cards.forecast14Title}
            </CardTitle>
            <DailyList days={forecast.daily.slice(0, 7)} dict={dict} locale={locale} />
          </Card>

          {/* Bottom metric row — matches the UX design (6 cards) */}
        </div>

        {/* Right rail */}
        <aside className="flex flex-col gap-4">
          <SunPathCard forecast={forecast} dict={dict} />
          <SevereCard alerts={alerts} dict={dict} locale={locale} city={city} />
          <AqiCard air={air} cityName={`${city.name}, ${city.countryCode}`} dict={dict} locale={locale} city={city} />
          <RadarCard dict={dict} locale={locale} city={city} />
          {/* Ad — desktop sidebar rail only (hidden below lg by the component itself). */}
          <AdSidebar context={{ pageType: "overview", position: "rail" }} />
        </aside>
      </div>

      {/* Bottom metric row — full width (6 cards, matches the UX design) */}
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <PollenCard air={air} dict={dict} locale={locale} city={city} />
        <MoonCard dict={dict} locale={locale} />
        <WaterTempCard forecast={forecast} city={city} dict={dict} locale={locale} />
        <UvCard forecast={forecast} dict={dict} locale={locale} />
        <PrecipCard forecast={forecast} dict={dict} locale={locale} />
        <WindCard forecast={forecast} dict={dict} locale={locale} />
      </div>

      {/* Ad — final banner before the footer (desktop/tablet). */}
      <AdBanner className="hidden md:block" context={{ pageType: "overview", position: "before-footer" }} />
    </div>
  );
}
