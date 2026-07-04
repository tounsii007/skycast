import Link from "next/link";
import { ChevronRight, MapPin } from "lucide-react";
import type { Locale } from "@/i18n/config";
import { getDict } from "@/i18n/dictionaries";
import { cityPath, SITE, countryPath, breadcrumbLd } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { Card } from "@/components/ui/Card";
import { countryHubTexts, type CountryHubData } from "@/lib/country-shared";
import { AdBanner, AdMobileBanner } from "@/components/ads";

// Country hub: /{locale}/{wetter|weather|meteo}/{country}. The internal-linking
// backbone for the long tail — every place page is ≤2 clicks from here.
export function CountryHub({ data, locale }: { data: CountryHubData; locale: Locale }) {
  const dict = getDict(locale);
  const t = countryHubTexts(data.label, data.total, locale);
  const nf = new Intl.NumberFormat(locale === "en" ? "en-GB" : locale);

  return (
    <div className="mx-auto max-w-5xl">
      <nav className="mb-2 flex items-center gap-1.5 text-xs text-ink-muted">
        <Link href={`/${locale}`} className="hover:text-ink">{dict.nav.overview}</Link>
        <ChevronRight className="h-3 w-3" />
        <span className="text-ink">{data.label}</span>
      </nav>
      <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">{t.h1}</h1>
      <p className="mt-2 max-w-3xl text-sm text-ink-muted">{t.intro}</p>

      {/* Ad — after the intro, before the city list. */}
      <AdBanner className="mt-4 hidden md:block" context={{ pageType: "country", position: "after-intro" }} />
      <AdMobileBanner className="mt-4" context={{ pageType: "country", position: "after-intro" }} />

      <Card className="card-pad mt-5" hover={false}>
        <h2 className="mb-3 text-base font-semibold text-ink">{t.topCities}</h2>
        <ul className="grid grid-cols-2 gap-x-4 gap-y-1.5 sm:grid-cols-3 lg:grid-cols-4">
          {data.places.map((p) => (
            <li key={`${p.slug}-${p.population}`}>
              <Link
                href={cityPath(locale, p.countrySlug, p.slug)}
                className="group flex items-center gap-1.5 rounded px-1 py-0.5 text-sm text-ink-muted transition hover:text-ink"
              >
                <MapPin className="h-3 w-3 shrink-0 text-cyan/60" />
                <span className="truncate">{p.name}</span>
                {p.population >= 1000 && (
                  <span className="ml-auto shrink-0 text-[11px] text-ink-muted/60 group-hover:text-ink-muted">
                    {nf.format(p.population)}
                  </span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      </Card>

      {/* Ad — before the footer (desktop/tablet). */}
      <AdBanner className="hidden md:block" context={{ pageType: "country", position: "before-footer" }} />

      <JsonLd
        data={breadcrumbLd([
          { name: dict.nav.overview, url: `${SITE}/${locale}` },
          { name: data.label, url: `${SITE}${countryPath(locale, data.country.slug)}` },
        ])}
      />
    </div>
  );
}
