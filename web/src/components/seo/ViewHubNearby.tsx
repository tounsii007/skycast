// SERVER — die Huelle um HubNearbyCities: sie loest die beiden Beschriftungen in der Sprache der
// Seite auf und reicht nur Zeichenketten weiter.
//
// Warum eine Huelle: die Ueberschrift („Staedte in der Naehe") steht in der UI-Tabelle
// (lib/i18n-extra, 35 Sprachen) und die Wertbeschriftung in der Seiten-Tabelle
// (lib/seo/i18n-seo-pages, 34 Sprachen). Beide Nachschlagewerke sind server-only — der Block selbst
// ist ein Client und darf sie nicht importieren, und alles, was zwischen Server- und
// Client-Component wandert, muss serialisierbar sein. Zwei Strings sind das.
//
// Nebenwirkung, die gewollt ist: so landen weder Tabelle noch Schwelle im Browser-Buendel.
import { tstr } from "@/lib/i18n-server";
import { hubMetricLabel } from "@/lib/seo/hub-metric-label";
import { HubNearbyCities } from "@/components/seo/HubNearbyCities";
import { SEO_LANGS, type PageLang } from "@/lib/seo/i18n-seo";
import type { HubMetricView } from "@/lib/seo/hub-metrics";

export function ViewHubNearby({ view, lang: langProp }: { view: HubMetricView; lang?: string }) {
  const lang: PageLang = langProp && (SEO_LANGS as readonly string[]).includes(langProp) ? (langProp as PageLang) : "en";
  return (
    <HubNearbyCities
      view={view}
      lang={lang}
      title={tstr(lang, "sec.nearbyCities")}
      valueLabel={hubMetricLabel(view, lang)}
    />
  );
}
