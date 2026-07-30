import type { Metadata } from "next";
import { SKIP_DETAIL_PRERENDER } from "@/lib/build-flags";
import Link from "next/link";
import { notFound } from "next/navigation";
import { countryName, countrySlug } from "@/lib/seo/place-format";
import { countryCodeForSlug } from "@/lib/db/seo";
import { MA } from "@/lib/warnings/sources/meteoalarm";
import { getCountryWarningsCached } from "@/lib/seo/severe-country-server";
import type { Severity } from "@/lib/warnings/types";
import { ACCENTS } from "@/lib/colors";
import { SITE_URL } from "@/lib/site";
import { selfHreflang } from "@/lib/seo/i18n-seo";
import { ogCityImage } from "@/lib/seo/og-url";
import { trailLd, countryLd, webPageLd, faqLd, jsonLdScript } from "@/lib/seo/jsonld";
import { FaqList } from "@/components/seo/FaqList";
import { AdBanner, AdInArticle, AdMobileBanner } from "@/components/ads";
import { FreshnessNote } from "@/components/seo/FreshnessNote";

export const revalidate = 1800; // warnings are time-sensitive — refresh every 30 min

interface Props {
  params: Promise<{ country: string }>;
}

const SEV_LABEL: Record<Severity, string> = { warning: "Warning", watch: "Watch", advisory: "Advisory" };
const SEV_COLOR: Record<Severity, string> = { warning: ACCENTS.bad, watch: ACCENTS.warn, advisory: ACCENTS.mod };

export async function generateStaticParams(): Promise<{ country: string }[]> {
  if (SKIP_DETAIL_PRERENDER) return [];
  return Object.keys(MA).map((cc) => ({ country: countrySlug(cc) }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { country: slug } = await params;
  const cc = await countryCodeForSlug(slug);
  if (!cc || !(cc in MA)) return { title: "Weather warnings — country not found" };
  const country = countryName(cc);
  const title = `${country} Weather Warnings — Active Official Alerts`;
  const description = `Live official weather warnings for ${country}: current storm, wind, rain, snow, heat and cold alerts from the national EUMETNET/Meteoalarm service, updated continuously.`;
  const canonical = `${SITE_URL}/severe-weather/${countrySlug(cc)}`;
  return {
    title,
    description,
    // Always indexable for a covered country — the "all clear" answer is itself the useful reply
    // to "{country} weather warnings" (like a live-ranking page).
    alternates: { canonical, languages: selfHreflang(canonical, SITE_URL) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", type: "website", images: ogCityImage(country, "", "en", title) },
    twitter: { card: "summary_large_image", title, description, images: ogCityImage(country, "", "en", title) },
  };
}

export default async function CountryWarningsPage({ params }: Props) {
  const { country: slug } = await params;
  const cc = await countryCodeForSlug(slug);
  if (!cc || !(cc in MA)) notFound();
  const country = countryName(cc);
  const cs = countrySlug(cc);
  const path = `/severe-weather/${cs}`;
  const warns = await getCountryWarningsCached(cc);

  const bySev: Record<Severity, typeof warns> = { warning: [], watch: [], advisory: [] };
  for (const w of warns) bySev[w.severity].push(w);
  const highest: Severity | null = bySev.warning.length ? "warning" : bySev.watch.length ? "watch" : bySev.advisory.length ? "advisory" : null;

  const summary = warns.length
    ? `There ${warns.length === 1 ? "is" : "are"} currently ${warns.length} active official weather ${warns.length === 1 ? "warning" : "warnings"} for ${country}${highest ? `, the highest at ${SEV_LABEL[highest].toLowerCase()} level` : ""}. Alerts are issued by the national EUMETNET/Meteoalarm service and updated continuously.`
    : `There are no active official weather warnings for ${country} right now. This page tracks the national EUMETNET/Meteoalarm service and updates within minutes when a new storm, wind, rain, snow, heat or cold alert is issued.`;

  const faqs = [
    { q: `Are there any weather warnings in ${country} right now?`, a: summary },
    { q: `Who issues official weather warnings for ${country}?`, a: `Official warnings for ${country} are published through EUMETNET's Meteoalarm — the coordinated European system fed by each country's national meteorological service. This page mirrors that feed.` },
    { q: `What do the warning levels mean?`, a: `Warnings escalate from advisory (yellow — be aware) to watch (orange — be prepared) to warning (red — take action). Colours follow the Meteoalarm standard.` },
  ];
  const ld = jsonLdScript([
    trailLd([{ name: "Home", url: "/" }, { name: country, url: `/country/${cs}` }, { name: "Weather warnings", url: path }]),
    countryLd(cc),
    webPageLd({ path, name: `${country} Weather Warnings`, dateModified: new Date().toISOString(), inLanguage: "en" }),
    faqLd(faqs),
  ]);

  return (
    <div className="space-y-5 pb-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />

      <nav className="text-xs text-ink-dim" aria-label="Breadcrumb">
        <Link href="/" className="transition hover:text-ink">Home</Link>
        <span className="mx-1.5 opacity-40">/</span>
        <Link href={`/country/${cs}`} className="transition hover:text-ink">{country}</Link>
        <span className="mx-1.5 opacity-40">/</span>
        <span className="text-ink-soft">Weather warnings</span>
      </nav>

      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{country} Weather Warnings</h1>
        <p className="mt-2 max-w-3xl text-sm text-ink-soft">{summary}</p>
      </header>

      {warns.length > 0 ? (
        (["warning", "watch", "advisory"] as Severity[])
          .filter((sev) => bySev[sev].length > 0)
          .map((sev) => (
            <section key={sev} className="rounded-3xl glass p-5" aria-label={`${SEV_LABEL[sev]} level`}>
              <h2 className="flex items-center gap-2 text-sm font-semibold text-ink">
                <span className="inline-block h-2.5 w-2.5 rounded-full" style={{ background: SEV_COLOR[sev] }} />
                {SEV_LABEL[sev]} · {bySev[sev].length}
              </h2>
              <ul className="mt-3 space-y-2">
                {bySev[sev].map((w) => (
                  <li key={w.id} className="inset-surface rounded-2xl px-3.5 py-3">
                    <div className="flex items-start gap-2.5">
                      <span aria-hidden className="text-lg leading-none">{w.icon}</span>
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-ink">{w.title}</div>
                        {w.area && <div className="mt-0.5 text-xs text-ink-soft">{w.area}</div>}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ))
      ) : (
        <section className="rounded-3xl glass p-5">
          <div className="flex items-center gap-2.5">
            <span aria-hidden className="text-lg">✅</span>
            <h2 className="text-sm font-semibold text-ink">No active warnings</h2>
          </div>
          <p className="mt-2 max-w-3xl text-sm text-ink-soft">No official weather warnings are in force for {country} at the moment. Check back during unsettled weather — this page refreshes continuously from the national EUMETNET/Meteoalarm feed.</p>
        </section>
      )}

      <AdInArticle />

      <section className="rounded-3xl glass p-5">
        <h2 className="text-sm font-semibold text-ink">More for {country}</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          <Link href={`/country/${cs}`} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">{country} weather</Link>
          <Link href={`/weather-records/${cs}`} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">Current extremes</Link>
          <Link href="/severe-weather" className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">Global severe weather</Link>
        </div>
      </section>
      <FaqList faqs={faqs} />
      <AdBanner />
      <AdMobileBanner />
      <FreshnessNote lang="en" />
    </div>
  );
}
