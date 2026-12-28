"use client";

import { useHydrated } from "@/lib/use-hydrated";
import { useT, useLocale } from "@/lib/i18n";
import { useRouteDict } from "@/components/i18n/RouteDictProvider";
import { useLocation } from "@/lib/location-context";
import { localizedCity, usePlaceNames } from "@/lib/place-i18n-client";
import { usePathname } from "next/navigation";
import { ViewTitle } from "./ViewTitle";
import { viewIconFor } from "./nav-items";

/**
 * Localized hub heading, rendered as the shared view header (ViewTitle: the city page's plain H1
 * with the view's menu tile in front), so every hub landing page reads as one visual family with
 * the weather page. A small client component so the surrounding route files can stay server
 * components while their headings still read from the i18n table. `lang` (optional):
 * SSR-localizes for the /<lang>/<view> routes (the client `useT` resolves to English during SSR —
 * see ViewIntro). `view` (optional): picks the header tile; unset → resolved from the path.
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
  // Die Ortsnamen kommen aus der nach Sprache geschnittenen Scheibe (siehe place-i18n-client):
  // dieser Haken zeichnet neu, sobald sie liegt. Ohne ihn bliebe der lateinische Name stehen.
  usePlaceNames();
  const { place } = useLocation();
  const mounted = useHydrated();
  const tr = (k: string) => (propLang ? tRoute(k) : t(k));
  const placeName = withPlace && mounted && place?.name ? localizedCity(place.name, code, place.countryCode) : null;
  // Das Symbol kommt aus dem Pfad, nicht aus einer Aufrufstelle: 31 Routen rendern diesen Kopf,
  // und nur sechs reichten je einen `view` herein. Der Pfad ist immer da und waehlt ueber
  // viewIconFor genau die Menue-Kachel der Ansicht (/de/hourly-weather → Uhr, Ton der Gruppe).
  // Der Pfad geht VOR `view`: /climate reicht view="climate-risk" (fuer das alte Farbthema)
  // herein, sein Menue-Symbol ist aber das Saeulendiagramm von /climate.
  const pathname = usePathname() ?? "";
  const iconKey = viewIconFor(pathname) ? pathname : view;
  // Auf dem Telefon steht der Ort in einer EIGENEN Zeile, ohne Mittelpunkt: als eine
  // nowrap-Einheit " · Marburg an der Lahn" brach er als Ganzes um und die neue Zeile begann
  // mit "·" (live 12.09.2026). Ab sm teilen sich Titel und Ort wieder die Zeile.
  // `whitespace-nowrap` ab sm: der Mittelpunkt gehoert zum Ort, nicht zum Titel davor.
  const title = (
    <>
      {tr(titleKey)}
      {placeName && (
        <span className="block text-ink-soft sm:inline sm:whitespace-nowrap">
          <span className="hidden sm:inline"> · </span>
          {placeName}
        </span>
      )}
    </>
  );
  // Seit 22.09.2026 derselbe Kopf wie auf der Wetterseite und in `ViewHero` (siehe ViewTitle):
  // keine Glaskarte ab `sm` mehr, kein Farbverlauf je Ansicht. Den Kartenrahmen hatte das
  // Telefon schon am 31.08.2026 verloren (201 px Karte, der erste Messwert erst bei 511 px) —
  // jetzt gilt dasselbe auf jeder Breite, und die Ansicht wird am Menue-Symbol erkannt.
  return <ViewTitle view={iconKey} title={title} summary={tr(descKey)} className={className} />;
}
