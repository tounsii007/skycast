"use client";


import Link from "next/link";
import { APP_VERSION_LABEL } from "@/lib/version";

/**
 * The footer's CLIENT half — and deliberately nothing else.
 *
 * Everything this renders arrives as already-resolved `[label, href]` pairs from the SERVER
 * half (SeoFooter). The only thing that genuinely needs the client is the ROTATION: which
 * slice of each pool is shown, re-picked on mount and on every route change so repeated
 * crawls surface more of the ~1.15M-page tree than a fixed slice ever could.
 *
 * WHY THE SPLIT EXISTS. This component used to be the whole footer, and it called
 * `hubStrings()`, `bestTimeStrings()`, `legalT()` and `localizedCity/Country()` to build its
 * labels. Those four helpers are thin functions over VERY fat per-language tables, and a
 * static import from a "use client" module drags the table into the client bundle of every
 * page that renders the footer — which is every page. Measured live on /weather/germany/berlin
 * (22.08.2026): 1.19 MB of compressed JS across 30 requests, of which the three largest chunks
 * were the beach-hub locale table (174 KB gz), the exonym table (163 KB gz) and the country-name
 * table (110 KB gz) — none of which a city weather page has any use for. The same three chunks
 * were served on /climate, /severe-weather and /airport-weather, because the footer is the same
 * everywhere.
 *
 * The labels are resolved for the ROUTE language, which is exactly what the SSR pass produced
 * before: `useLocale()` returns "en" until LocaleProvider resolves the visitor's language in a
 * layout effect, so the served markup was always route-language anyway. What changes is only
 * that a client-side language flip no longer re-labels the footer — and it no longer can happen
 * in practice, because LocaleRedirect and the proxy both move a visitor with an SEO language
 * onto that language's own route before this ever renders.
 */

export interface FooterLink {
  /** Visible, already-localized label. */
  l: string;
  /** Final href, already carrying the route's language prefix where one applies. */
  h: string;
}

export interface SeoFooterData {
  /** Column headings + the aria-label, resolved server-side. */
  titles: { cities: string; countries: string; explore: string };
  cities: FooterLink[];
  countries: FooterLink[];
  explore: FooterLink[];
  /** The thin legal/hub row under the columns — never rotated. */
  bottom: FooterLink[];
}

function Column({ title, children, wide = false }: { title: string; children: React.ReactNode; wide?: boolean }) {
  return (
    // `wide` (the Explore column): below the 3-col breakpoint it spans BOTH columns
    // and lays its links out in 2 sub-columns, so the footer reads as one balanced
    // block instead of a lopsided second tier with an empty cell beside it.
    <div className={wide ? "col-span-2 sm:col-span-1" : undefined}>
      <h2 className="text-[11px] font-semibold uppercase tracking-wide text-ink-dim">{title}</h2>
      <ul className={wide ? "mt-3 grid grid-cols-2 gap-x-5 gap-y-0.5 sm:block sm:space-y-0.5" : "mt-3 space-y-0.5"}>{children}</ul>
    </div>
  );
}

const FootLink = ({ href, label, className = "" }: { href: string; label: string; className?: string }) => (
  <li className={className}>
    {/* Subtle slide-on-hover for a modern footer feel (transform-only, no layout shift).
        `min-h-6` + senkrechte Polsterung: die Ortslinks massen 20 px Hoehe und waren damit
        die groesste Gruppe unter der 24x24-px-Grenze aus WCAG 2.2 (2.5.8) -- 62 von 180
        Bedienelementen der Seite, gemessen am 31.08.2026. Der Listenabstand darunter faellt
        im Gegenzug von 1.5 auf 0.5, damit die Fusszeile nicht laenger wird. */}
    <Link href={href} className="inline-flex min-h-6 min-w-6 items-center py-0.5 text-ink-soft transition duration-200 hover:translate-x-1 rtl:hover:-translate-x-1 hover:text-ink">{label}</Link>
  </li>
);


export function SeoFooterView({ data }: { data: SeoFooterData }) {

  // KEINE Rotation mehr. Sie ersetzte den Listenkopf nach dem Mounten durch einen zufaelligen
  // Ausschnitt — und beide Vorraete sind nach Bedeutung sortiert (London, New York, Paris,
  // Tokio … / US, DE, GB, FR …). Ergebnis war, dass die Fusszeile einem Leser Schanghai,
  // Mumbai, Rio und Auckland anbot statt der Orte, die er kennt. Der Rest des Vorrats bleibt
  // ueber /weather-cities und /weather-countries erreichbar; beide stehen eine Zeile tiefer.
  //
  // Und HALB so lang: dieselbe Zahl fuer alle drei Spalten, damit der Block ausgewogen bleibt.
  const colCount = Math.ceil(data.explore.length / 2);
  // Auf dem Telefon sind schon zwei Eintraege je Spalte genug — mehr liest dort niemand, und
  // die Fusszeile stand am Ende einer ohnehin langen Seite. Versteckt wird per CSS, NICHT durch
  // Weglassen: die Verweise bleiben im HTML und damit fuer einen Crawler sichtbar.
  const nurAbSm = (i: number) => (i < 2 ? "" : "hidden sm:block");

  return (
    <footer className="mt-8 border-t border-white/5 px-4 pb-28 pt-8 text-[13px] sm:px-6 sm:text-sm lg:pb-10" aria-label={data.titles.explore}>
      {/* Two compact columns on phones (was one long stack that pushed the page far past the
          bottom bar), three on ≥sm. */}
      <div className="mx-auto grid max-w-5xl grid-cols-2 gap-x-5 gap-y-6 sm:grid-cols-3 sm:gap-8">
        <Column title={data.titles.cities}>
          {data.cities.slice(0, colCount).map((x, i) => <FootLink key={x.h} href={x.h} label={x.l} className={nurAbSm(i)} />)}
        </Column>
        <Column title={data.titles.countries}>
          {data.countries.slice(0, colCount).map((x, i) => <FootLink key={x.h} href={x.h} label={x.l} className={nurAbSm(i)} />)}
        </Column>
        <Column title={data.titles.explore} wide>
          {data.explore.slice(0, colCount).map((x, i) => <FootLink key={x.h} href={x.h} label={x.l} className={nurAbSm(i)} />)}
        </Column>
      </div>
      <div className="mx-auto mt-8 flex max-w-5xl flex-wrap items-center gap-x-4 gap-y-1 border-t border-white/5 pt-4 text-xs text-ink-dim">
        {data.bottom.map((x) => (
          <Link key={x.h} href={x.h} className="inline-flex min-h-6 min-w-6 items-center py-0.5 transition duration-200 hover:translate-x-1 rtl:hover:-translate-x-1 hover:text-ink">{x.l}</Link>
        ))}
        {/* Fassungsnummer am Fuss JEDER Ansicht. Sie stand bisher nur in der Seitenleiste,
            und die ist unterhalb von lg ausgeblendet — auf Tablet und Handy war die
            laufende Fassung damit nirgends ablesbar, also genau dort nicht, wo man beim
            Melden eines Fehlers am ehesten danach gefragt wird. `lg:hidden`, weil die
            Seitenleiste sie ab lg schon fuehrt; zweimal auf einem Bildschirm waere
            Doppelung. Quelle bleibt lib/version.ts. */}
        <span className="ms-auto shrink-0 tabular-nums text-ink-dim lg:hidden">Weathervio {APP_VERSION_LABEL}</span>
      </div>
    </footer>
  );
}
