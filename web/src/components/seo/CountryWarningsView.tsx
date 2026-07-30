import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { countryName, countrySlug } from "@/lib/seo/place-format";
import { countryCodeForSlug } from "@/lib/db/seo";
import { MA } from "@/lib/warnings/sources/meteoalarm";
import { getCountryWarningsCached } from "@/lib/seo/severe-country-server";
import { severeStr, hasSevereLocale } from "@/lib/seo/severe-locales";
import type { Severity } from "@/lib/warnings/types";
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
  const images = ogCityImage(country, "", (translated ? lang : "en"), title);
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
  const warns = await getCountryWarningsCached(cc);

  const bySev: Record<Severity, typeof warns> = { warning: [], watch: [], advisory: [] };
  for (const w of warns) bySev[w.severity].push(w);
  const SEV_LABEL: Record<Severity, string> = { warning: s("sevWarning"), watch: s("sevWatch"), advisory: s("sevAdvisory") };

  const summary = warns.length ? s("summaryActive", { n: num(warns.length), country }) : s("summaryNone", { country });
  const faqs = [
    { q: s("faqQ1", { country }), a: summary },
    { q: s("faqQ2", { country }), a: s("faqA2", { country }) },
    { q: s("faqQ3"), a: s("faqA3") },
  ];
  const ld = jsonLdScript([
    trailLd([{ name: s("crumbHome"), url: prefix || "/" }, { name: country, url: `${prefix}/country/${cs}` }, { name: s("crumb"), url: `${prefix}${path}` }]),
    countryLd(cc),
    webPageLd({ path: `${prefix}${path}`, name: `${countryName(cc)} Weather Warnings`, dateModified: new Date().toISOString(), inLanguage: bcp }),
    faqLd(faqs),
  ]);

  return (
    <div dir={rtl ? "rtl" : "ltr"} className="space-y-5 pb-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />

      <nav className="text-xs text-ink-dim" aria-label="Breadcrumb">
        <Link href={prefix || "/"} className="transition hover:text-ink">{s("crumbHome")}</Link>
        <span className="mx-1.5 opacity-40">/</span>
        <Link href={`${prefix}/country/${cs}`} className="transition hover:text-ink">{country}</Link>
        <span className="mx-1.5 opacity-40">/</span>
        <span className="text-ink-soft">{s("crumb")}</span>
      </nav>

      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{s("h1", { country })}</h1>
        <p className="mt-2 max-w-3xl text-sm text-ink-soft">{summary}</p>
      </header>

      {warns.length > 0 ? (
        SEV_ORDER.filter((sev) => bySev[sev].length > 0).map((sev) => (
          <section key={sev} className="rounded-3xl glass p-5" aria-label={SEV_LABEL[sev]}>
            <h2 className="flex items-center gap-2 text-sm font-semibold text-ink">
              <span className="inline-block h-2.5 w-2.5 rounded-full" style={{ background: SEV_COLOR[sev] }} />
              {SEV_LABEL[sev]} · {num(bySev[sev].length)}
            </h2>
            <ul className="mt-3 space-y-2">
              {bySev[sev].map((w) => (
                <li key={w.id} className="inset-surface rounded-2xl px-3.5 py-3">
                  <div className="flex items-start gap-2.5">
                    <span aria-hidden className="text-lg leading-none">{w.icon}</span>
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-ink">{w.title}</div>
                      {w.area && <div className="mt-0.5 text-xs text-ink-soft">{w.area}</div>}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))
      ) : (
        <section className="rounded-3xl glass p-5">
          <div className="flex items-center gap-2.5">
            <span aria-hidden className="text-lg">✅</span>
            <h2 className="text-sm font-semibold text-ink">{s("noneTitle")}</h2>
          </div>
          <p className="mt-2 max-w-3xl text-sm text-ink-soft">{s("noneBody", { country })}</p>
        </section>
      )}

      <AdInArticle />

      <section className="rounded-3xl glass p-5">
        <h2 className="text-sm font-semibold text-ink">{s("more", { country })}</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          <Link href={`${prefix}/country/${cs}`} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">{s("linkWeather", { country })}</Link>
          <Link href={`${prefix}/weather-records/${cs}`} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">{s("linkExtremes")}</Link>
          <Link href={`${prefix}/severe-weather`} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">{s("linkGlobal")}</Link>
        </div>
      </section>
      <FaqList faqs={faqs} lang={lang} />
      <AdBanner />
      <AdMobileBanner />
      <FreshnessNote lang={lang} />
    </div>
  );
}
