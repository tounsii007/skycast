// Hub for the per-summit vertical: /mountains and its /<lang>/ twins. Server component.
// Lists the curated peaks — national highpoints, the highest summits, and by-continent groups —
// each linking to its /mountains/<slug> page. All copy localised via ps("…","summit.*").
import Link from "next/link";
import { countryName } from "@/lib/seo/place-format";
import { localizedCountry } from "@/lib/place-i18n";
import { trailLd, webPageLd, faqLd, jsonLdScript } from "@/lib/seo/jsonld";
import { FaqList } from "@/components/seo/FaqList";
import { AdBanner, AdInArticle, AdMobileBanner } from "@/components/ads";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { BCP47, isRtlLang, type PageLang } from "@/lib/seo/i18n-seo";
import { fmtNum } from "@/lib/units";
import { nationalPeaks, highestMountains, mountainsByContinentGroups } from "@/lib/seo/mountains";
import { localizedMountainName } from "@/lib/seo/mountains-l10n";
import { MOUNTAIN_COUNT } from "@/lib/mountains-data";

const CONTINENT_KEY: Record<string, string> = {
  Europe: "europe", Asia: "asia", "North America": "northAmerica", "South America": "southAmerica",
  Africa: "africa", Oceania: "oceania", Antarctica: "antarctica",
};

export function MountainsHub({ lang }: { lang: PageLang }) {
  const bcp = BCP47[lang];
  const prefix = lang === "en" ? "" : `/${lang}`;
  const p = (k: string, vars?: Record<string, string | number>) => ps(lang, `summit.${k}`, vars);
  const m = (v: number) => `${fmtNum(v, bcp, { maximumFractionDigits: 0 })} m`;
  const path = `${prefix}/mountains`;

  const national = nationalPeaks();
  const highest = highestMountains(12);
  const groups = mountainsByContinentGroups();

  const faqs = [
    { q: p("hubFaqQ1"), a: p("hubFaqA1", { count: MOUNTAIN_COUNT }) },
    { q: p("hubFaqQ2"), a: p("hubFaqA2") },
    { q: p("hubFaqQ3"), a: p("hubFaqA3") },
  ];
  const ld = jsonLdScript([
    trailLd([
      { name: ps(lang, "common.weatherForecast"), url: prefix || "/" },
      { name: p("breadcrumb"), url: path },
    ]),
    webPageLd({ path, name: p("hubH1"), dateModified: new Date().toISOString(), inLanguage: bcp }),
    faqLd(faqs),
  ]);

  const Chip = ({ href, label }: { href: string; label: string }) => (
    <Link href={href} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">{label}</Link>
  );

  return (
    <div dir={isRtlLang(lang) ? "rtl" : "ltr"} className="space-y-5 pb-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />

      <nav className="text-xs text-ink-dim" aria-label={ps(lang, "common.breadcrumb")}>
        <Link href={prefix || "/"} className="transition hover:text-ink">{ps(lang, "common.weatherForecast")}</Link>
        <span className="mx-1.5 opacity-40">/</span>
        <span className="text-ink-soft">{p("breadcrumb")}</span>
      </nav>

      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{p("hubH1")}</h1>
        <p className="mt-2 max-w-3xl text-sm text-ink-soft">{p("hubLead", { count: MOUNTAIN_COUNT })}</p>
      </header>

      {/* National highpoints */}
      <section className="rounded-3xl glass p-5">
        <h2 className="text-sm font-semibold text-ink">{p("hubNational")}</h2>
        <p className="mb-3 mt-0.5 text-[12px] text-ink-dim">{p("hubNationalNote")}</p>
        <div className="flex flex-wrap gap-2">
          {national.map((mt) => (
            <Chip key={mt.slug} href={`${prefix}/mountains/${mt.slug}`} label={`${localizedMountainName(mt.slug, mt.name, lang)} · ${localizedCountry(mt.countryCode, lang, countryName(mt.countryCode))} · ${m(mt.summitM)}`} />
          ))}
        </div>
      </section>

      {/* Highest summits */}
      <section className="rounded-3xl glass p-5">
        <h2 className="text-sm font-semibold text-ink">{p("hubHighest")}</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {highest.map((mt) => (
            <Chip key={mt.slug} href={`${prefix}/mountains/${mt.slug}`} label={`${localizedMountainName(mt.slug, mt.name, lang)} · ${m(mt.summitM)}`} />
          ))}
        </div>
      </section>

      <AdInArticle />

      {/* By continent */}
      {groups.map((g) => (
        <section key={g.continent} className="rounded-3xl glass p-5">
          <h2 className="text-sm font-semibold text-ink">{p(`continent.${CONTINENT_KEY[g.continent] ?? "europe"}`)}</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {g.peaks.map((mt) => (
              <Chip key={mt.slug} href={`${prefix}/mountains/${mt.slug}`} label={`${localizedMountainName(mt.slug, mt.name, lang)} · ${m(mt.summitM)}`} />
            ))}
          </div>
        </section>
      ))}

      <FaqList faqs={faqs} lang={lang} />
      <AdBanner />
      <AdMobileBanner />
      <p className="px-1 text-[11px] leading-relaxed text-ink-dim">{p("source")}</p>
    </div>
  );
}
