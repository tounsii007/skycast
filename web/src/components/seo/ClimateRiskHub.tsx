// Shared, localizable body of the /climate-risk hub — used by the English route and its /<lang>
// twin. Lists major world cities (the tier the per-city page resolves against, so every deep link
// resolves) plus the crawlable intro/FAQ/explore scaffolding, all in the route language.
import { ViewTitle } from "@/components/shell/ViewTitle";
import Link from "next/link";
import { topWorldCities } from "@/lib/db/seo";
import { countryName, citySlug } from "@/lib/seo/place-format";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { crt } from "@/lib/seo/climate-risk-i18n";
import { trailLd, itemListLd, webPageLd, jsonLdScript } from "@/lib/seo/jsonld";
import { tstr } from "@/lib/i18n-server";
import { BCP47 } from "@/lib/seo/i18n-seo";
import { SITE_URL } from "@/lib/site";
import { ViewIntro } from "@/components/seo/ViewIntro";
import { ViewMyPlace } from "@/components/seo/ViewMyPlace";
import { ViewFaq } from "@/components/seo/ViewFaq";
import { ViewExplore } from "@/components/seo/ViewExplore";
import { ViewJsonLd } from "@/components/seo/ViewJsonLd";
import { AdBanner, AdRectangle, AdMobileBanner } from "@/components/ads";
import { PLACE_GRID_COLS } from "@/lib/place-grid";
import { viewFaqItems, viewIntro } from "@/lib/seo/view-seo";

export async function ClimateRiskHub({ lang = "en" }: { lang?: string }) {
  const t = crt(lang);
  const prefix = lang && lang !== "en" && lang !== "en-US" ? `/${lang}` : "";
  const home = tstr(lang, "nav.home");
  const inLang = (BCP47 as Record<string, string>)[lang] ?? "en";

  const cities = (await topWorldCities(60)).map((c) => ({ name: c.name, slug: citySlug(c), cc: c.countryCode }));
  const ld = jsonLdScript([
    trailLd([{ name: home, url: `${prefix}/` }, { name: t.crumb, url: `${prefix}/climate-risk` }]),
    ...(cities.length ? [itemListLd(t.hubTitle, cities.map((d) => ({ name: `${d.name} — ${t.crumb}`, url: `${SITE_URL}${prefix}/climate-risk/${d.slug}` })))] : []),
    webPageLd({ path: `${prefix}/climate-risk`, name: t.hubTitle, description: t.hubMetaDesc, inLanguage: inLang }),
  ]);

  return (
    <div className="pb-6">
      <ViewJsonLd view="climate-risk" lang={lang} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />

      <nav className="mb-2 text-xs text-ink-dim" aria-label={tstr(lang, "lbl.breadcrumb")}>
        <Link href={`${prefix}/`} className="crumb-link">{home}</Link>
        <span className="mx-1.5">/</span>
        <span className="text-ink-soft">{t.crumb}</span>
      </nav>

      <ViewTitle view="climate-risk" title={t.hubTitle} summary={t.hubLead} />

      {/* Entry point for the visitor's OWN city. The hub lists only major world cities
          (Shanghai, Beijing, Shenzhen, Guangzhou, Kinshasa, Istanbul …), so a visitor elsewhere
          had no route to their own profile even though the page renders full data. Client-side:
          the target is per-visitor and noindex below the population gate, so it must not become
          an SSR crawl path. Bare-slug shape — /climate-risk/<city>, no country segment. */}
      <ViewMyPlace view="climate-risk" segment="climate-risk" shape="city" label={t.crumb} lang={lang} />

      <ViewIntro view="climate-risk" intro={viewIntro("climate-risk", lang)} lang={lang} />

      {cities.length > 0 && (
        <section className="mt-6" aria-labelledby="climate-risk-hub-cities">
          <h2 id="climate-risk-hub-cities" className="text-sm font-semibold text-ink">{t.hubCities}</h2>
          <ul className={`mt-3 grid ${PLACE_GRID_COLS} gap-x-4 gap-y-1.5`}>
            {cities.map((d) => (
              <li key={`${d.cc}/${d.slug}`}>
                {/* STADT OBEN, LAND DARUNTER — nicht beide in EINE Zeile. Sie standen als
                    `justify-between` nebeneinander und teilten sich den Eintrag. Gemessen am
                    24.09.2026 (npm run hub:audit) kuerzte das BEIDE, auf jeder Breite von 320 bis
                    1.280: "Neumarkt in der Oberpfalz" braucht 187 px und hatte 117,
                    "جمهورية أفريقيا الوسطى" braucht 188 und hatte 93. Zwei Namen koennen sich eine
                    250-px-Spalte nicht teilen; untereinander hat jeder die ganze Breite. Die Zeile
                    ist damit nebenbei ueber 40 px hoch — die Tastgroesse, die vorher eine eigene
                    `pointer-coarse`-Regel besorgen musste.
                    ZWEI ZEILEN JE TEIL, nicht `truncate`: eine japanische Schrift hat keine
                    Wortzwischenraeume, also endet `truncate` dort mitten im Wort —
                    "ガルミッシュ・パルテンキルヒェン" braucht 229 px und hat 215,
                    "セントビンセント及びグレナディーン諸島" braucht 232 (gemessen 24.09.2026 mit ja).
                    CJK bricht an jeder Stelle um, also kostet die zweite Zeile nur die Faelle,
                    die sie braucht. */}
                <Link href={`${prefix}/climate-risk/${d.slug}`} className="group flex flex-col rounded-lg px-1 py-1.5 transition hover:bg-veil">
                  <span className="line-clamp-2 hyphens-auto text-sm font-medium leading-tight text-ink group-hover:underline">{localizedCity(d.name, lang, d.cc)}</span>
                  <span className="line-clamp-2 text-xs leading-tight text-muted">{localizedCountry(d.cc, lang, countryName(d.cc))}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <AdBanner />
      <AdMobileBanner />
      <ViewFaq view="climate-risk" items={viewFaqItems("climate-risk", lang)} lang={lang} />
      <AdRectangle />
      <AdMobileBanner />
      <ViewExplore view="climate-risk" lang={lang} />
      <AdBanner visibilityClassName="hidden lg:block" />
    </div>
  );
}
