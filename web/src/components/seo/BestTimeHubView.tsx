"use client";

// Client-localized directory of popular travel destinations for the best-time-to-visit
// vertical. SSR renders the route language (bare = English x-default, /<lang>/ = native), so the
// crawlable HTML stays correct; after mount the destination NAMES + headings re-localize to the
// visitor's APP language. The server passes English-name seeds + emits the JSON-LD, keeping the
// server-only worldDestinations (locations dataset) out of the client bundle. Mirrors SkiHubView.
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, CalendarCheck } from "lucide-react";
import { useLocale } from "@/lib/i18n";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { hubStrings } from "@/lib/seo/hub-i18n";
import { seoDict, isRtlLang, SEO_LANGS, type PageLang } from "@/lib/seo/i18n-seo";
import { continentAccent } from "@/lib/seo/continent-accent";
import { continentOf } from "@/lib/travel";
import { countrySlugFromCode } from "@/lib/slug";
import { countryName } from "@/lib/seo/place-format";
import { Flag } from "@/components/ui/Flag";
import { ViewMyPlace } from "@/components/seo/ViewMyPlace";
import { AdBanner, AdRectangle, AdMobileBanner } from "@/components/ads";
import type { Dest } from "@/lib/seo/travel-destinations";

/** Continent-region → URL slug, for the "explore by region" sub-hub links. Gate mirrors
 *  BT_COUNTRY_MIN / BT_CONTINENT_MIN in besttime-region.ts so every link resolves to a built hub. */
const REGION_SLUG: Record<"EU" | "AS" | "AF" | "AMER" | "OC", string> = { EU: "europe", AS: "asia", AF: "africa", AMER: "americas", OC: "oceania" };
const REGION_MIN = 3;

export function BestTimeHubView({ lang, dests }: { lang: string; dests: Dest[] }) {
  const { code } = useLocale();
  // SSR + first paint use the route language (deterministic, crawlable); after mount reflect
  // the app locale — gated on `mounted` so there is no hydration mismatch.
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(frame);
  }, []);
  const loc = mounted ? code : lang;

  const t = hubStrings(loc);
  const prefix = (SEO_LANGS as readonly string[]).includes(loc) && loc !== "en" ? `/${loc}` : "";
  const dir = isRtlLang(loc) ? "rtl" : "ltr";

  // "Explore by region" links, computed client-side from the seeds, gated identically to the
  // generated country/continent hubs so every link resolves.
  const regionCounts = new Map<string, number>();
  const ccCounts = new Map<string, number>();
  const ccEnName = new Map<string, string>();
  for (const d of dests) {
    const reg = continentOf(d.cc);
    if (reg) regionCounts.set(reg, (regionCounts.get(reg) ?? 0) + 1);
    ccCounts.set(d.cc, (ccCounts.get(d.cc) ?? 0) + 1);
    if (!ccEnName.has(d.cc)) ccEnName.set(d.cc, countryName(d.cc));
  }
  const continentLinks = (Object.keys(REGION_SLUG) as Array<keyof typeof REGION_SLUG>)
    .map((r) => ({ slug: REGION_SLUG[r], label: t(`beach.continent.${REGION_SLUG[r]}`), count: regionCounts.get(r) ?? 0 }))
    .filter((c) => c.count >= REGION_MIN)
    .sort((a, b) => b.count - a.count);
  const countryLinks = [...ccCounts.entries()]
    .filter(([, n]) => n >= REGION_MIN)
    .sort((a, b) => b[1] - a[1])
    .map(([cc, n]) => ({ cc, slug: countrySlugFromCode(cc), label: localizedCountry(cc, loc, ccEnName.get(cc) ?? cc), count: n }));

  return (
    <div dir={dir} className="space-y-5 pb-6">
      <nav className="text-xs text-ink-dim" aria-label={seoDict(loc as PageLang).breadcrumb}>
        <Link href={prefix ? `${prefix}/` : "/"} className="transition hover:text-ink">{t("home")}</Link>
        <span className="mx-1.5 opacity-40">/</span>
        <span className="capitalize text-ink-soft">{t("bt.crumb")}</span>
      </nav>

      {/* Hero: ruhiger Reise-/Saison-Farbverlauf mit H1 + Intro */}
      <header className="animate-rise relative overflow-hidden rounded-3xl ring-1 ring-white/10">
        <div className="relative min-h-40 p-5 sm:p-6" style={{ background: "linear-gradient(135deg, #5ad1b333, #4aa3ff1f 45%, transparent)" }}>
          <div className="pointer-events-none absolute -right-10 -top-10 size-56 rounded-full opacity-40 blur-3xl" style={{ background: "radial-gradient(circle, #5ad1b355, transparent 70%)" }} aria-hidden="true" />
          <div className="relative flex h-full flex-col justify-end gap-2">
            <div className="flex items-center gap-3">
              <span className="grid size-11 shrink-0 place-items-center rounded-2xl ring-1 ring-white/15" style={{ background: "#5ad1b326", color: "#5ad1b3" }}>
                <CalendarCheck className="size-6" aria-hidden="true" />
              </span>
              <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">{t("bt.h1")}</h1>
            </div>
            <p className="text-sm text-ink-soft">{t("bt.intro")}</p>
          </div>
        </div>
      </header>

      {/* Entry point for the visitor's OWN city. The hub lists curated travel destinations only,
          so someone looking up their own town had no route to its page even though it renders
          full data. Client-side: per-visitor target, noindex below the population gate — must not
          become an SSR crawl path. Bare-slug shape: /best-time-to-visit/<city>. */}
      <ViewMyPlace view="travel" segment="best-time-to-visit" shape="city" label={t("bt.crumb")} lang={loc} />

      <AdBanner />
      <AdMobileBanner />

      {/* ── Explore by region — continent + country sub-hubs (crawlable internal linking) ── */}
      {(continentLinks.length > 0 || countryLinks.length > 0) && (
        <section className="rounded-3xl glass p-5">
          <h2 className="text-sm font-semibold text-ink">{t("bt.regionExplore")}</h2>
          {continentLinks.length > 0 && (
            <>
              <p className="mb-3 mt-2 text-[11px] font-semibold uppercase tracking-wide text-ink-dim">{t("beach.byContinent")}</p>
              <div className="flex flex-wrap gap-2">
                {continentLinks.map((c) => (
                  <Link key={c.slug} href={`${prefix}/best-time-to-visit/continent/${c.slug}`} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:-translate-y-0.5 hover:bg-veil hover:text-ink hover:ring-1 hover:ring-brand/30">
                    {c.label} <span className="text-ink-dim">{c.count}</span>
                  </Link>
                ))}
              </div>
            </>
          )}
          {countryLinks.length > 0 && (
            <>
              <p className="mb-3 mt-4 text-[11px] font-semibold uppercase tracking-wide text-ink-dim">{t("beach.byCountry")}</p>
              <div className="flex flex-wrap gap-2">
                {countryLinks.map((c) => (
                  <Link key={c.slug} href={`${prefix}/best-time-to-visit/country/${c.slug}`} className="group inset-surface flex items-center gap-2 rounded-full py-1.5 pe-3 ps-1.5 text-xs text-ink-soft transition duration-200 hover:-translate-y-0.5 hover:bg-veil hover:text-ink hover:ring-1 hover:ring-brand/30">
                    <span className="grid size-6 shrink-0 place-items-center overflow-hidden rounded-full bg-veil text-[13px] ring-1 ring-white/10"><Flag code={c.cc} /></span>
                    {c.label} <span className="text-ink-dim">{c.count}</span>
                  </Link>
                ))}
              </div>
            </>
          )}
        </section>
      )}

      <section aria-label={t("bt.h1")}>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
          {dests.map((d) => {
            const accent = continentAccent(d.cc);
            return (
              <Link
                key={d.slug}
                href={`${prefix}/best-time-to-visit/${d.slug}`}
                className="group relative flex items-center gap-2.5 overflow-hidden rounded-2xl bg-veil py-2.5 pl-3.5 pr-3 transition duration-200 [content-visibility:auto] [contain-intrinsic-size:auto_48px] hover:-translate-y-0.5 hover:bg-veil hover:ring-1 hover:ring-white/15"
              >
                <span className="absolute inset-y-0 left-0 w-1 rounded-r" style={{ background: accent }} aria-hidden="true" />
                <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-veil text-base ring-1 ring-white/10"><Flag code={d.cc} /></span>
                <span className="min-w-0 flex-1 truncate text-sm font-medium text-ink">{localizedCity(d.name, loc)}</span>
                <ArrowUpRight className="size-3.5 shrink-0 text-ink-dim opacity-0 transition group-hover:opacity-100" aria-hidden="true" />
              </Link>
            );
          })}
        </div>
      </section>

      {/* Methodology — the hub was a 96-link grid with an intro sentence: plenty of crawl paths,
          nothing that answered "best time to visit" on the page itself. This states how the
          recommendation is computed (and, just as importantly, what it leaves out), which is the
          one thing this page can say that a list of destinations cannot. */}
      <section className="rounded-3xl glass p-5" aria-labelledby="bt-method">
        <h2 id="bt-method" className="text-base font-semibold text-ink">{t("bt.methodTitle")}</h2>
        <p className="mt-2 text-sm leading-relaxed text-ink-soft">{t("bt.method")}</p>
        <ul className="mt-4 grid gap-2 sm:grid-cols-3">
          {[["bt.f1L", "bt.f1"], ["bt.f2L", "bt.f2"], ["bt.f3L", "bt.f3"]].map(([l, x]) => (
            <li key={l} className="inset-surface rounded-2xl px-3.5 py-3">
              <span className="block text-xs font-semibold uppercase tracking-wide text-accent">{t(l)}</span>
              <span className="mt-1 block text-[13px] leading-snug text-ink-soft">{t(x)}</span>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-[13px] leading-relaxed text-ink-dim">{t("bt.limits")}</p>
      </section>

      {/* Ad zone 2 — tablet/desktop rectangle between the destinations grid and the FAQ. */}
      <AdRectangle />

      {/* Second mobile unit — the tablet/desktop rectangle above is invisible on phones, so
          without this the page dropped from 3 units on desktop to 1 on mobile, where almost
          three quarters of the visits are. Placed between the listing and the FAQ, so it
          separates two sections instead of interrupting either. */}
      <AdMobileBanner />

      {/* FAQ — crawlable Q&A that matches the faqLd() emitted by the server page. */}
      <section className="rounded-3xl glass p-5" aria-label={t("bt.faqTitle")}>
        <h2 className="text-sm font-semibold text-ink">{t("bt.faqTitle")}</h2>
        <div className="mt-2 divide-y divide-veil-strong">
          {[["bt.faqQ1", "bt.faqA1"], ["bt.faqQ2", "bt.faqA2"], ["bt.faqQ3", "bt.faqA3"], ["bt.faqQ4", "bt.faqA4"], ["bt.faqQ5", "bt.faqA5"]].map(([q, a]) => (
            <details key={q} className="group py-3 first:pt-0 last:pb-0">
              <summary className="cursor-pointer list-none text-sm font-medium text-ink marker:hidden">{t(q)}</summary>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{t(a)}</p>
            </details>
          ))}
        </div>
      </section>

      {/* Ad zone 3 — desktop-only before-footer leaderboard (the 3rd unit on large screens). */}
      <AdBanner visibilityClassName="hidden lg:block" />
    </div>
  );
}
