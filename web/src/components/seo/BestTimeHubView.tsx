import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, CalendarCheck } from "lucide-react";
import { SITE_URL } from "@/lib/site";
import { worldDestinations } from "@/lib/seo/travel-destinations";
import { hubStrings, hasHubLocale } from "@/lib/seo/hub-i18n";
import { localizedHreflang, OG_LOCALE, seoDict, BCP47, isRtlLang, type PageLang } from "@/lib/seo/i18n-seo";
import { trailLd, itemListLd, webPageLd, jsonLdScript } from "@/lib/seo/jsonld";
import { ogCityImage } from "@/lib/seo/og-url";
import { Flag } from "@/components/ui/Flag";
import { AdBanner, AdMobileBanner } from "@/components/ads";

/** Localized <head> for the /best-time-to-visit index hub. */
export function bestTimeHubMetadata(lang: string): Metadata {
  const t = hubStrings(lang);
  const translated = lang !== "en" && hasHubLocale(lang);
  const enPath = "/best-time-to-visit";
  const canonical = `${SITE_URL}${translated ? `/${lang}` : ""}${enPath}`;
  const title = t("bt.metaTitle");
  const description = t("bt.metaDesc");
  const images = ogCityImage(t("bt.crumb"), "", translated ? lang : "en", title);
  return {
    title,
    description,
    alternates: { canonical, languages: localizedHreflang(enPath, SITE_URL, hasHubLocale) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE[(translated ? lang : "en") as PageLang], type: "website", images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

/** Crawlable directory of popular travel destinations (cities, islands, beaches) for
 *  the best-time-to-visit vertical — a real hub linking the curated destination leaves. */
export function BestTimeHubView({ lang }: { lang: string }) {
  const t = hubStrings(lang);
  const translated = lang !== "en" && hasHubLocale(lang);
  const prefix = translated ? `/${lang}` : "";
  const dir = isRtlLang(lang) ? "rtl" : "ltr";

  // worldDestinations already returns localized names, de-duped, marquee-first.
  const dests = worldDestinations(lang).slice(0, 96);
  const allItems = dests.map((d) => ({ name: d.name, url: `${prefix}/best-time-to-visit/${d.slug}` }));
  const ld = jsonLdScript([
    trailLd([{ name: t("home"), url: prefix ? `${prefix}/` : "/" }, { name: t("bt.crumb"), url: `${prefix}/best-time-to-visit` }]),
    itemListLd(t("bt.h1"), allItems),
    webPageLd({ path: `${prefix}/best-time-to-visit`, name: t("bt.h1"), inLanguage: translated ? BCP47[lang as PageLang] : "en" }),
  ]);

  return (
    <div dir={dir} className="space-y-5 pb-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />
      <nav className="text-xs text-ink-dim" aria-label={seoDict(lang).breadcrumb}>
        <Link href={prefix ? `${prefix}/` : "/"} className="transition hover:text-ink">{t("home")}</Link>
        <span className="mx-1.5 opacity-40">/</span>
        <span className="capitalize text-ink-soft">{t("bt.crumb")}</span>
      </nav>

      <header>
        <div className="flex items-center gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl" style={{ background: "#5ad1b31f", color: "#5ad1b3" }}>
            <CalendarCheck className="size-6" aria-hidden="true" />
          </span>
          <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{t("bt.h1")}</h1>
        </div>
        <p className="mt-3 max-w-3xl text-sm text-ink-soft">{t("bt.intro")}</p>
      </header>

      <AdBanner />
      <AdMobileBanner />

      <section className="rounded-3xl glass p-5">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
          {dests.map((d) => (
            <Link key={d.slug} href={`${prefix}/best-time-to-visit/${d.slug}`} className="group flex items-center gap-2 rounded-2xl bg-white/[0.03] px-3 py-2.5 transition duration-200 hover:-translate-y-0.5 hover:bg-white/[0.06] hover:ring-1 hover:ring-white/15">
              <Flag code={d.cc} />
              <span className="min-w-0 flex-1 truncate text-sm font-medium text-ink">{d.name}</span>
              <ArrowUpRight className="size-3.5 shrink-0 text-ink-dim opacity-0 transition group-hover:opacity-100" aria-hidden="true" />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
