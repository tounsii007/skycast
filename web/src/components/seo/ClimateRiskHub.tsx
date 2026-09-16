// Shared, localizable body of the /climate-risk hub — used by the English route and its /<lang>
// twin. Lists major world cities (the tier the per-city page resolves against, so every deep link
// resolves) plus the crawlable intro/FAQ/explore scaffolding, all in the route language.
import Link from "next/link";
import { topWorldCities } from "@/lib/db/seo";
import { countryName, citySlug } from "@/lib/seo/place-format";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { crt } from "@/lib/seo/climate-risk-i18n";
import { trailLd, itemListLd, webPageLd, jsonLdScript } from "@/lib/seo/jsonld";
import { tstr } from "@/lib/i18n-server";
import { BCP47 } from "@/lib/seo/i18n-seo";
import { SITE_URL } from "@/lib/site";
import { ViewIntro } from "@/components/seo/ViewIntro";
import { ViewMyPlace } from "@/components/seo/ViewMyPlace";
import { ViewFaq } from "@/components/seo/ViewFaq";
import { ViewExplore } from "@/components/seo/ViewExplore";
import { ViewJsonLd } from "@/components/seo/ViewJsonLd";
import { AdBanner, AdRectangle, AdMobileBanner } from "@/components/ads";
import { PLACE_GRID_COLS } from "@/lib/place-grid";

export async function ClimateRiskHub({ lang = "en" }: { lang?: string }) {
  const t = crt(lang);
  const prefix = lang && lang !== "en" && lang !== "en-US" ? `/${lang}` : "";
  const home = tstr(lang, "nav.home");
  const inLang = (BCP47 as Record<string, string>)[lang] ?? "en";

  const cities = (await topWorldCities(60)).map((c) => ({ name: c.name, slug: citySlug(c), cc: c.countryCode }));
  const ld = jsonLdScript([
    trailLd([{ name: home, url: `${prefix}/` }, { name: t.crumb, url: `${prefix}/climate-risk` }]),
    ...(cities.length ? [itemListLd(t.hubTitle, cities.map((d) => ({ name: `${d.name} — ${t.crumb}`, url: `${SITE_URL}${prefix}/climate-risk/${d.slug}` })))] : []),
    webPageLd({ path: `${prefix}/climate-risk`, name: t.hubTitle, description: t.hubMetaDesc, inLanguage: inLang }),
  ]);

  return (
    <div className="pb-6">
      <ViewJsonLd view="climate-risk" lang={lang} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />

      <nav className="mb-2 text-xs text-ink-dim" aria-label="Breadcrumb">
        <Link href={`${prefix}/`} className="inline-flex min-h-6 items-center transition hover:text-ink">{home}</Link>
        <span className="mx-1.5">/</span>
        <span className="text-ink-soft">{t.crumb}</span>
      </nav>

      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-ink text-balance hyphens-auto break-words sm:text-3xl">{t.hubTitle}</h1>
        <p className="mt-2 text-sm text-ink-soft">{t.hubLead}</p>
      </header>

      {/* Entry point for the visitor's OWN city. The hub lists only major world cities
          (Shanghai, Beijing, Shenzhen, Guangzhou, Kinshasa, Istanbul …), so a visitor elsewhere
          had no route to their own profile even though the page renders full data. Client-side:
          the target is per-visitor and noindex below the population gate, so it must not become
          an SSR crawl path. Bare-slug shape — /climate-risk/<city>, no country segment. */}
      <ViewMyPlace view="climate-risk" segment="climate-risk" shape="city" label={t.crumb} lang={lang} />

      <ViewIntro view="climate-risk" lang={lang} />

      {cities.length > 0 && (
        <section className="mt-6" aria-label={t.hubCities}>
          <h2 className="text-sm font-semibold text-ink">{t.hubCities}</h2>
          <ul className={`mt-3 grid ${PLACE_GRID_COLS} gap-x-4 gap-y-1.5`}>
            {cities.map((d) => (
              <li key={`${d.cc}/${d.slug}`}>
                {/* Grown to the 44px touch guidance on coarse pointers via padding (keeps
                    items-baseline); see HomeExplore for the reasoning. */}
                <Link href={`${prefix}/climate-risk/${d.slug}`} className="group flex items-baseline justify-between gap-2 rounded-lg px-1 py-0.5 text-sm transition hover:bg-veil pointer-coarse:py-3">
                  <span className="min-w-10 truncate font-medium text-ink group-hover:underline">{localizedCity(d.name, lang, d.cc)}</span>
                  <span className="min-w-0 truncate text-xs text-muted">{localizedCountry(d.cc, lang, countryName(d.cc))}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <AdBanner />
      <AdMobileBanner />
      <ViewFaq view="climate-risk" lang={lang} />
      <AdRectangle />
      <AdMobileBanner />
      <ViewExplore view="climate-risk" lang={lang} />
      <AdBanner visibilityClassName="hidden lg:block" />
    </div>
  );
}
