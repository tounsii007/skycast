// Shared chrome for the four per-city climate-change sub-pages: breadcrumb, page
// heading, the sub-navigation tab strip, and the common footer (methodology, data
// sources, related links, ads, FAQ). Each page supplies only its unique body +
// JSON-LD; everything structural lives here so the set stays consistent.
import type { ReactNode } from "react";
import Link from "next/link";
import type { City } from "@/lib/world-cities";
import { citySlug, cityPath } from "@/lib/seo/place-format";
import { CLIMATE_SUBPAGES, type SubSeg } from "@/lib/seo/climate-change";
import { SetPagePlace } from "@/components/seo/SetPagePlace";
import { FaqList } from "@/components/seo/FaqList";
import { AdBanner, AdInArticle } from "@/components/ads";
import { trailLd, placeLd, webPageLd, jsonLdScript } from "@/lib/seo/jsonld";

const fmtWhen = (iso: string): string => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString("en", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
};

/** Data-less fallback: the CMIP6 upstream is briefly unreachable / doesn't cover the
 *  point. Render a useful page that links onward (never a 404 for a transient blip);
 *  metadata already sets noindex when hasData is false. Emits the structural LD so the
 *  page is never SEO-empty. */
export function ClimateChangeFallback({ city, country, active, h1 }: { city: City; country: string; active: SubSeg; h1: string }) {
  const slug = citySlug(city);
  const ld = jsonLdScript([
    trailLd([
      { name: "Home", url: "/" },
      { name: city.name, url: cityPath(city) },
      { name: "Climate", url: `/climate/${slug}` },
      { name: CLIMATE_SUBPAGES.find((s) => s.seg === active)?.nav ?? "Future", url: `/climate/${slug}/${active}` },
    ]),
    placeLd(city),
    webPageLd({ path: `/climate/${slug}/${active}`, name: h1, dateModified: new Date().toISOString(), inLanguage: "en" }),
  ]);
  return (
    <div className="space-y-5 pb-6">
      <SetPagePlace name={city.name} countryCode={city.countryCode} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />
      <nav className="text-xs text-ink-dim" aria-label="Breadcrumb">
        <Link href="/" className="transition hover:text-ink">Home</Link>
        <span className="mx-1.5 opacity-40">/</span>
        <Link href={cityPath(city)} className="transition hover:text-ink">{city.name}</Link>
        <span className="mx-1.5 opacity-40">/</span>
        <Link href={`/climate/${slug}`} className="transition hover:text-ink">Climate</Link>
      </nav>
      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{h1}</h1>
        <p className="mt-2 max-w-2xl text-sm text-ink-soft">The mid-century climate projections for {city.name}, {country} are being prepared — meanwhile, explore the current climate and the live forecast.</p>
      </header>
      <div className="flex flex-wrap gap-2">
        <Link href={`/climate/${slug}`} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">Current climate &amp; records</Link>
        <Link href={cityPath(city)} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">Weather forecast</Link>
      </div>
    </div>
  );
}

export function ClimateChangeShell({
  city,
  country,
  active,
  h1,
  lead,
  modelCount,
  computedAt,
  ld,
  faqs,
  children,
}: {
  city: City;
  country: string;
  active: SubSeg;
  h1: string;
  lead: string;
  modelCount: number;
  computedAt?: string;
  ld: string;
  faqs: Array<{ q: string; a: string }>;
  children: ReactNode;
}) {
  const slug = citySlug(city);
  const when = computedAt ? fmtWhen(computedAt) : "";
  return (
    <div className="space-y-5 pb-6">
      <SetPagePlace name={city.name} countryCode={city.countryCode} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />

      <nav className="text-xs text-ink-dim" aria-label="Breadcrumb">
        <Link href="/" className="transition hover:text-ink">Home</Link>
        <span className="mx-1.5 opacity-40">/</span>
        <Link href={cityPath(city)} className="transition hover:text-ink">{city.name}</Link>
        <span className="mx-1.5 opacity-40">/</span>
        <Link href={`/climate/${slug}`} className="transition hover:text-ink">Climate</Link>
        <span className="mx-1.5 opacity-40">/</span>
        <span className="text-ink-soft">{CLIMATE_SUBPAGES.find((s) => s.seg === active)?.nav}</span>
      </nav>

      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{h1}</h1>
        <p className="mt-2 max-w-3xl text-sm text-ink-soft">{lead}</p>
      </header>

      {/* sub-navigation across the climate-change set */}
      <nav aria-label="Climate change sections" className="flex flex-wrap gap-2">
        {CLIMATE_SUBPAGES.map((s) => {
          const href = `/climate/${slug}/${s.seg}`;
          const isActive = s.seg === active;
          return (
            <Link
              key={s.seg}
              href={href}
              aria-current={isActive ? "page" : undefined}
              className={
                isActive
                  ? "rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-ink ring-1 ring-white/15"
                  : "inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink"
              }
            >
              {s.nav}
            </Link>
          );
        })}
      </nav>

      {children}

      <AdInArticle />

      <section className="rounded-3xl glass p-5" aria-label="How this is calculated">
        <h2 className="text-sm font-semibold text-ink">How these projections are made</h2>
        <p className="mt-1 max-w-3xl text-sm text-ink-soft">
          Figures compare a <strong>2031–2050</strong> future period with the <strong>1991–2020</strong> WMO baseline, using an ensemble of {modelCount} high-resolution
          CMIP6 climate models statistically downscaled to about 10&#8201;km and bias-corrected to ERA5-Land. Each indicator is computed separately for every model and then
          the model-by-model <em>change</em> is averaged — taking the difference first cancels each model&rsquo;s systematic bias, so the projected change is far more robust
          than any single model&rsquo;s absolute value. The &ldquo;model range&rdquo; shown on each card is the spread across the individual models, an honest measure of
          uncertainty; &ldquo;agreement&rdquo; is how many of them concur on the direction of change. Projections describe a plausible mid-century climate, not a forecast for
          any particular year.
        </p>
      </section>

      <section className="rounded-3xl glass p-5">
        <h2 className="text-sm font-semibold text-ink">Explore {city.name}</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          <Link href={`/climate/${slug}`} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">Current climate &amp; records</Link>
          <Link href={cityPath(city)} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">Weather forecast</Link>
          <Link href={`/best-time-to-visit/${slug}`} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">Best time to visit</Link>
        </div>
      </section>

      <FaqList faqs={faqs} />
      <AdBanner />
      <p className="px-1 text-[11px] text-ink-dim">
        Projections from an ensemble of {modelCount} downscaled CMIP6 climate models · Data: Open-Meteo Climate API (HighResMIP / CMIP6){when ? ` · computed ${when}` : ""}.
      </p>
    </div>
  );
}
