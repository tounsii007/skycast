"use client";

// Client-localized directory of every curated ski resort, grouped by country. SSR renders the
// route language (bare /ski = English x-default for crawlers, /<lang>/ski = that language), so
// the crawlable HTML stays correct; after mount the view re-localizes headings, COUNTRY names
// and RESORT names to the visitor's APP language — so a German user on /ski sees German without
// a redirect. The server page passes lightweight English-name seeds + emits the JSON-LD, so the
// 187 KB travel-data + the locations dataset never reach the client bundle.
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Mountain } from "lucide-react";
import { useLocale } from "@/lib/i18n";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { hubStrings } from "@/lib/seo/hub-i18n";
import { seoDict, isRtlLang, SEO_LANGS } from "@/lib/seo/i18n-seo";
import { Flag } from "@/components/ui/Flag";
import { AdBanner, AdMobileBanner } from "@/components/ads";

/** English-name seed for one curated resort — the server resolves these; the client localizes. */
export interface ResortSeed {
  cc: string;
  name: string;
  country: string;
  slug: string;
}

export function SkiHubView({ lang, resorts }: { lang: string; resorts: ResortSeed[] }) {
  const { code, tag } = useLocale();
  // SSR + first paint use the route language (deterministic, crawlable); after mount reflect
  // the app locale — gated on `mounted` so there is no hydration mismatch.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const loc = mounted ? code : lang;
  const localeTag = mounted ? tag : "en";

  const t = hubStrings(loc);
  const prefix = (SEO_LANGS as readonly string[]).includes(loc) && loc !== "en" ? `/${loc}` : "";
  const dir = isRtlLang(loc) ? "rtl" : "ltr";

  // Group resorts by country, localizing country + resort names to the effective locale.
  const byCountry = new Map<string, { cc: string; country: string; items: Array<{ name: string; slug: string }> }>();
  for (const r of resorts) {
    const g = byCountry.get(r.cc) ?? { cc: r.cc, country: localizedCountry(r.cc, loc, r.country), items: [] };
    g.items.push({ name: localizedCity(r.name, loc), slug: r.slug });
    byCountry.set(r.cc, g);
  }
  const groups = [...byCountry.values()]
    .map((g) => ({ ...g, items: g.items.sort((a, b) => a.name.localeCompare(b.name, localeTag)) }))
    .sort((a, b) => a.country.localeCompare(b.country, localeTag));

  return (
    <div dir={dir} className="space-y-5 pb-6">
      <nav className="text-xs text-ink-dim" aria-label={seoDict(loc).breadcrumb}>
        <Link href={prefix ? `${prefix}/` : "/"} className="transition hover:text-ink">{t("home")}</Link>
        <span className="mx-1.5 opacity-40">/</span>
        <span className="capitalize text-ink-soft">{t("ski.crumb")}</span>
      </nav>

      <header>
        <div className="flex items-center gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl" style={{ background: "#7cc5ff1f", color: "#7cc5ff" }}>
            <Mountain className="size-6" aria-hidden="true" />
          </span>
          <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{t("ski.h1")}</h1>
        </div>
        <p className="mt-3 max-w-3xl text-sm text-ink-soft">{t("ski.intro")}</p>
      </header>

      <AdBanner />
      <AdMobileBanner />

      <div className="space-y-5">
        {groups.map((g) => (
          <section key={g.cc} className="rounded-3xl glass p-5">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-ink"><Flag code={g.cc} />{g.country}</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {g.items.map((it) => (
                <Link key={it.slug} href={`${prefix}/ski/${it.slug}`} className="group inset-surface flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs text-ink-soft transition duration-200 hover:-translate-y-0.5 hover:bg-white/[0.06] hover:text-ink hover:ring-1 hover:ring-brand/30">
                  {it.name}
                  <ArrowUpRight className="size-3 text-ink-dim opacity-0 transition group-hover:opacity-100" aria-hidden="true" />
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
