// Locale-aware region (admin1) hub — /weather/<country>/<region> (e.g. germany/
// hesse) and its /<lang>/ variant. A navigational hub (city list + localized lead),
// so no live fetch. Rendered by the (localized) weather route when the 2nd path
// segment is a region rather than a city.
import Link from "next/link";
import { countryName, cityPath } from "@/lib/seo/place-format";
import { citiesInRegion, type ResolvedRegion } from "@/lib/db/seo";
import { localizedCity, localizedCountry, localizedRegion } from "@/lib/place-i18n";
import { trailLd, itemListLd, webPageLd, faqLd, jsonLdScript } from "@/lib/seo/jsonld";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { BCP47, isRtlLang, type PageLang } from "@/lib/seo/i18n-seo";
import { SetPagePlace } from "@/components/seo/SetPagePlace";
import { FaqList } from "@/components/seo/FaqList";
import { FreshnessNote } from "@/components/seo/FreshnessNote";

export async function RegionHub({ region, lang }: { region: ResolvedRegion; lang: PageLang }) {
  // Localize the COUNTRY name for the page language (breadcrumb + H1 + FAQ) — it was the
  // English countryName even on /<lang>/ routes, mixing e.g. German copy with "Germany".
  // The admin1 region NAME stays as resolved (no localized admin1 table yet).
  const country = localizedCountry(region.countryCode, lang, countryName(region.countryCode));
  const cities = await citiesInRegion(region.countryCode, region.regionSlug, 80);
  const prefix = lang === "en" ? "" : `/${lang}`;
  // The REGION name is English in the place store just like the country name was, so the
  // localized hub read "Top-Städte in Bavaria". Localize it for every rendered string.
  const regionLoc = localizedRegion(region.regionName, lang);
  const vars = { region: regionLoc, country };
  const regionPath = `${prefix}/weather/${region.countrySlug}/${region.regionSlug}`;
  const faqs = [1, 2, 3].map((n) => ({ q: ps(lang, `region.faqQ${n}`, vars), a: ps(lang, `region.faqA${n}`, vars) }));
  const ld = jsonLdScript([
    trailLd([
      { name: ps(lang, "common.weatherForecast"), url: prefix || "/" },
      { name: country, url: `${prefix}/country/${region.countrySlug}` },
      { name: regionLoc, url: regionPath },
    ]),
    itemListLd(`Cities in ${region.regionName}`, cities.map((c) => ({ name: c.name, url: cityPath(c) })), prefix),
    // WebPage node with an honest dateModified — the region hub previously shipped only
    // Breadcrumb + ItemList (no WebPage/freshness signal).
    webPageLd({ path: regionPath, name: ps(lang, "region.h1", vars), description: ps(lang, "region.metaDesc", vars), dateModified: new Date().toISOString(), inLanguage: BCP47[lang] }),
    faqLd(faqs),
  ]);

  return (
    <div dir={isRtlLang(lang) ? "rtl" : "ltr"} className="space-y-5 pb-6">
      <SetPagePlace name={regionLoc} countryCode={region.countryCode} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />
      <nav className="text-xs text-ink-dim" aria-label={ps(lang, "common.breadcrumb")}>
        <Link href={prefix || "/"} className="transition hover:text-ink">{ps(lang, "common.weatherForecast")}</Link>
        <span className="mx-1.5 opacity-40">/</span>
        <Link href={`${prefix}/country/${region.countrySlug}`} className="transition hover:text-ink">{country}</Link>
        <span className="mx-1.5 opacity-40">/</span>
        <span className="text-ink-soft">{regionLoc}</span>
      </nav>

      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{ps(lang, "region.h1", vars)}</h1>
        <p className="mt-2 text-sm text-ink-soft">{ps(lang, "region.metaDesc", vars)}</p>
      </header>

      <section className="rounded-3xl glass p-5" aria-label={ps(lang, "region.cities", vars)}>
        <h2 className="text-sm font-semibold text-ink">{ps(lang, "region.cities", vars)}</h2>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
          {cities.map((c, i) => (
            <Link
              key={`${c.name}-${c.lat}-${c.lon}`}
              href={`${prefix}${cityPath(c)}`}
              className="inset-surface animate-rise rounded-xl px-3 py-2 text-sm text-ink-soft transition duration-200 hover:-translate-y-0.5 hover:bg-veil hover:text-ink hover:ring-1 hover:ring-brand/30"
              style={{ animationDelay: `${Math.min(i * 0.02, 0.5)}s` }}
            >
              {localizedCity(c.name, lang)}
            </Link>
          ))}
        </div>
      </section>
      {/* FAQ — crawlable Q&A matching the faqLd() above; a Rich-Result the hub lacked. */}
      <FaqList faqs={faqs} lang={lang} />
      <FreshnessNote lang={lang} />
    </div>
  );
}
