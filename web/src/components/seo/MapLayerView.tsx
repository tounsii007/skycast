import type { Metadata } from "next";
import { tint } from "@/lib/colors";
import Link from "next/link";
import { ArrowRight, CloudRain, Cloudy, Thermometer, Wind, Zap } from "lucide-react";
import { SITE_URL } from "@/lib/site";
import { SEO_LANGS, BCP47, OG_LOCALE, seoDict, type PageLang } from "@/lib/seo/i18n-seo";
import { mapsStrings, hasMapsLocale } from "@/lib/seo/maps-i18n";
import { trailLd, webPageLd, faqLd, jsonLdScript } from "@/lib/seo/jsonld";
import { AdBanner, AdMobileBanner } from "@/components/ads";
import { Breadcrumb } from "@/components/seo/Breadcrumb";
import { MapLayerPreview } from "@/components/seo/MapLayerPreview";

/** STRUCTURAL layer data (no human copy — that lives in maps-i18n). `overlay` is
 *  the WeatherMap ?overlay= key the CTA deep-links to. */
const STRUCT: Record<string, { overlay: string; icon: typeof Wind; accent: string }> = {
  rain: { overlay: "precip", icon: CloudRain, accent: "#4aa3ff" },
  wind: { overlay: "wind", icon: Wind, accent: "#5ad1b3" },
  clouds: { overlay: "clouds", icon: Cloudy, accent: "#9aa6c4" },
  temperature: { overlay: "temp", icon: Thermometer, accent: "#ff8f6b" },
  lightning: { overlay: "precip", icon: Zap, accent: "#ffd24a" },
};

export function isMapLayer(layer: string): boolean {
  return Object.prototype.hasOwnProperty.call(STRUCT, layer);
}

/** Full localized <head> for a maps page. Bare route → lang "en" (x-default,
 *  un-prefixed canonical). A translated /<lang>/ route → self-canonical; an
 *  untranslated one falls back to the EN canonical so Google never indexes an
 *  English page under a foreign prefix. hreflang lists only TRANSLATED langs. */
export function mapLayerMetadata(layer: string, lang: string): Metadata {
  if (!isMapLayer(layer)) return { title: mapsStrings(hasMapsLocale(lang) ? lang : "en")("maps") };
  const t = mapsStrings(hasMapsLocale(lang) ? lang : "en");
  const title = t(`${layer}.title`);
  const description = t(`${layer}.desc`);
  const translated = lang !== "en" && hasMapsLocale(lang);
  const path = `/weather-maps/${layer}`;
  const canonical = translated ? `${SITE_URL}/${lang}${path}` : `${SITE_URL}${path}`;

  const languages: Record<string, string> = { "x-default": `${SITE_URL}${path}`, en: `${SITE_URL}${path}` };
  for (const l of SEO_LANGS) if (hasMapsLocale(l)) languages[l] = `${SITE_URL}/${l}${path}`;

  const ogLocale = OG_LOCALE[(translated ? lang : "en") as PageLang];
  // Branded social card via the shared /og/view route (localized headline).
  const ogImage = `${SITE_URL}/og/view?eyebrow=${encodeURIComponent(t("maps"))}&title=${encodeURIComponent(title)}`;
  const images = [{ url: ogImage, width: 1200, height: 630, alt: title }];
  return {
    title,
    description,
    alternates: { canonical, languages },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", type: "website", locale: ogLocale, images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export function MapLayerView({ layer, lang }: { layer: string; lang: string }) {
  const s = STRUCT[layer];
  const t = mapsStrings(hasMapsLocale(lang) ? lang : "en");
  const Icon = s.icon;
  const name = t(`${layer}.name`);
  const translated = lang !== "en" && hasMapsLocale(lang);
  const prefix = translated ? `/${lang}` : "";
  const mapHref = `${prefix}/weather-map?overlay=${s.overlay}`;

  const h1 = t(`${layer}.h1`);
  const desc = t(`${layer}.desc`);
  const blurb = t(`${layer}.blurb`);
  const features = [t(`${layer}.f1`), t(`${layer}.f2`), t(`${layer}.f3`)];
  const reads = [t(`${layer}.read1`), t(`${layer}.read2`), t(`${layer}.read3`)];

  // Standalone FAQ answers (never the intro text verbatim) so the FAQPage rich
  // snippet stays eligible and the page carries genuinely unique on-page depth.
  const faqs = [
    { q: t("faqShowsQ"), a: t(`${layer}.faqShowsA`) },
    { q: t("faqLiveQ"), a: t("faqLiveA") },
    { q: t("faqAccuracyQ", { name }), a: t("faqAccuracyA") },
    { q: t("faqUpdateQ"), a: t("faqUpdateA") },
  ];
  const inLang = translated ? BCP47[lang as PageLang] : "en";
  const ld = jsonLdScript([
    trailLd([{ name: t("home"), url: "/" }, { name: t("maps"), url: "/weather-map" }, { name: h1, url: `${prefix}/weather-maps/${layer}` }]),
    webPageLd({ path: `${prefix}/weather-maps/${layer}`, name: h1, dateModified: new Date().toISOString(), inLanguage: inLang }),
    faqLd(faqs),
  ]);

  return (
    <div className="space-y-5 pb-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />
      <Breadcrumb ariaLabel={seoDict(lang as PageLang).breadcrumb} items={[
        { label: t("home"), href: `${prefix}/` },
        { label: t("maps"), href: `${prefix}/weather-map` },
        { label: name },
      ]} />

      <header>
        <div className="flex items-center gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl" style={{ background: `${tint(s.accent, 12)}`, color: s.accent }}>
            <Icon className="size-6" aria-hidden="true" />
          </span>
          <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{h1}</h1>
        </div>
        <p className="mt-3 max-w-3xl text-sm text-ink-soft">{desc} {blurb}</p>
      </header>

      {/* Animated preview of the overlay + its colour-ramp legend, so the page shows the layer. */}
      <MapLayerPreview layer={layer} accent={s.accent} />

      <Link
        href={mapHref}
        className="group flex items-center justify-between gap-3 rounded-3xl p-5 text-ink transition duration-200 hover:-translate-y-0.5 hover:brightness-110"
        style={{ background: `linear-gradient(135deg, ${tint(s.accent, 16)}, ${tint(s.accent, 6)})`, border: `1px solid ${tint(s.accent, 25)}` }}
      >
        <span className="font-semibold">{t("openLive")}</span>
        <ArrowRight className="size-5 shrink-0 transition-transform duration-200 group-hover:translate-x-1 rtl:-scale-x-100" style={{ color: s.accent }} />
      </Link>

      {/* Ad placed BELOW the map card so the interactive map is never crowded. */}
      <AdBanner />
      <AdMobileBanner />

      <section className="grid gap-3 sm:grid-cols-3">
        {features.map((f, i) => (
          <div key={f} className="animate-rise rounded-3xl glass p-4 text-sm text-ink-soft transition duration-200 hover:-translate-y-0.5 hover:ring-1 hover:ring-white/10" style={{ animationDelay: `${i * 0.06}s` }}>
            <span className="mb-2 block size-1.5 rounded-full" style={{ background: s.accent, boxShadow: `0 0 8px ${s.accent}` }} />
            {f}
          </div>
        ))}
      </section>

      <section className="rounded-3xl glass p-5">
        <h2 className="text-sm font-semibold text-ink">{t("readTitle")}</h2>
        <p className="mt-1 text-sm text-ink-soft">{t("readIntro")}</p>
        <ul className="mt-3 space-y-2">
          {reads.map((r, i) => (
            <li key={i} className="flex gap-2.5 text-sm leading-relaxed text-ink-soft">
              <span className="mt-2 size-1.5 shrink-0 rounded-full" style={{ background: s.accent, boxShadow: `0 0 8px ${s.accent}` }} aria-hidden="true" />
              <span>{r}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-3xl glass p-5">
        <h2 className="text-sm font-semibold text-ink">{t("dataTitle")}</h2>
        <p className="mt-2 text-sm leading-relaxed text-ink-soft">{t("dataNote", { name })}</p>
      </section>

      <section className="rounded-3xl glass p-5" aria-label={t("faqTitle")}>
        <h2 className="text-sm font-semibold text-ink">{t("faqTitle")}</h2>
        <div className="mt-2 divide-y divide-white/[0.06]">
          {faqs.map((f, i) => (
            <details key={i} className="group py-3 first:pt-0 last:pb-0">
              <summary className="cursor-pointer list-none text-sm font-medium text-ink marker:hidden">{f.q}</summary>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="rounded-3xl glass p-5">
        <h2 className="text-sm font-semibold text-ink">{t("otherMaps")}</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {Object.keys(STRUCT).filter((k) => k !== layer).map((k) => (
            <Link key={k} href={`${prefix}/weather-maps/${k}`} className="inset-surface rounded-full px-3 py-1.5 text-xs capitalize text-ink-soft transition duration-200 hover:-translate-y-0.5 hover:bg-white/[0.06] hover:text-ink hover:ring-1 hover:ring-brand/30">{t(`${k}.name`)}</Link>
          ))}
        </div>
      </section>
    </div>
  );
}
