"use client";

// Compact FAQ for an interactive app-view, shown at the bottom of the page. Renders the
// shared, JS-free FaqList (answers open, question as h3). Heading reuses the existing
// ev.faqHeading key so no new coverage-gated string is introduced. Rendered outside any load
// gate so it is always present in the SSR HTML, which is all a non-rendering AI crawler gets.
//
// DIE FRAGEN KOMMEN SEIT DEM 12.10.2026 ALS PROP, nicht mehr aus einem Import — siehe
// ViewIntro.tsx und docs/pagespeed-plan-2026-10-12.md (B3/B13) fuer die Messung. Hier war der
// Umbau sogar rein mechanisch: JEDE Aufrufstelle uebergab schon ein `lang` (die lokalisierten
// Routen ihr eigenes, die un-praefixierten fest `"en"`), die FAQ war also nie clientseitig
// lokalisiert. Sie trug die ~34 Sprachen nur im Buendel mit.
import { useLocale } from "@/lib/i18n";
import { useRouteDict } from "@/components/i18n/RouteDictProvider";
import { FaqList } from "@/components/seo/FaqList";
import type { ViewFaqItem } from "@/lib/seo/view-seo-types";

// `items`: die serverseitig aufgeloeste Fassung (`viewFaqItems(view, lang)` in der Seite).
// `lang` (optional): wie in ViewIntro die serverseitig festgelegte Sprache.
export function ViewFaq({
  items,
  lang: propLang,
}: {
  view?: string;
  items: ViewFaqItem[];
  lang?: string;
}) {
  const { t, code } = useLocale();
  const tRoute = useRouteDict();
  if (!items.length) return null;
  const heading = propLang ? tRoute("ev.faqHeading") : t("ev.faqHeading");
  return (
    // mt-4 = der Kartenabstand der Wetterseite (space-y-4). Hier standen 40 px, die FAQ wirkte
    // wie ein neuer Seitenteil statt wie die naechste Karte (22.09.2026).
    <div className="mt-4">
      <FaqList faqs={items} lang={propLang ?? code} heading={heading} />
    </div>
  );
}
