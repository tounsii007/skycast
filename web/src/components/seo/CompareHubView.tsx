"use client";

import { CityPicker } from "./CityPicker";
import { statusCopy } from "@/lib/status-copy";
import { IconTile } from "@/components/ui/IconTile";
import { ViewTitle } from "@/components/shell/ViewTitle";
import { useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeftRight, CalendarCheck, CalendarDays, CloudRain, Droplets, Sun, Thermometer, type LucideIcon } from "lucide-react";
import { HoverArrow } from "@/components/ui/HoverArrow";
import { useLocale } from "@/lib/i18n";
import { localePath } from "@/lib/seo-url";
import { useLocation, PLACE_KEY } from "@/lib/location-context";
import { localizedCity } from "@/lib/place-i18n";
import { slugify, countrySlugFromCode } from "@/lib/slug";
import { stableHash } from "@/lib/seo/stable-hash";
import { hubStrings } from "@/lib/seo/hub-i18n";
import { seoDict, type PageLang } from "@/lib/seo/i18n-seo";
import { COMPARE_GROUPS, hubPairSlug } from "@/lib/seo/compare-showcase";
import { Flag } from "@/components/ui/Flag";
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
export function CompareHubView({ lang, featured }: { lang?: string; featured?: ReactNode } = {}) {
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
    // Der Partner haengt am eigenen Ort, nicht an der Mitte der Liste.
    //
    // Hier stand `pool[Math.floor(pool.length / 2)]` — eine feste Stelle in einer festen Liste,
    // also fuer JEDEN Besucher dieselbe Stadt (Lissabon, bzw. Amsterdam fuer die ersten fuenf der
    // Liste selbst). Der Knopf verspricht „vergleiche deine Stadt mit einem beliebten Reiseziel"
    // und lieferte zehntausendfach dasselbe Ziel. Ein stabiler Streuwert ueber den eigenen Ort
    // streut die Ziele ueber die ganze Liste und bleibt fuer denselben Ort derselbe — die
    // entstehende URL ist teilbar und der Zurueck-Knopf fuehrt dorthin, wo man war.
    const [cn, cc] = pool[stableHash(mine) % pool.length] ?? ["Paris", "FR"];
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

      {/* Das Werkzeug der Seite. Zwischen den beiden Feldern steht derselbe Tauschknopf wie auf
          der Vergleichsseite selbst — wer die Reihenfolge aendern will, soll nicht zweimal suchen
          muessen —, und der Vergleichsknopf traegt einen Pfeil, weil er die Seite verlaesst.
          `relative z-20`: die Suchliste der Felder ist `absolute z-40`, und dieser z-Index zaehlt
          nur INNERHALB des Stapelkontexts dieser Karte; ohne das Anheben verdeckt die naechste
          Karte die Treffer, die ueber den unteren Rand hinausragen (vgl. CompareView). */}
      <section className="relative z-20 grid gap-3 rounded-3xl glass p-4 sm:grid-cols-[1fr_auto_1fr_auto]" aria-label={t("cmp.h1")}>
        <CityPicker label={first ? localizedCity(first.name, code, first.countryCode) : statusCopy(code).choosePlace + " · 1"} flagCode={first?.countryCode} onSelect={setFirst} />
        <button
          type="button"
          onClick={() => { const f = first; setFirst(second); setSecond(f); }}
          disabled={!first && !second}
          aria-label={`${first ? localizedCity(first.name, code, first.countryCode) : "1"} ⇄ ${second ? localizedCity(second.name, code, second.countryCode) : "2"}`}
          className="group mx-auto grid size-9 shrink-0 cursor-pointer select-none place-items-center self-center rounded-full bg-veil text-ink-dim outline-none transition hover:bg-veil-strong hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/60 active:scale-90 disabled:pointer-events-none disabled:opacity-40"
        >
          <ArrowLeftRight className="size-4 transition-transform duration-300 group-hover:rotate-180" aria-hidden="true" />
        </button>
        <CityPicker label={second ? localizedCity(second.name, code, second.countryCode) : statusCopy(code).choosePlace + " · 2"} flagCode={second?.countryCode} onSelect={setSecond} />
        <button type="button" disabled={!first || !second || first.id === second.id} className="group inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-brand px-4 font-medium text-on-brand transition hover:brightness-110 disabled:opacity-50 disabled:hover:brightness-100" onClick={() => {
          if (first && second) router.push(localePath(`/weather-compare/${tokenFor(first.name, first.countryCode)}-vs-${tokenFor(second.name, second.countryCode)}`, code));
        }}>
          {t("cmp.crumb")}
          <HoverArrow className="hover-arrow" />
        </button>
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

      {/* Ein echter Vergleich, bevor die Seite erklaert, was ein Vergleich ist. Der Baustein ist
          eine SERVER-Komponente und kommt deshalb als Kind herein — er liest den Ortsspeicher und
          holt die Werte eines kuratierten Paares; faellt eines davon aus, steht hier nichts. */}
      {featured}

      <AdBanner />
      <AdMobileBanner />

      {/* What you can compare */}
      <section className="rounded-3xl glass p-5" aria-labelledby="compare-hub-view-cmp-what-title">
        <h2 id="compare-hub-view-cmp-what-title" className="text-sm font-semibold text-ink">{t("cmp.whatTitle")}</h2>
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
              {g.pairs.map((p) => {
                // Die Flagge steht nur, wo sie zwei LAENDER unterscheidet. „Berlin vs Muenchen"
                // zweimal dieselbe Fahne voranzustellen ist kein Hinweis, sondern Geraeusch —
                // dieselbe Regel wie bei den Nachbarstraenden (v1.36.30). Damit traegt die Reihe
                // nebenbei die Auskunft, die ihre Ueberschrift behauptet: die Staedteduelle sind
                // inlaendisch, die Hauptstaedte stehen gegeneinander ueber Grenzen.
                const cross = p.aCc !== p.bCc;
                return (
                  <Link key={p.slug} href={localePath(`/weather-compare/${hubPairSlug(p)}`, code)} className="group chip-icon">
                    {cross && <Flag code={p.aCc} className="text-sm" />}
                    {localizedCity(p.a, code, p.aCc)} <span className="text-ink-dim">vs</span>
                    {cross && <Flag code={p.bCc} className="text-sm" />}
                    {localizedCity(p.b, code, p.bCc)}
                    <HoverArrow className="hover-arrow" />
                  </Link>
                );
              })}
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
