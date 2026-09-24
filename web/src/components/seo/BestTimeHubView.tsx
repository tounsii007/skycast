"use client";

// Client-localized directory of popular travel destinations for the best-time-to-visit
// vertical. SSR renders the route language (bare = English x-default, /<lang>/ = native), so the
// crawlable HTML stays correct; after mount the destination NAMES + headings re-localize to the
// visitor's APP language. The server passes English-name seeds + emits the JSON-LD, keeping the
// server-only worldDestinations (locations dataset) out of the client bundle. Mirrors SkiHubView.
import { ViewTitle } from "@/components/shell/ViewTitle";
import { useEffect, useState } from "react";
import Link from "next/link";
import { HoverArrow } from "@/components/ui/HoverArrow";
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
import { FaqList } from "@/components/seo/FaqList";
import { PLACE_GRID } from "@/lib/place-grid";
import { SuggestRow } from "@/components/ui/SuggestRow";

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
    <div dir={dir} className="space-y-4 pb-6">
      <nav className="text-xs text-ink-dim" aria-label={seoDict(loc as PageLang).breadcrumb}>
        <Link href={prefix ? `${prefix}/` : "/"} className="inline-flex min-h-6 items-center transition hover:text-ink">{t("home")}</Link>
        <span className="mx-1.5">/</span>
        <span className="capitalize text-ink-soft">{t("bt.crumb")}</span>
      </nav>

      {/* Derselbe Kopf wie jede Ansicht (ViewTitle: Menue-Symbol + h1, die h1 zuerst im DOM), 22.09.2026. */}
      <ViewTitle view="best-time" title={t("bt.h1")} summary={t("bt.intro")} />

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
              <p className="mb-3 mt-2 text-xs font-semibold text-ink-soft">{t("beach.byContinent")}</p>
              <SuggestRow className="flex flex-wrap gap-2">
                {continentLinks.map((c) => (
                  <Link key={c.slug} href={`${prefix}/best-time-to-visit/continent/${c.slug}`} className="chip">
                    {c.label} <span className="text-ink-dim">{c.count}</span>
                  </Link>
                ))}
              </SuggestRow>
            </>
          )}
          {countryLinks.length > 0 && (
            <>
              <p className="mb-3 mt-4 text-xs font-semibold text-ink-soft">{t("beach.byCountry")}</p>
              <SuggestRow className="flex flex-wrap gap-2">
                {countryLinks.map((c) => (
                  <Link key={c.slug} href={`${prefix}/best-time-to-visit/country/${c.slug}`} className="group chip-lead">
                    <span className="grid size-6 shrink-0 place-items-center overflow-hidden rounded-full bg-veil text-[13px] ring-1 ring-white/10"><Flag code={c.cc} /></span>
                    {c.label} <span className="text-ink-dim">{c.count}</span>
                  </Link>
                ))}
              </SuggestRow>
            </>
          )}
        </section>
      )}

      <section aria-label={t("bt.h1")}>
        <div className={PLACE_GRID}>
          {dests.map((d) => {
            const accent = continentAccent(d.cc);
            return (
              <Link
                key={d.slug}
                href={`${prefix}/best-time-to-visit/${d.slug}`}
                className="group relative flex items-center gap-2.5 overflow-hidden rounded-2xl bg-veil py-2.5 ps-3.5 pe-3 transition duration-200 [content-visibility:auto] [contain-intrinsic-size:auto_48px] hover:-translate-y-0.5 hover:bg-veil hover:ring-1 hover:ring-white/15"
              >
                <span className="absolute inset-y-0 start-0 w-1 rounded-e" style={{ background: accent }} aria-hidden="true" />
                <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-veil text-base ring-1 ring-white/10"><Flag code={d.cc} /></span>
                {/* Zwei Zeilen statt drei Punkte: die Kachel misst auf dem Schreibtisch 246 px,
                    dem Namen bleiben nach Streifen, Flagge und Pfeil 141 — "Fuerteventura" und
                    "Neumarkt in der Oberpfalz" brauchen 187 (gemessen 24.09.2026, hub-audit).
                    Ein gekuerzter Reisezielname ist kein Reiseziel. */}
                <span className="line-clamp-2 min-w-0 flex-1 hyphens-auto text-sm font-medium leading-snug text-ink">{localizedCity(d.name, loc, d.cc)}</span>
                <HoverArrow className="size-3.5 shrink-0 text-ink-dim opacity-0 transition group-hover:opacity-100" />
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
        <h2 id="bt-method" className="text-sm font-semibold text-ink">{t("bt.methodTitle")}</h2>
        <p className="mt-2 text-sm leading-relaxed text-ink-soft">{t("bt.method")}</p>
        <ul className="mt-4 grid gap-2 sm:grid-cols-3">
          {[["bt.f1L", "bt.f1"], ["bt.f2L", "bt.f2"], ["bt.f3L", "bt.f3"]].map(([l, x]) => (
            <li key={l} className="inset-surface rounded-2xl px-3.5 py-3">
              <span className="block text-xs font-semibold text-accent">{t(l)}</span>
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
      <FaqList heading={t("bt.faqTitle")} faqs={[1, 2, 3, 4, 5].map((n) => ({ q: t(`bt.faqQ${n}`), a: t(`bt.faqA${n}`) }))} />

      {/* Ad zone 3 — desktop-only before-footer leaderboard (the 3rd unit on large screens). */}
      <AdBanner visibilityClassName="hidden lg:block" />
    </div>
  );
}
