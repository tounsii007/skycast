import { ViewTitle } from "@/components/shell/ViewTitle";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { countryName, countrySlug } from "@/lib/seo/place-format";
import { countryCodeForSlug } from "@/lib/db/seo";
import { MA } from "@/lib/warnings/sources/meteoalarm";
import { getCountryWarningsCached } from "@/lib/seo/severe-country-server";
import { WarningStatus } from "@/components/weather/WarningStatus";
import { statusSentence } from "@/lib/status-copy";
import { severeStr, hasSevereLocale } from "@/lib/seo/severe-locales";
import type { Severity } from "@/lib/warnings/types";
import { localizeWarning } from "@/lib/warn-i18n";
import { ACCENTS } from "@/lib/colors";
import { SITE_URL } from "@/lib/site";
import { BCP47, isRtlLang, localizedHreflang, OG_LOCALE, type PageLang } from "@/lib/seo/i18n-seo";
import { localizedCountry } from "@/lib/place-i18n";
import { fmtNum } from "@/lib/units";
import { ogCityImage } from "@/lib/seo/og-url";
import { trailLd, countryLd, webPageLd, faqLd, jsonLdScript } from "@/lib/seo/jsonld";
import { FaqList } from "@/components/seo/FaqList";
import { AdBanner, AdInArticle, AdMobileBanner } from "@/components/ads";
import { FreshnessNote } from "@/components/seo/FreshnessNote";
import { WarningsBoard } from "@/components/severe/WarningsBoard";
import { countryLabel } from "@/lib/seo/ld-place-labels";
import { ps } from "@/lib/seo/i18n-seo-pages";

const SEV_ORDER: Severity[] = ["warning", "watch", "advisory"];
const SEV_COLOR: Record<Severity, string> = { warning: ACCENTS.bad, watch: ACCENTS.warn, advisory: ACCENTS.mod };

/** Metadata for /severe-weather/<country> in `lang`. Only EUMETNET/Meteoalarm members get a page;
 *  a translated language self-canonicalises under /<lang>, an untranslated one renders EN copy and
 *  canonicalises onto the English URL. Always indexable — the "all clear" answer is itself useful. */
export async function countryWarningsMetadata(slug: string, lang: PageLang): Promise<Metadata> {
  const cc = await countryCodeForSlug(slug);
  if (!cc || !(cc in MA)) return { title: "Weather warnings — country not found" };
  const country = localizedCountry(cc, lang, countryName(cc));
  const s = (k: string, vars?: Record<string, string | number>) => severeStr(lang, k, vars);
  const title = s("metaTitle", { country });
  const description = s("metaDesc", { country });
  const enPath = `/severe-weather/${countrySlug(cc)}`;
  const translated = lang !== "en" && hasSevereLocale(lang);
  const canonical = `${SITE_URL}${translated ? `/${lang}` : ""}${enPath}`;
  const images = ogCityImage(country, "", (translated ? lang : "en"), title, { kind: "severe" });
  return {
    title,
    description,
    alternates: { canonical, languages: localizedHreflang(enPath, SITE_URL, hasSevereLocale) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE[(translated ? lang : "en") as PageLang], type: "website", images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export async function CountryWarningsView({ slug, lang }: { slug: string; lang: PageLang }) {
  const cc = await countryCodeForSlug(slug);
  if (!cc || !(cc in MA)) notFound();
  const bcp = BCP47[lang];
  const rtl = isRtlLang(lang);
  const prefix = lang === "en" ? "" : `/${lang}`;
  const country = localizedCountry(cc, lang, countryName(cc));
  const cs = countrySlug(cc);
  const path = `/severe-weather/${cs}`;
  const s = (k: string, vars?: Record<string, string | number>) => severeStr(lang, k, vars);
  const num = (n: number) => fmtNum(n, bcp, { maximumFractionDigits: 0 });
  const result = await getCountryWarningsCached(cc);
  const warns = result.warnings;

  const bySev: Record<Severity, typeof warns> = { warning: [], watch: [], advisory: [] };
  for (const w of warns) bySev[w.severity].push(w);
  const SEV_LABEL: Record<Severity, string> = { warning: s("sevWarning"), watch: s("sevWatch"), advisory: s("sevAdvisory") };

  // Der Zustandssatz kommt aus statusSentence, nicht aus einer eigenen Zuordnung: sonst
  // stuende im Kasten darunter (WarningStatus) beim selben Zustand ein anderer Satz.
  // `null` heisst „geglueckt" — erst dann darf die Seite ueber die Warnlage sprechen.
  const summary = statusSentence(result.status, lang)
    ?? (warns.length ? s("summaryActive", { n: num(warns.length), country }) : s("summaryNone", { country }));
  const faqs = [
    // Own answer instead of the page summary verbatim.
    { q: s("faqQ1", { country }), a: result.status !== "ok" ? summary : warns.length ? s("faqA1", { country, n: num(warns.length) }) : s("faqA1none", { country }) },
    { q: s("faqQ2", { country }), a: s("faqA2", { country }) },
    { q: s("faqQ3"), a: s("faqA3") },
  ];
  const ld = jsonLdScript([
    trailLd([{ name: s("crumbHome"), url: prefix || "/" }, { name: country, url: `${prefix}/country/${cs}` }, { name: s("crumb"), url: `${prefix}${path}` }]),
    countryLd(cc, "", countryLabel(cc, lang)),
    webPageLd({ path: `${prefix}${path}`, name: s("h1", { country }), description: s("metaDesc", { country }), dateModified: new Date().toISOString(), inLanguage: bcp }),
    faqLd(faqs),
  ]);

  // Data for the modernised warnings board (traffic-light status + count bar + accented cards).
  const clear = warns.length === 0;
  const presentSev = SEV_ORDER.filter((sev) => bySev[sev].length > 0);
  const topSev = presentSev[0]; // SEV_ORDER is warning > watch > advisory, so the first present is the top tier
  const statusColor = clear ? ACCENTS.good : SEV_COLOR[topSev];
  const boardCounts = presentSev.map((sev) => ({ key: sev, label: SEV_LABEL[sev], color: SEV_COLOR[sev], n: bySev[sev].length, nLabel: num(bySev[sev].length) }));
  const boardGroups = presentSev.map((sev) => ({
    key: sev, label: SEV_LABEL[sev], color: SEV_COLOR[sev], countLabel: num(bySev[sev].length),
    // localizeWarning, not the feed title: Meteoalarm writes English ("Yellow Wind Warning"), and
    // /de/severe-weather/germany showed exactly that (check of 13.09.2026). "<kind> · <level>" in
    // the page language; unknown kinds keep the feed title.
    items: bySev[sev].map((w) => ({ id: w.id, icon: w.icon, title: localizeWarning(w, lang).title, area: w.area })),
  }));

  return (
    <div dir={rtl ? "rtl" : "ltr"} className="space-y-4 pb-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />

      <nav className="text-xs text-ink-dim" aria-label={ps(lang, "common.breadcrumb")}>
        <Link href={prefix || "/"} className="crumb-link">{s("crumbHome")}</Link>
        <span className="mx-1.5">/</span>
        <Link href={`${prefix}/country/${cs}`} className="crumb-link">{country}</Link>
        <span className="mx-1.5">/</span>
        <span className="text-ink-soft">{s("crumb")}</span>
      </nav>

      {/* Derselbe Kopf wie jede Ansicht (ViewTitle: Menue-Symbol + h1), 22.09.2026. */}
      <ViewTitle view="severe" title={s("h1", { country })} />

      <WarningStatus {...result} lang={lang} />
      {result.status === "ok" && <WarningsBoard
        clear={clear}
        statusColor={statusColor}
        statusTitle={clear ? s("noneTitle") : SEV_LABEL[topSev]}
        statusDesc={clear ? s("noneBody", { country }) : summary}
        total={warns.length}
        counts={boardCounts}
        groups={boardGroups}
      />}

      <AdInArticle />

      <section className="rounded-3xl glass p-5">
        <h2 className="text-sm font-semibold text-ink">{s("more", { country })}</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          <Link href={`${prefix}/country/${cs}`} className="chip">{s("linkWeather", { country })}</Link>
          <Link href={`${prefix}/weather-records/${cs}`} className="chip">{s("linkExtremes")}</Link>
          <Link href={`${prefix}/severe-weather`} className="chip">{s("linkGlobal")}</Link>
        </div>
      </section>
      <FaqList faqs={faqs} lang={lang} />
      <AdBanner />
      <AdMobileBanner />
      <FreshnessNote lang={lang} />
    </div>
  );
}
