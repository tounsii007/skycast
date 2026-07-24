import Link from "next/link";
import { ViewIntro } from "@/components/seo/ViewIntro";
import { ViewFaq } from "@/components/seo/ViewFaq";
import { ViewExplore } from "@/components/seo/ViewExplore";
import { ViewJsonLd } from "@/components/seo/ViewJsonLd";
import { AdBanner, AdRectangle, AdMobileBanner } from "@/components/ads";
import { topWorldCities } from "@/lib/db/seo";
import { countryName, citySlug } from "@/lib/seo/place-format";
import { trailLd, itemListLd, webPageLd, jsonLdScript } from "@/lib/seo/jsonld";
import { SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export default async function ClimateRiskHubPage() {
  // Major world cities as entry points — the SAME tier the per-city page resolves against
  // (resolveCityLoose), so every deep link is guaranteed to resolve. Empty on a backend blip;
  // the ViewExplore backbone below still provides a city grid.
  const cities = (await topWorldCities(60)).map((c) => ({ name: c.name, slug: citySlug(c), cc: c.countryCode }));
  const ld = jsonLdScript([
    trailLd([{ name: "Home", url: "/" }, { name: "Climate risk", url: "/climate-risk" }]),
    ...(cities.length
      ? [itemListLd("Climate risk profiles", cities.map((d) => ({ name: `${d.name} climate risk`, url: `${SITE_URL}/climate-risk/${d.slug}` })))]
      : []),
    webPageLd({ path: "/climate-risk", name: "Climate risk profiles to 2050", inLanguage: "en" }),
  ]);

  return (
    <div className="pb-6">
      <ViewJsonLd view="climate-risk" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />

      <nav className="mb-2 text-xs text-ink-dim" aria-label="Breadcrumb">
        <Link href="/" className="transition hover:text-ink">Home</Link>
        <span className="mx-1.5 opacity-40">/</span>
        <span className="text-ink-soft">Climate risk</span>
      </nav>

      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">Climate risk profiles to 2050</h1>
        <p className="mt-2 max-w-3xl text-sm text-ink-soft">
          A forward-looking climate profile for any city in the world: how heat, tropical nights, drought, heavy rain, frost, cooling and heating demand, the growing season and soil moisture are projected to shift by mid-century — from downscaled CMIP6 climate models. Pick a city to see its risk profile.
        </p>
      </header>

      <ViewIntro view="climate-risk" />

      {cities.length > 0 && (
        <section className="mt-6" aria-label="Climate risk by city">
          <h2 className="text-sm font-semibold text-ink">Major cities</h2>
          <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5 sm:grid-cols-3 lg:grid-cols-4">
            {cities.map((d) => (
              <li key={`${d.cc}/${d.slug}`}>
                <Link
                  href={`/climate-risk/${d.slug}`}
                  className="group flex items-baseline justify-between gap-2 rounded-lg px-1 py-0.5 text-sm transition hover:bg-veil"
                >
                  <span className="truncate font-medium text-ink group-hover:underline">{d.name}</span>
                  <span className="shrink-0 text-xs text-muted">{countryName(d.cc)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <AdBanner />
      <AdMobileBanner />
      <ViewFaq view="climate-risk" />
      <AdRectangle />
      <AdMobileBanner />
      <ViewExplore view="climate-risk" />
      <AdBanner visibilityClassName="hidden lg:block" />
    </div>
  );
}
