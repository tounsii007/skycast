// Search landing — the target of the WebSite SearchAction (sitelinks searchbox).
// A ?q= query is resolved to the best-matching city and 308-redirected to its
// weather page; with no/!match it renders a search box + popular cities. noindex
// (a utility surface, not a content page) but crawlable/followable.
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { cityPath } from "@/lib/seo/place-format";
import { resolveCityLoose } from "@/lib/db/seo";
import { SearchView } from "@/components/seo/SearchView";
import { searchAliasSlug } from "@/lib/seo/search-aliases";
import { slugify } from "@/lib/slug";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Search Weather — Find Any City or Town Worldwide",
  description: "Search Weathervio for the live weather and 14-day forecast in any city worldwide.",
  alternates: { canonical: `${SITE_URL}/search` },
  robots: { index: false, follow: true },
};

const POPULAR = [
  "London", "Paris", "New York City", "Tokyo", "Dubai", "Berlin",
  "Madrid", "Rome", "Singapore", "Sydney", "Los Angeles", "Istanbul",
];

// Use the SHARED slugifier, not a local one. A private copy here silently dropped diacritics
// instead of folding them: "Zürich" became "z-rich" and matched nothing, so every user who typed
// their own city's native spelling — Zürich, Köln, München, Malmö, Å… — got "no city matched",
// while the ASCII spelling worked. The place slugs in the store are themselves produced by
// slugify(), so this is also the only way the two sides stay in agreement.

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  const query = (q ?? "").trim();
  if (query) {
    // Local spellings first: the store keys cities under their ENGLISH exonym, so "Roma" would
    // otherwise fall through to "most populous place slugged roma" — a village in Lesotho.
    const slug = searchAliasSlug(query);
    const r = slug ? await resolveCityLoose([slug]) : null;
    if (r) redirect(cityPath(r.city)); // NEXT_REDIRECT — never wrap in try/catch
  }

  // Resolve the popular-city links server-side (via the Java-primary place store), in parallel.
  const popular = (
    await Promise.all(
      POPULAR.map(async (name) => {
        const r = await resolveCityLoose([slugify(name)]);
        return r ? { name, href: cityPath(r.city) } : null;
      }),
    )
  ).filter((p): p is { name: string; href: string } => p !== null);

  return <SearchView query={query} popular={popular} />;
}
