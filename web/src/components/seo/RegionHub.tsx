// Locale-aware region (admin1) hub — /weather/<country>/<region> (e.g. germany/
// hesse) and its /<lang>/ variant. A navigational hub (city list + localized lead),
// so no live fetch. Rendered by the (localized) weather route when the 2nd path
// segment is a region rather than a city.
import Link from "next/link";
import { countryName, cityPath } from "@/lib/seo/place-format";
import { citiesInRegion, type ResolvedRegion } from "@/lib/db/seo";
import { getBriefsSparse } from "@/lib/forecast-server";
import { cachedJson, RANK_BRIEFS_TTL } from "@/lib/server/kv-cache";
import { RegionCities } from "@/components/seo/RegionCities";
import { localizedCountry, localizedRegion } from "@/lib/place-i18n";
import { trailLd, itemListLd, webPageLd, faqLd, jsonLdScript } from "@/lib/seo/jsonld";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { BCP47, isRtlLang, type PageLang } from "@/lib/seo/i18n-seo";
import { SetPagePlace } from "@/components/seo/SetPagePlace";
import { FaqList } from "@/components/seo/FaqList";
import { FreshnessNote } from "@/components/seo/FreshnessNote";
import { nlRegionCopy } from "@/lib/seo/nl-region-copy";
import { esRegionCopy } from "@/lib/seo/es-region-copy";

export async function RegionHub({ region, lang }: { region: ResolvedRegion; lang: PageLang }) {
  // Localize the COUNTRY name for the page language (breadcrumb + H1 + FAQ) — it was the
  // English countryName even on /<lang>/ routes, mixing e.g. German copy with "Germany".
  // The admin1 region NAME stays as resolved (no localized admin1 table yet).
  const country = localizedCountry(region.countryCode, lang, countryName(region.countryCode));
  const cities = await citiesInRegion(region.countryCode, region.regionSlug, 80);
  const prefix = lang === "en" ? "" : `/${lang}`;

  // Live-Tageshoechstwerte fuer die Sortierungen "waermste" / "kaelteste". In Redis geteilt
  // zwischenspeichern (30 min), damit nicht jede Sprachfassung derselben Region denselben Abruf
  // ausloest — die 34 Varianten teilen sich einen Schluessel. Ohne Werte blendet das Raster die
  // beiden Temperatur-Knoepfe aus, statt eine Sortierung nach Nichts anzubieten.
  const briefs = await cachedJson(
    `grid:region:${region.countryCode}:${region.regionSlug}:${cities.length}`,
    RANK_BRIEFS_TTL,
    () => getBriefsSparse(cities.map((c) => ({ lat: c.lat, lon: c.lon }))),
  );
  const temps: Record<string, { min: number; max: number }> = {};
  cities.forEach((c, i) => {
    const b = briefs[i];
    if (b && Number.isFinite(b.temperature)) {
      temps[`${c.lat},${c.lon}`] = { min: b.temperature, max: b.temperature };
    }
  });
  // The REGION name is English in the place store just like the country name was, so the
  // localized hub read "Top-Städte in Bavaria". Localize it for every rendered string.
  const regionLoc = localizedRegion(region.regionName, lang, region.countryCode);
  // Nederlandse alinea voor de acht Nederlandse provinciehubs (lib/seo/nl-region-copy). Deze
  // pagina zette tot nu toe alleen de gedeelde `region.metaDesc` onder de H1, en die zin is
  // voor elke regio ter wereld dezelfde op twee ingevulde namen na. Undefined overal elders.
  const nlContext = nlRegionCopy(region.regionSlug, lang, region.countryCode, regionLoc);
  // Spanischer Absatz fuer die dreizehn spanischen Gemeinschaftshubs (lib/seo/es-region-copy).
  // Dieselbe Stelle, dieselbe Form, dasselbe zweiteilige Tor — und zwei Schichten koennen sich
  // nicht ins Gehege kommen: die niederlaendische verlangt Land NL, die spanische Land ES.
  const esContext = esRegionCopy(region.regionSlug, lang, region.countryCode, regionLoc);
  const vars = { region: regionLoc, country };
  const regionPath = `${prefix}/weather/${region.countrySlug}/${region.regionSlug}`;
  const faqs = [1, 2, 3].map((n) => ({ q: ps(lang, `region.faqQ${n}`, vars), a: ps(lang, `region.faqA${n}`, vars) }));
  const ld = jsonLdScript([
    trailLd([
      { name: ps(lang, "common.weatherForecast"), url: prefix || "/" },
      { name: country, url: `${prefix}/country/${region.countrySlug}` },
      { name: regionLoc, url: regionPath },
    ]),
    itemListLd(`Cities in ${region.regionName}`, cities.map((c) => ({ name: c.name, url: cityPath(c) })), prefix),
    // WebPage node with an honest dateModified — the region hub previously shipped only
    // Breadcrumb + ItemList (no WebPage/freshness signal).
    webPageLd({ path: regionPath, name: ps(lang, "region.h1", vars), description: ps(lang, "region.metaDesc", vars), dateModified: new Date().toISOString(), inLanguage: BCP47[lang] }),
    faqLd(faqs),
  ]);

  return (
    <div dir={isRtlLang(lang) ? "rtl" : "ltr"} className="space-y-4 pb-6">
      <SetPagePlace name={regionLoc} countryCode={region.countryCode} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />
      <nav className="text-xs text-ink-dim" aria-label={ps(lang, "common.breadcrumb")}>
        <Link href={prefix || "/"} className="crumb-link">{ps(lang, "common.weatherForecast")}</Link>
        <span className="mx-1.5">/</span>
        <Link href={`${prefix}/country/${region.countrySlug}`} className="crumb-link">{country}</Link>
        <span className="mx-1.5">/</span>
        <span className="text-ink-soft">{regionLoc}</span>
      </nav>

      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-ink text-balance hyphens-auto break-words sm:text-3xl">{ps(lang, "region.h1", vars)}</h1>
        <p className="mt-2 text-sm text-ink-soft">{ps(lang, "region.metaDesc", vars)}</p>
        {nlContext && <p className="mt-2 max-w-[75ch] text-sm leading-relaxed text-ink-soft">{nlContext}</p>}
        {esContext && <p className="mt-2 max-w-[75ch] text-sm leading-relaxed text-ink-soft">{esContext}</p>}
      </header>

      <section className="rounded-3xl glass p-5" aria-labelledby="region-hub-cities">
        <h2 id="region-hub-cities" className="text-sm font-semibold text-ink">{ps(lang, "region.cities", vars)}</h2>
        {/* Suche + Sortierung laufen im Browser ueber die hier vollstaendig gerenderte Liste.
            Die Pfade werden SERVERSEITIG berechnet, damit die Client-Komponente weder den
            Ortsdatensatz noch die Slug-Logik importieren muss. */}
        <div className="mt-3">
          <RegionCities
            cities={cities.map((c) => ({ name: c.name, path: cityPath(c), lat: c.lat, lon: c.lon, pop: c.pop }))}
            temps={temps}
            prefix={prefix}
            cc={region.countryCode}
          />
        </div>
      </section>
      {/* FAQ — crawlable Q&A matching the faqLd() above; a Rich-Result the hub lacked. */}
      <FaqList faqs={faqs} lang={lang} />
      <FreshnessNote lang={lang} />
    </div>
  );
}
