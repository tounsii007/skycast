import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { isLocale, type Locale } from "@/i18n/config";
import { getDict } from "@/i18n/dictionaries";
import { resolveCity } from "@/lib/seo-city";
import { getForecast, getModelCompare, getEnsemble } from "@/lib/api";
import { forecastNarrative } from "@/lib/city-content";
import { SITE, altLanguages, cityPath, countryPath, countryDisplayName, breadcrumbLd } from "@/lib/seo";
import { ControlledWeatherCard } from "@/components/weather/ControlledWeatherCard";
import { controlledWeather, readControlledWeather } from "@/lib/controlled-weather";
import { JsonLd } from "@/components/seo/JsonLd";
import { Card, CardTitle } from "@/components/ui/Card";
import { DailyList } from "@/components/weather/DailyList";
import { TempRangeChart } from "@/components/ui/TempRangeChart";
import { ModelCompareCard } from "@/components/weather/ModelCompareCard";
import { EnsembleBand } from "@/components/ui/EnsembleBand";

// Per-place trend page (/14-tage-wetter/{country}/{city}) — the "wettertrend/{ort}"
// pattern the market leaders use: one indexable URL per place for the strongest
// long-tail intent ("wetter {ort} 16 tage").
export const revalidate = 0;
export const dynamicParams = true;

const SLUG = "14-tage-wetter";

type P = Promise<{ locale: string; country: string; city: string }>;
type SP = Promise<Record<string, string | string[] | undefined>>;

function texts(name: string, locale: Locale) {
  if (controlledWeather) {
    const heading = locale === "de" ? `Wettertrend für ${name}` : locale === "fr"
      ? `Tendance météo à ${name}` : `Weather outlook for ${name}`;
    return { h1: heading, title: `${heading} | WetterGetter.de`, description: heading,
      back: locale === "de" ? `Wetter in ${name}` : `Weather in ${name}` };
  }
  if (locale === "de") return {
    h1: `16-Tage-Wettertrend für ${name}`,
    title: `Wetter ${name} – 16-Tage-Trend & Wettervorhersage | WetterGetter.de`,
    description: `16-Tage-Wettertrend für ${name}: Temperaturen, Regenrisiko, Modellvergleich (ICON/GFS/ECMWF) und Ensemble-Unsicherheit. Mehrmals täglich aktualisiert.`,
    back: `Aktuelles Wetter in ${name}`,
  };
  if (locale === "fr") return {
    h1: `Tendance météo 16 jours pour ${name}`,
    title: `Météo ${name} – tendance 16 jours | WetterGetter.de`,
    description: `Tendance météo 16 jours pour ${name} : températures, risque de pluie, comparaison des modèles (ICON/GFS/ECMWF) et incertitude d'ensemble. Mise à jour plusieurs fois par jour.`,
    back: `Météo actuelle à ${name}`,
  };
  // English is the x-default surface — every non-de/-fr locale falls back to it rather
  // than to German, so a localized page never carries the wrong European language.
  return {
    h1: `16-day weather trend for ${name}`,
    title: `Weather ${name} – 16-day trend & forecast | WetterGetter.de`,
    description: `16-day weather trend for ${name}: temperatures, rain risk, model comparison (ICON/GFS/ECMWF) and ensemble uncertainty. Updated several times a day.`,
    back: `Current weather in ${name}`,
  };
}

export async function generateMetadata({ params, searchParams }: { params: P; searchParams: SP }): Promise<Metadata> {
  const { locale, country, city } = await params;
  if (!isLocale(locale)) return {};
  const ref = await resolveCity(country, city, await searchParams);
  if (!ref) return { title: "Not found" };
  const t = texts(ref.name, locale);
  const canonical = `${SITE}/${locale}/${SLUG}/${ref.countrySlug}/${ref.slug}`;
  return {
    title: { absolute: t.title },
    description: t.description,
    // Same quality gate as /wetter: thin sub-threshold places stay noindex here too.
    robots: ref.indexable ? undefined : { index: false, follow: true },
    alternates: {
      canonical,
      languages: altLanguages((l) => `/${l}/${SLUG}/${ref.countrySlug}/${ref.slug}`),
    },
    openGraph: {
      type: "website", title: t.title, description: t.description, url: canonical,
      images: [{ url: `${SITE}/og?city=${encodeURIComponent(ref.name)}`, width: 1200, height: 630 }],
    },
    twitter: { card: "summary_large_image", title: t.title, description: t.description },
  };
}

export default async function Page({ params, searchParams }: { params: P; searchParams: SP }) {
  const { locale, country, city } = await params;
  if (!isLocale(locale)) notFound();
  const ref = await resolveCity(country, city, await searchParams);
  if (!ref) notFound();
  const dict = getDict(locale);
  if (controlledWeather) {
    const text = texts(ref.name, locale);
    return <div className="mx-auto max-w-5xl space-y-4">
      <Link href={cityPath(locale, ref.countrySlug, ref.slug)} className="text-cyan hover:underline">{text.back}</Link>
      <h1 className="text-2xl font-bold tracking-tight">{text.h1}</h1>
      <ControlledWeatherCard result={await readControlledWeather(ref, { days: 14, current: false })} locale={locale}
        heading={dict.cards.tempRange} showCurrent={false} requestedDays={14} />
    </div>;
  }
  const [f, models, ensemble] = await Promise.all([
    getForecast(ref.lat, ref.lon),
    getModelCompare(ref.lat, ref.lon),
    getEnsemble(ref.lat, ref.lon),
  ]);
  const t = texts(ref.name, locale);
  const narrative = forecastNarrative(ref.name, f, locale);
  const countryLabel = countryDisplayName(ref.countryCode, locale) ?? ref.country;

  return (
    <div className="mx-auto max-w-5xl">
      <nav className="mb-2 flex items-center gap-1.5 text-xs text-ink-muted">
        <Link href={`/${locale}`} className="hover:text-ink">{dict.nav.overview}</Link>
        <ChevronRight className="h-3 w-3" />
        <Link href={countryPath(locale, ref.countrySlug)} className="hover:text-ink">{countryLabel}</Link>
        <ChevronRight className="h-3 w-3" />
        <Link href={cityPath(locale, ref.countrySlug, ref.slug)} className="hover:text-ink">{ref.name}</Link>
        <ChevronRight className="h-3 w-3" />
        <span className="text-ink">{dict.nav.forecast14}</span>
      </nav>
      <h1 className="mb-4 text-2xl font-bold tracking-tight text-ink sm:text-3xl">{t.h1}</h1>

      <div className="grid grid-cols-1 gap-4">
        <Card className="card-pad" hover={false}>
          <CardTitle className="mb-2">{dict.cards.tempRange}</CardTitle>
          <TempRangeChart days={f.daily} locale={locale} />
        </Card>

        {narrative && (
          <Card className="card-pad" hover={false}>
            <h2 className="mb-2 text-base font-semibold text-ink">{narrative.heading}</h2>
            {narrative.paragraphs.map((p) => (
              <p key={p.slice(0, 24)} className="mt-2 text-sm leading-relaxed text-ink-muted">{p}</p>
            ))}
          </Card>
        )}

        <Card className="card-pad" hover={false}>
          <CardTitle className="mb-1">{dict.cards.forecast14Title}</CardTitle>
          <DailyList days={f.daily} dict={dict} locale={locale} detailed />
        </Card>

        {ensemble && (
          <Card className="card-pad" hover={false}>
            <h2 className="text-base font-semibold text-ink">
              {dict.forecastPage.ensembleTitle}
            </h2>
            <div className="mt-2">
              <EnsembleBand days={ensemble} locale={locale} />
            </div>
          </Card>
        )}
        {models && <ModelCompareCard days={models} locale={locale} />}

        <Link
          href={cityPath(locale, ref.countrySlug, ref.slug)}
          className="text-sm font-medium text-cyan hover:underline"
        >
          → {t.back}
        </Link>
      </div>

      <JsonLd
        data={breadcrumbLd([
          { name: dict.nav.overview, url: `${SITE}/${locale}` },
          { name: countryLabel, url: `${SITE}${countryPath(locale, ref.countrySlug)}` },
          { name: ref.name, url: `${SITE}${cityPath(locale, ref.countrySlug, ref.slug)}` },
          { name: dict.nav.forecast14, url: `${SITE}/${locale}/${SLUG}/${ref.countrySlug}/${ref.slug}` },
        ])}
      />
    </div>
  );
}
