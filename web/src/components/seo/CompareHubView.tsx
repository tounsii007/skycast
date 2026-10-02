"use client";

import { CityPicker } from "./CityPicker";
import { statusCopy } from "@/lib/status-copy";
import { IconTile } from "@/components/ui/IconTile";
import { ViewTitle } from "@/components/shell/ViewTitle";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CalendarCheck, CalendarDays, CloudRain, Droplets, Sun, Thermometer, type LucideIcon } from "lucide-react";
import { HoverArrow } from "@/components/ui/HoverArrow";
import { useLocale } from "@/lib/i18n";
import { localePath } from "@/lib/seo-url";
import { useLocation, PLACE_KEY } from "@/lib/location-context";
import { localizedCity } from "@/lib/place-i18n";
import { slugify, countrySlugFromCode } from "@/lib/slug";
import { hubStrings } from "@/lib/seo/hub-i18n";
import { seoDict, type PageLang } from "@/lib/seo/i18n-seo";
import { COMPARE_GROUPS } from "@/lib/seo/compare-showcase";
import { Breadcrumb } from "@/components/seo/Breadcrumb";
import { AdBanner, AdRectangle, AdMobileBanner } from "@/components/ads";
import type { GeoPlace } from "@/lib/types";
import { FaqList } from "@/components/seo/FaqList";
import { SuggestRow } from "@/components/ui/SuggestRow";
import { ExploreMore, ExploreGroup } from "@/components/seo/ExploreMore";

const EURO_CAPITALS: Array<[string, string]> = [
  ["Paris", "FR"], ["Rome", "IT"], ["Madrid", "ES"], ["Vienna", "AT"], ["Amsterdam", "NL"],
  ["Lisbon", "PT"], ["Prague", "CZ"], ["Athens", "GR"], ["Barcelona", "ES"], ["London", "GB"],
];
const tokenFor = (name: string, cc: string): string => {
  const city = slugify(name || "");
  const cs = countrySlugFromCode(cc || "");
  return cs && city ? `${cs}_${city}` : city;
};

const DIMS: Array<{ icon: LucideIcon; label: string; desc: string; accent: string }> = [
  { icon: Thermometer, label: "cmp.dimTemp", desc: "cmp.dimTempD", accent: "var(--color-hot)" },
  { icon: CloudRain, label: "cmp.dimPrecip", desc: "cmp.dimPrecipD", accent: "var(--color-azure)" },
  { icon: Sun, label: "cmp.dimSun", desc: "cmp.dimSunD", accent: "var(--color-mod)" },
  { icon: Droplets, label: "cmp.dimHumidity", desc: "cmp.dimHumidityD", accent: "var(--color-teal)" },
  { icon: CalendarCheck, label: "cmp.dimBestTime", desc: "cmp.dimBestTimeD", accent: "var(--color-accent)" },
  { icon: CalendarDays, label: "cmp.dimMonthly", desc: "cmp.dimMonthlyD", accent: "var(--color-cold)" },
];
const CAT_LABEL: Record<string, string> = { rivals: "cmp.catRivals", holiday: "cmp.catHoliday", capitals: "cmp.catCapitals" };

/** Client-localized compare hub (the bare /compare route). SSR renders EN (x-default,
 *  what crawlers index); the client localizes every label to the app language via
 *  hubStrings — the same pattern as /about. The JSON-LD is emitted server-side by the
 *  page. A "Compare my city" CTA starts a live comparison from the user's location. */
// `lang` (optional): the localized /<lang>/weather-compare hub passes it so the SSR H1, intro
// and pair list render in the route language (useLocale() returns "en" during SSR).
export function CompareHubView({ lang }: { lang?: string } = {}) {
  const loc = useLocale();
  const code = lang ?? loc.code;
  const { place } = useLocation();
  const router = useRouter();
  const t = hubStrings(code);
  const [busy, setBusy] = useState(false);
  const [first, setFirst] = useState<GeoPlace | null>(null);
  const [second, setSecond] = useState<GeoPlace | null>(null);

  const compareMyCity = () => {
    setBusy(true);
    let p: GeoPlace = place;
    try {
      const saved = localStorage.getItem(PLACE_KEY);
      if (saved) p = JSON.parse(saved) as GeoPlace;
    } catch { /* use context */ }
    const mine = tokenFor(p.name, p.countryCode);
    const pool = EURO_CAPITALS.filter(([n, cc]) => tokenFor(n, cc) !== mine);
    const [cn, cc] = pool[Math.floor(pool.length / 2)] ?? ["Paris", "FR"];
    // Both sides must be non-empty — a name that slugifies to nothing (non-Latin script) would
    // otherwise build "/weather-compare/-vs-…", which the server refuses. `mine` already falls
    // back to London below; the partner needs the same net.
    const partner = tokenFor(cn, cc) || "paris";
    // /compare has NO localized ([lang]) route — the detail page is a single canonical
    // surface. Route to the unprefixed /compare/<slug> so a non-English user's "compare my
    // city" click doesn't land on a /<lang>/compare 404.
    router.push(localePath(`/weather-compare/${mine || "london"}-vs-${partner}`, code));
  };

  return (
    <div className="space-y-4 pb-6">
      <Breadcrumb ariaLabel={seoDict(code as PageLang).breadcrumb} items={[
        { label: t("home"), href: "/" },
        { label: t("cmp.crumb") },
      ]} />

      {/* Derselbe Kopf wie jede Ansicht (ViewTitle: Menue-Symbol + h1, die h1 zuerst im DOM), 22.09.2026. */}
      <ViewTitle view="compare" title={t("cmp.h1")} summary={t("cmp.intro")} />

      <section className="grid gap-3 rounded-3xl glass p-4 sm:grid-cols-[1fr_1fr_auto]" aria-label={t("cmp.h1")}>
        <CityPicker label={first ? localizedCity(first.name, code, first.countryCode) : statusCopy(code).choosePlace + " · 1"} flagCode={first?.countryCode} onSelect={setFirst} />
        <CityPicker label={second ? localizedCity(second.name, code, second.countryCode) : statusCopy(code).choosePlace + " · 2"} flagCode={second?.countryCode} onSelect={setSecond} />
        <button type="button" disabled={!first || !second || first.id === second.id} className="min-h-11 rounded-xl bg-brand px-4 text-on-brand disabled:opacity-50" onClick={() => {
          if (first && second) router.push(localePath(`/weather-compare/${tokenFor(first.name, first.countryCode)}-vs-${tokenFor(second.name, second.countryCode)}`, code));
        }}>{t("cmp.crumb")}</button>
      </section>

      {/* Compare-your-location CTA */}
      <div className="flex flex-col items-start gap-3 rounded-3xl p-5 sm:flex-row sm:items-center sm:justify-between" style={{ background: "linear-gradient(135deg, color-mix(in srgb, var(--color-accent) 16%, transparent), color-mix(in srgb, var(--color-accent) 6%, transparent))", border: "1px solid color-mix(in srgb, var(--color-accent) 25%, transparent)" }}>
        <div>
          <h2 className="text-sm font-semibold text-ink">{t("cmp.ctaTitle")}</h2>
          <p className="mt-1 text-sm text-ink-soft">{t("cmp.ctaText")}</p>
        </div>
        <button type="button" onClick={compareMyCity} disabled={busy} className="shrink-0 rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-on-brand transition hover:brightness-110 disabled:opacity-60">
          {t("cmp.ctaBtn")}
        </button>
      </div>

      <AdBanner />
      <AdMobileBanner />

      {/* What you can compare */}
      <section className="rounded-3xl glass p-5" aria-label={t("cmp.whatTitle")}>
        <h2 className="text-sm font-semibold text-ink">{t("cmp.whatTitle")}</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {DIMS.map((d) => {
            const Icon = d.icon;
            return (
              <div key={d.label} className="rounded-2xl bg-veil p-4">
                <IconTile icon={Icon} color={d.accent} size="md" />
                <div className="mt-2.5 text-sm font-semibold text-ink">{t(d.label)}</div>
                <p className="mt-1 text-xs leading-relaxed text-ink-dim">{t(d.desc)}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Ad zone 2 — tablet/desktop rectangle between the dimensions and the popular list. */}
      <AdRectangle />

      {/* Second mobile unit — the tablet/desktop rectangle above is invisible on phones, so
          without this the page dropped from 3 units on desktop to 1 on mobile, where almost
          three quarters of the visits are. Placed between the listing and the FAQ, so it
          separates two sections instead of interrupting either. */}
      <AdMobileBanner />

      {/* Die drei Gruppen standen als DREI Glaskarten hintereinander, und ihre gemeinsame
          Ueberschrift "Top-Vergleiche" schwebte als einzige der Seite ohne Karte darueber.
          Jetzt dieselbe Karte wie am Fuss der Nebenansichten: eine Ueberschrift, darunter die
          drei benannten Zeilen mit Trennstrichen - zwei Rahmen weniger und die Ueberschrift
          dort, wo sie hingehoert. Die "Mehr"-Umschalter bleiben je Zeile, wo sie waren. */}
      <ExploreMore heading={t("cmp.popularTitle")}>
        {COMPARE_GROUPS.map((g) => (
          <ExploreGroup key={g.key} label={t(CAT_LABEL[g.key])} raw>
            <SuggestRow className="flex flex-wrap gap-2">
              {g.pairs.map((p) => (
                <Link key={p.slug} href={localePath(`/weather-compare/${p.slug}`, code)} className="group chip-icon">
                  {/* Two arguments is safe here because COMPARE_GROUPS is curated to major,
                      unambiguous cities (compare-showcase.ts says so in its header). Without a
                      country, localizedCity applies an exonym even when EXONYM_CC binds it to
                      another country — so a pair naming a city that exists twice needs its cc. */}
                  {localizedCity(p.a, code)} <span className="text-ink-dim">vs</span> {localizedCity(p.b, code)}
                  <HoverArrow className="hover-arrow" />
                </Link>
              ))}
            </SuggestRow>
          </ExploreGroup>
        ))}
      </ExploreMore>

      {/* FAQ */}
      <FaqList heading={t("cmp.faqTitle")} faqs={[1, 2, 3].map((n) => ({ q: t(`cmp.faqQ${n}`), a: t(`cmp.faqA${n}`) }))} />

      {/* Ad zone 3 — desktop-only before-footer leaderboard (the 3rd unit on large screens). */}
      <AdBanner visibilityClassName="hidden lg:block" />
    </div>
  );
}
