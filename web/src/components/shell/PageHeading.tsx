"use client";

import { useHydrated } from "@/lib/use-hydrated";
import { useT, useLocale } from "@/lib/i18n";
import { useRouteDict } from "@/components/i18n/RouteDictProvider";
import { useLocation } from "@/lib/location-context";
import { localizedCity } from "@/lib/place-i18n";
import { tint } from "@/lib/colors";
import { viewTheme } from "@/lib/seo/view-theme";

/**
 * Localized hub heading, rendered as the shared modern gradient hero (glass card with the view's
 * signature colour glow + accent hairline), so every hub landing page reads as one visual family
 * with its per-city detail pages. A small client component so the surrounding route files can stay
 * server components while their headings still read from the i18n table. `lang` (optional):
 * SSR-localizes for the /<lang>/<view> routes (the client `useT` resolves to English during SSR —
 * see ViewIntro). `view` (optional): picks the signature colour theme; unset → neutral brand cyan.
 */
export function PageHeading({
  titleKey,
  descKey,
  className = "mb-4",
  lang: propLang,
  view,
  withPlace = false,
}: {
  titleKey: string;
  descKey: string;
  className?: string;
  lang?: string;
  view?: string;
  /** Append the visitor's current location to the H1 (e.g. "Flugwetter · Butzbach").
   *  Mount-gated so the SSR/first render stays the generic view title (stable canonical
   *  H1 for SEO + no hydration mismatch); the place is added client-side after mount. */
  withPlace?: boolean;
}) {
  const t = useT();
  const tRoute = useRouteDict();
  const { code } = useLocale();
  const { place } = useLocation();
  const mounted = useHydrated();
  const tr = (k: string) => (propLang ? tRoute(k) : t(k));
  const placeName = withPlace && mounted && place?.name ? localizedCity(place.name, code, place.countryCode) : null;
  const th = viewTheme(view ?? "");
  // Auf dem HANDY ohne Kartenrahmen — genau wie die Stadtseiten, die dort einen schlichten
  // <header> mit der H1 haben. Gemessen am 31.08.2026 bei 375x812: die Karte war 201 px hoch,
  // davon 40 px reine Polsterung plus Verlaufsflaechen, und der erste Messwert lag bei 511 px.
  // Auf der Stadtseite steht er bei 353 px, weil dort kein Kartenrahmen ueber den Daten liegt.
  // Ab sm bleibt die Karte unveraendert — dort war die Hoehe nie das Problem.
  //
  // Bewusst NICHT gemacht: die Beschreibung nach unten schieben (wie es die Stadtseite mit
  // ihrem Fliesstext tut). Der Text hier ist ein Untertitel von ~90 Zeichen und gehoert unter
  // den Titel; unter die Daten geschoben waere er ein Waisenkind. Und eine Kuerzung auf zwei
  // Zeilen mit Aufklapp-Knopf wurde ausprobiert und wieder verworfen: der Knopf kostete 28 px
  // und sparte 18 - sie machte die Karte hoeher, nicht niedriger.
  return (
    <header className={`relative overflow-hidden sm:rounded-3xl sm:glass sm:p-6 ${className}`}>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 hidden sm:block"
        style={{ background: `radial-gradient(120% 150% at 100% 0%, ${tint(th.to, 20)}, transparent 60%), linear-gradient(135deg, ${tint(th.from, 16)}, transparent 55%)` }}
      />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 hidden h-[3px] sm:block" style={{ background: `linear-gradient(90deg, ${th.from}, ${th.to})` }} />
      <div className="relative">
        {/* Vier Kleinigkeiten, die zusammen den Unterschied zwischen "passt" und "sitzt"
            ausmachen — und die auf 375 px sichtbar werden, nicht auf 1440:

            `text-balance` verteilt einen zweizeiligen Titel gleichmaessig auf beide Zeilen,
            statt die zweite mit einem einzelnen Wort zu belassen ("Stuendliche Vorhersage ·
            / Sofia"). `hyphens-auto` gibt dem Browser die Erlaubnis, deutsche Komposita zu
            trennen — ohne sie sprengt „Niederschlagswahrscheinlichkeit" jede schmale Spalte;
            die Sprache dafuer steht am <html>-Element der Route. `break-words` ist das Netz
            darunter, falls eine Sprache keine Trennmuster hat.

            Und der Ortsname bekommt `whitespace-nowrap`: der Mittelpunkt gehoert zu ihm, nicht
            zum Titel davor — ohne die Regel stand er am Zeilenende allein. */}
        <h1 className="text-2xl font-semibold tracking-tight text-ink text-balance hyphens-auto break-words sm:text-3xl">
          {tr(titleKey)}
          {/* Phones: the place on its own line, WITHOUT the middle dot. As one nowrap unit
              " · Marburg an der Lahn" wrapped whole and the new line began with "·"
              ("Stündliche Vorhersage / · Marburg an der Lahn", live 12.09.2026). From sm up
              the title and the place share a line again, joined by the dot. */}
          {placeName && (
            <span className="block text-ink-soft sm:inline sm:whitespace-nowrap">
              <span className="hidden sm:inline"> · </span>
              {placeName}
            </span>
          )}
        </h1>
        <p className="mt-1 text-sm leading-relaxed text-ink-soft text-pretty">{tr(descKey)}</p>
      </div>
    </header>
  );
}
