// Hub for the per-summit vertical: /mountains and its /<lang>/ twins. Server component.
// Lists the curated peaks — national highpoints, the highest summits, and by-continent groups —
// each linking to its /mountains/<slug> page. All copy localised via ps("…","summit.*").
import Link from "next/link";
import { Mountain as MountainIcon } from "lucide-react";
import { countryName } from "@/lib/seo/place-format";
import { localizedCountry } from "@/lib/place-i18n";
import { trailLd, webPageLd, faqLd, jsonLdScript } from "@/lib/seo/jsonld";
import { FaqList } from "@/components/seo/FaqList";
import { ViewHero } from "@/components/seo/ViewHero";
import { Flag } from "@/components/ui/Flag";
import { ElevationRanking } from "@/components/seo/ElevationRanking";
import { HubNearby } from "@/components/seo/HubNearby";
import { AdBanner, AdInArticle, AdMobileBanner } from "@/components/ads";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { BCP47, isRtlLang, type PageLang } from "@/lib/seo/i18n-seo";
import { ACCENTS } from "@/lib/colors";
import { fmtNum } from "@/lib/units";
import { nationalPeaks, highestMountains, mountainsByContinentGroups } from "@/lib/seo/mountains";
import { regionHubLinks } from "@/lib/seo/mountains-region";
import { localizedMountainName } from "@/lib/seo/mountains-l10n";
import { MOUNTAIN_COUNT } from "@/lib/mountains-data";

const CONTINENT_KEY: Record<string, string> = {
  Europe: "europe", Asia: "asia", "North America": "northAmerica", "South America": "southAmerica",
  Africa: "africa", Oceania: "oceania", Antarctica: "antarctica",
};

// Both of these are defined at module scope rather than inside the hub. A component created during
// render is a fresh type on every pass, so React tears the subtree down and rebuilds it instead of
// updating in place — pure waste here (neither closes over anything but its props), and the kind of
// thing that only shows up later as lost state or a dropped focus ring.

/** A peak chip: country flag + localized mountain name + a dim meta line (country/elevation). */
function PeakChip({ href, cc, name, meta }: { href: string; cc: string; name: string; meta: string }) {
  return (
    <Link
      href={href}
      className="group inset-surface flex items-center gap-2 rounded-full py-1.5 pe-3.5 ps-1.5 text-xs text-ink-soft transition duration-200 hover:-translate-y-0.5 hover:bg-veil hover:text-ink hover:ring-1 hover:ring-brand/30"
    >
      <span className="grid size-6 shrink-0 place-items-center overflow-hidden rounded-full bg-veil text-[13px] ring-1 ring-veil-strong transition group-hover:ring-brand/30">
        <Flag code={cc} />
      </span>
      <span className="font-medium">{name}</span>
      <span className="text-ink-dim">· {meta}</span>
    </Link>
  );
}

function SectionHead({ title, note }: { title: string; note?: string }) {
  return (
    <>
      <h2 className="flex items-center gap-2 text-sm font-semibold text-ink">
        <MountainIcon className="size-4" style={{ color: ACCENTS.info }} aria-hidden="true" />
        {title}
      </h2>
      {note && <p className="mb-3 mt-0.5 text-[12px] text-ink-dim">{note}</p>}
    </>
  );
}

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
    webPageLd({ path, name: p("hubH1"), description: p("hubMetaDesc"), dateModified: new Date().toISOString(), inLanguage: bcp }),
    faqLd(faqs),
  ]);

  return (
    <div dir={isRtlLang(lang) ? "rtl" : "ltr"} className="space-y-5 pb-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />

      <nav className="text-xs text-ink-dim" aria-label={ps(lang, "common.breadcrumb")}>
        <Link href={prefix || "/"} className="inline-flex min-h-6 items-center transition hover:text-ink">{ps(lang, "common.weatherForecast")}</Link>
        <span className="mx-1.5">/</span>
        <span className="text-ink-soft">{p("breadcrumb")}</span>
      </nav>

      <ViewHero view="summit" eyebrow={p("breadcrumb")} title={p("hubH1")} summary={p("hubLead", { count: MOUNTAIN_COUNT })} dir={isRtlLang(lang) ? "rtl" : "ltr"} />

      {/* ZUERST DIE ANTWORT, dann das Verzeichnis. Bis v1.24.13 begann diese Seite direkt
          mit dem Weltatlas darunter: sechs Kontinente und ueber sechzig Laender als Chips,
          aber kein Weg zu den Gipfeln in der Naehe (Befund vom 31.08.2026). Client-seitig,
          weil das Ergebnis am Besucher haengt und nicht an der URL — siehe HubNearby. */}
      <HubNearby kind="summit" lang={lang} title={p("nearby")} prefix={prefix} />

      {/* Explore by region — continent + country sub-hubs (internal links + discoverability) */}
      {(() => {
        const { continents, countries } = regionHubLinks(lang);
        return (
          <section className="rounded-3xl glass p-5">
            <SectionHead title={p("regionExplore")} />
            <p className="mb-3 mt-0.5 text-[11px] font-semibold uppercase tracking-wide text-ink-dim">{p("byContinent")}</p>
            <div className="flex flex-wrap gap-2">
              {continents.map((c) => (
                <Link key={c.slug} href={`${prefix}/mountains/continent/${c.slug}`} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:-translate-y-0.5 hover:bg-veil hover:text-ink hover:ring-1 hover:ring-brand/30">
                  {c.label} <span className="text-ink-dim">{fmtNum(c.count, bcp)}</span>
                </Link>
              ))}
            </div>
            <p className="mb-3 mt-4 text-[11px] font-semibold uppercase tracking-wide text-ink-dim">{p("byCountry")}</p>
            <div className="flex flex-wrap gap-2">
              {countries.map((c) => (
                <Link key={c.slug} href={`${prefix}/mountains/country/${c.slug}`} className="group inset-surface flex items-center gap-2 rounded-full py-1.5 pe-3 ps-1.5 text-xs text-ink-soft transition duration-200 hover:-translate-y-0.5 hover:bg-veil hover:text-ink hover:ring-1 hover:ring-brand/30">
                  <span className="grid size-6 shrink-0 place-items-center overflow-hidden rounded-full bg-veil text-[13px] ring-1 ring-veil-strong"><Flag code={c.cc} /></span>
                  {c.label} <span className="text-ink-dim">{fmtNum(c.count, bcp)}</span>
                </Link>
              ))}
            </div>
          </section>
        );
      })()}

      {/* National highpoints */}
      <section className="rounded-3xl glass p-5">
        <SectionHead title={p("hubNational")} note={p("hubNationalNote")} />
        <div className="flex flex-wrap gap-2">
          {national.map((mt) => (
            <PeakChip key={mt.slug} href={`${prefix}/mountains/${mt.slug}`} cc={mt.countryCode} name={localizedMountainName(mt.slug, mt.name, lang)} meta={`${localizedCountry(mt.countryCode, lang, countryName(mt.countryCode))} · ${m(mt.summitM)}`} />
          ))}
        </div>
      </section>

      {/* Highest summits — ranked by elevation with an altitude-tinted bar chart. */}
      <section className="rounded-3xl glass p-5">
        <SectionHead title={p("hubHighest")} />
        <ElevationRanking
          ariaLabel={p("hubHighest")}
          max={highest.length ? highest[0].summitM : 1}
          rows={highest.map((mt, i) => ({
            name: localizedMountainName(mt.slug, mt.name, lang),
            cc: mt.countryCode,
            elevM: mt.summitM,
            elevLabel: m(mt.summitM),
            href: `${prefix}/mountains/${mt.slug}`,
            rankLabel: fmtNum(i + 1, bcp),
          }))}
        />
      </section>

      <AdInArticle />

      {/* By continent */}
      {groups.map((g) => (
        <section key={g.continent} className="rounded-3xl glass p-5 [content-visibility:auto] [contain-intrinsic-size:auto_480px]">
          <SectionHead title={p(`continent.${CONTINENT_KEY[g.continent] ?? "europe"}`)} />
          <div className="mt-3 flex flex-wrap gap-2">
            {g.peaks.map((mt) => (
              <PeakChip key={mt.slug} href={`${prefix}/mountains/${mt.slug}`} cc={mt.countryCode} name={localizedMountainName(mt.slug, mt.name, lang)} meta={m(mt.summitM)} />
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
