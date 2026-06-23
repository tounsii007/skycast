// All-countries index — flattens the ~200-country long tail into one hub so every
// country page is two clicks from the root (root → /countries → /country/<x> → city).
// Server component (imports locations, which loads the place dataset — fine for one
// on-demand ISR page). Linked from the footer.
import type { Metadata } from "next";
import Link from "next/link";
import { allCountries } from "@/lib/seo/locations";
import { SITE_URL } from "@/lib/site";
import { jsonLdScript, trailLd } from "@/lib/seo/jsonld";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: "Weather by Country — Every Country Worldwide",
  description:
    "Browse the live weather and 16-day forecast by country — every country worldwide, with its major cities, regions and airports.",
  alternates: { canonical: `${SITE_URL}/countries` },
  openGraph: {
    title: "Weather by Country — Every Country Worldwide",
    description: "Live weather and forecasts for every country worldwide.",
    url: `${SITE_URL}/countries`,
    siteName: "SkyCast",
    type: "website",
  },
};

export default function CountriesPage() {
  const countries = allCountries();
  const ld = jsonLdScript([trailLd([{ name: "Home", url: "" }, { name: "Countries", url: "/countries" }])]);

  return (
    <div className="space-y-5 pb-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />

      <nav className="text-xs text-ink-dim" aria-label="Breadcrumb">
        <Link href="/" className="transition hover:text-ink">Home</Link>
        <span className="mx-1.5 opacity-40">/</span>
        <span className="text-ink-soft">Countries</span>
      </nav>

      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">Weather by country</h1>
        <p className="mt-2 max-w-3xl text-sm text-ink-soft">
          Live weather and the 16-day forecast for every one of the {countries.length} countries in
          our dataset. Pick a country for its major cities, regions and airports.
        </p>
      </header>

      <section className="rounded-3xl glass p-5" aria-label="All countries">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
          {countries.map((c) => (
            <Link key={c.slug} href={`/country/${c.slug}`} className="inset-surface rounded-xl px-3 py-2 text-sm text-ink-soft transition hover:text-ink">
              {c.name}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
