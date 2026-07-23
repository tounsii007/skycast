"use client";

// Client-localized directory of every curated beach/island, grouped by country. SSR renders the
// route language (bare /beach = English x-default for crawlers, /<lang>/beach = that language),
// so the crawlable HTML stays correct; after mount the view re-localizes headings, COUNTRY names
// and BEACH names to the visitor's APP language — so a German user on /beach sees German without
// a redirect. The server page passes lightweight English-name seeds + emits the JSON-LD, so the
// 187 KB travel-data + the locations dataset never reach the client bundle. Mirrors SkiHubView.
import { useEffect, useState } from "react";
import { tint } from "@/lib/colors";
import Link from "next/link";
import { ArrowUpRight, Waves } from "lucide-react";
import { useLocale } from "@/lib/i18n";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { hubStrings } from "@/lib/seo/hub-i18n";
import { seoDict, isRtlLang, SEO_LANGS, type PageLang } from "@/lib/seo/i18n-seo";
import { continentAccent } from "@/lib/seo/continent-accent";
import { BeachScene } from "@/components/seo/BeachScene";
import { Flag } from "@/components/ui/Flag";
import { AdBanner, AdRectangle, AdMobileBanner } from "@/components/ads";

/** English-name seed for one curated beach/island — the server resolves these; client localizes. */
export interface PlaceSeed {
  cc: string;
  name: string;
  country: string;
  slug: string;
}

export function BeachHubView({ lang, places }: { lang: string; places: PlaceSeed[] }) {
  const { code, tag } = useLocale();
  // SSR + first paint use the route language (deterministic, crawlable); after mount reflect
  // the app locale — gated on `mounted` so there is no hydration mismatch.
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(frame);
  }, []);
  const loc = mounted ? code : lang;
  const localeTag = mounted ? tag : "en";

  const t = hubStrings(loc);
  const prefix = (SEO_LANGS as readonly string[]).includes(loc) && loc !== "en" ? `/${loc}` : "";
  const dir = isRtlLang(loc) ? "rtl" : "ltr";

  // Group beaches by country, localizing country + beach names. Items keep curated order
  // (most-popular-first per country); countries are sorted by their localized name.
  const byCountry = new Map<string, { cc: string; country: string; items: Array<{ name: string; slug: string }> }>();
  for (const p of places) {
    const g = byCountry.get(p.cc) ?? { cc: p.cc, country: localizedCountry(p.cc, loc, p.country), items: [] };
    g.items.push({ name: localizedCity(p.name, loc), slug: p.slug });
    byCountry.set(p.cc, g);
  }
  const groups = [...byCountry.values()].sort((a, b) => a.country.localeCompare(b.country, localeTag));

  return (
    <div dir={dir} className="space-y-5 pb-6">
      <nav className="text-xs text-ink-dim" aria-label={seoDict(loc as PageLang).breadcrumb}>
        <Link href={prefix ? `${prefix}/` : "/"} className="transition hover:text-ink">{t("home")}</Link>
        <span className="mx-1.5 opacity-40">/</span>
        <span className="capitalize text-ink-soft">{t("beach.crumb")}</span>
      </nav>

      {/* Hero: animierte Strand-Szene mit H1 + Intro darüber — wie auf den Strand-Detailseiten */}
      <header className="animate-rise relative overflow-hidden rounded-3xl ring-1 ring-white/10">
        <div className="relative h-44 sm:h-52">
          <BeachScene />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />
          <div className="absolute inset-0 flex flex-col justify-end gap-2 p-5 sm:p-6">
            <div className="flex items-center gap-3">
              <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-white/10 ring-1 ring-white/20 backdrop-blur-sm">
                <Waves className="size-6 text-white" aria-hidden="true" />
              </span>
              <h1 className="text-2xl font-bold tracking-tight text-white drop-shadow-md sm:text-3xl">{t("beach.h1")}</h1>
            </div>
            <p className="max-w-3xl text-sm text-white/85 drop-shadow">{t("beach.intro")}</p>
          </div>
        </div>
      </header>

      <AdBanner />
      <AdMobileBanner />

      <div className="grid gap-3 lg:grid-cols-2">
        {groups.map((g) => {
          const accent = continentAccent(g.cc);
          return (
            <section key={g.cc} className="relative overflow-hidden rounded-3xl glass p-5">
              {/* Dezenter Kontinent-Farbverlauf am oberen Kartenrand */}
              <div className="pointer-events-none absolute inset-x-0 top-0 h-20 rounded-t-3xl" style={{ background: `linear-gradient(to bottom, ${tint(accent, 12)}, transparent)` }} aria-hidden="true" />

              {/* Kopf: große Flagge + fetter Ländername + Anzahl Strände */}
              <div className="relative flex items-center justify-between gap-3">
                <h2 className="flex min-w-0 items-center gap-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-white/[0.05] text-lg ring-1 ring-white/10" style={{ boxShadow: `inset 0 0 0 1px ${tint(accent, 20)}` }}>
                    <Flag code={g.cc} />
                  </span>
                  <span className="truncate text-base font-semibold tracking-tight text-ink sm:text-lg">{g.country}</span>
                </h2>
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold tabular-nums" style={{ background: `${tint(accent, 10)}`, color: accent }}>
                  <Waves className="size-3" aria-hidden="true" />
                  {g.items.length}
                </span>
              </div>

              {/* Trennlinie */}
              <div className="relative my-4 h-px w-full" style={{ background: `linear-gradient(to right, ${tint(accent, 33)}, transparent)` }} />

              {/* Strand-Chips */}
              <div className="relative flex flex-wrap gap-2">
                {g.items.map((it) => (
                  <Link key={it.slug} href={`${prefix}/beach-weather/${it.slug}`} className="group inset-surface flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[13px] text-ink-soft transition duration-200 hover:-translate-y-0.5 hover:bg-white/[0.06] hover:text-ink hover:ring-1 hover:ring-brand/30">
                    {it.name}
                    <ArrowUpRight className="size-3 text-ink-dim opacity-0 transition group-hover:opacity-100" aria-hidden="true" />
                  </Link>
                ))}
              </div>
            </section>
          );
        })}
      </div>

      {/* Ad zone 2 — tablet/desktop rectangle between the country grid and the FAQ.
          Adds the 2nd unit large screens get (mobile keeps just the banner above). */}
      <AdRectangle />

      {/* Second mobile unit — the tablet/desktop rectangle above is invisible on phones, so
          without this the page dropped from 3 units on desktop to 1 on mobile, where almost
          three quarters of the visits are. Placed between the listing and the FAQ, so it
          separates two sections instead of interrupting either. */}
      <AdMobileBanner />

      {/* FAQ — crawlable Q&A that matches the faqLd() emitted by the server page. */}
      <section className="rounded-3xl glass p-5" aria-label={t("beach.faqTitle")}>
        <h2 className="text-sm font-semibold text-ink">{t("beach.faqTitle")}</h2>
        <div className="mt-2 divide-y divide-white/[0.06]">
          {[["beach.faqQ1", "beach.faqA1"], ["beach.faqQ2", "beach.faqA2"], ["beach.faqQ3", "beach.faqA3"]].map(([q, a]) => (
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
