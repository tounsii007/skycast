import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Waves } from "lucide-react";
import { SITE_URL } from "@/lib/site";
import { beachSlugs, resolveBeach, curatedSlug, type Destination } from "@/lib/seo/curated";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { hubStrings, hasHubLocale } from "@/lib/seo/hub-i18n";
import { localizedHreflang, OG_LOCALE, seoDict, BCP47, isRtlLang, type PageLang } from "@/lib/seo/i18n-seo";
import { trailLd, itemListLd, webPageLd, jsonLdScript } from "@/lib/seo/jsonld";
import { ogCityImage } from "@/lib/seo/og-url";
import { Flag } from "@/components/ui/Flag";
import { AdBanner, AdMobileBanner } from "@/components/ads";

/** Localized <head> for the /beach index hub (shared by the bare + /<lang>/ routes). */
export function beachHubMetadata(lang: string): Metadata {
  const t = hubStrings(lang);
  const translated = lang !== "en" && hasHubLocale(lang);
  const enPath = "/beach";
  const canonical = `${SITE_URL}${translated ? `/${lang}` : ""}${enPath}`;
  const title = t("beach.metaTitle");
  const description = t("beach.metaDesc");
  const images = ogCityImage(t("beach.crumb"), "", translated ? lang : "en", title);
  return {
    title,
    description,
    alternates: { canonical, languages: localizedHreflang(enPath, SITE_URL, hasHubLocale) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE[(translated ? lang : "en") as PageLang], type: "website", images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

/** Crawlable directory of every curated beach/island, grouped by country — gives the
 *  /beach vertical a real hub so its leaf pages aren't reachable only via the sitemap. */
export function BeachHubView({ lang }: { lang: string }) {
  const t = hubStrings(lang);
  const translated = lang !== "en" && hasHubLocale(lang);
  const prefix = translated ? `/${lang}` : "";
  const dir = isRtlLang(lang) ? "rtl" : "ltr";

  const beaches = beachSlugs().map((s) => resolveBeach(s)).filter((b): b is Destination => b != null);
  const byCountry = new Map<string, { country: string; items: Array<{ name: string; slug: string }> }>();
  for (const b of beaches) {
    const g = byCountry.get(b.countryCode) ?? { country: localizedCountry(b.countryCode, lang, b.country), items: [] };
    g.items.push({ name: localizedCity(b.name, lang), slug: curatedSlug(b.name) });
    byCountry.set(b.countryCode, g);
  }
  // Items keep BEACHES array order (curated most-popular-first per country); countries
  // are listed alphabetically by their localized name.
  const groups = [...byCountry.entries()]
    .map(([cc, g]) => ({ cc, country: g.country, items: g.items }))
    .sort((a, b) => a.country.localeCompare(b.country, lang));

  const allItems = beaches.map((b) => ({ name: localizedCity(b.name, lang), url: `${prefix}/beach/${curatedSlug(b.name)}` }));
  const ld = jsonLdScript([
    trailLd([{ name: t("home"), url: prefix ? `${prefix}/` : "/" }, { name: t("beach.crumb"), url: `${prefix}/beach` }]),
    itemListLd(t("beach.h1"), allItems),
    webPageLd({ path: `${prefix}/beach`, name: t("beach.h1"), inLanguage: translated ? BCP47[lang as PageLang] : "en" }),
  ]);

  return (
    <div dir={dir} className="space-y-5 pb-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />
      <nav className="text-xs text-ink-dim" aria-label={seoDict(lang).breadcrumb}>
        <Link href={prefix ? `${prefix}/` : "/"} className="transition hover:text-ink">{t("home")}</Link>
        <span className="mx-1.5 opacity-40">/</span>
        <span className="capitalize text-ink-soft">{t("beach.crumb")}</span>
      </nav>

      <header>
        <div className="flex items-center gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl" style={{ background: "#4aa3ff1f", color: "#4aa3ff" }}>
            <Waves className="size-6" aria-hidden="true" />
          </span>
          <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{t("beach.h1")}</h1>
        </div>
        <p className="mt-3 max-w-3xl text-sm text-ink-soft">{t("beach.intro")}</p>
      </header>

      <AdBanner />
      <AdMobileBanner />

      <div className="space-y-5">
        {groups.map((g) => (
          <section key={g.cc} className="rounded-3xl glass p-5">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-ink"><Flag code={g.cc} />{g.country}</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {g.items.map((it) => (
                <Link key={it.slug} href={`${prefix}/beach/${it.slug}`} className="group inset-surface flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs text-ink-soft transition duration-200 hover:-translate-y-0.5 hover:bg-white/[0.06] hover:text-ink hover:ring-1 hover:ring-brand/30">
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
