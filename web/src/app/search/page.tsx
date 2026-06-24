// Search landing — the target of the WebSite SearchAction (sitelinks searchbox).
// A ?q= query is resolved to the best-matching city and 308-redirected to its
// weather page; with no/!match it renders a search box + popular cities. noindex
// (a utility surface, not a content page) but crawlable/followable.
import { redirect } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { resolveCityLoose, cityPath } from "@/lib/seo/locations";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Search weather",
  description: "Search SkyCast for the live weather and 16-day forecast in any city worldwide.",
  alternates: { canonical: `${SITE_URL}/search` },
  robots: { index: false, follow: true },
};

const POPULAR = [
  "London", "Paris", "New York City", "Tokyo", "Dubai", "Berlin",
  "Madrid", "Rome", "Singapore", "Sydney", "Los Angeles", "Istanbul",
];

const toSlug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/gi, "-").replace(/^-+|-+$/g, "");

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  const query = (q ?? "").trim();
  if (query) {
    const slug = toSlug(query);
    const r = slug ? resolveCityLoose([slug]) : null;
    if (r) redirect(cityPath(r.city)); // NEXT_REDIRECT — never wrap in try/catch
  }

  return (
    <div className="space-y-5 pb-6">
      <header className="animate-rise">
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">Search weather</h1>
        <p className="mt-2 max-w-2xl text-sm text-ink-soft">
          {query
            ? `No city matched “${query}”. Try one of these, or search again:`
            : "Find the live weather and 16-day forecast for any city worldwide."}
        </p>
      </header>

      <form action="/search" className="flex gap-2">
        <input
          name="q"
          defaultValue={query}
          placeholder="City name…"
          aria-label="City name"
          autoComplete="off"
          className="min-w-0 flex-1 rounded-full glass px-4 py-2.5 text-sm text-ink outline-none placeholder:text-ink-dim focus:ring-1 focus:ring-brand/50"
        />
        <button type="submit" className="shrink-0 rounded-full bg-brand/20 px-4 py-2.5 text-sm font-semibold text-ink transition duration-200 hover:bg-brand/30 active:scale-95">
          Search
        </button>
      </form>

      <section className="animate-rise rounded-3xl glass p-5" style={{ animationDelay: "0.08s" }}>
        <h2 className="text-sm font-semibold text-ink">Popular cities</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {POPULAR.map((name) => {
            const r = resolveCityLoose([toSlug(name)]);
            return r ? (
              <Link key={name} href={cityPath(r.city)} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition duration-200 hover:-translate-y-0.5 hover:bg-white/[0.06] hover:text-ink hover:ring-1 hover:ring-brand/30">
                {name}
              </Link>
            ) : null;
          })}
        </div>
      </section>
    </div>
  );
}
