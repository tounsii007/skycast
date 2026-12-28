"use client";

/**
 * DIE WARNUNGEN UEBER DER SEITE (§28) — der Zubringer fuer WeatherAlertBanner.
 *
 * §28 verlangt die Warnung "direkt nach Hero oder nach Hourly Forecast prominent". Bis hierher
 * stand sie auf beiden Flaechen woanders: auf der Uebersicht in der Seitenspalte (auf dem
 * Telefon also weit unten, weil die Spalte dort hinter der Hauptspalte kommt) und auf der
 * Ortsseite ganz am Ende, in CityLiveCards.
 *
 * ZWEI QUELLEN, IN ZWEI SCHRITTEN. Die abgeleiteten Meldungen rechnet `deriveAlerts` aus der
 * Vorhersage, die ohnehin schon da ist — sie kommen fertig als `initial` herein und stehen
 * damit SOFORT, auf der Ortsseite serverseitig gerendert. Die amtlichen Warnungen brauchen
 * einen Abruf; sie kommen nach und werden ueber `mergeAlerts` eingemischt, das je Warnart
 * genau einen Eintrag stehen laesst (sonst stuende dieselbe Gewitterlage zweimal in der Karte
 * — der Befund vom 31.08.2026, siehe AlertsCard).
 *
 * KEINE FUNKTION ALS EIGENSCHAFT, und das ist hier kein Stilpunkt, sondern die Korrektur eines
 * Fehlers, der die ganze Ortsseite geworfen hat. Die erste Fassung nahm ein `t: (key) => string`
 * entgegen und rechnete `deriveAlerts` selbst. Auf der Ortsseite ist der Aufrufer aber eine
 * SERVER-Komponente, und React sagt dazu:
 *
 *     Functions cannot be passed directly to Client Components unless you explicitly expose
 *     it by marking it with "use server".
 *
 * Der Renderdurchlauf brach ab, die Fehlergrenze fing ihn auf — und die Seite antwortete
 * trotzdem mit HTTP 200, weshalb eine Statuspruefung nichts davon sah. Jetzt kommt alles
 * SERIALISIERBAR herein: fertige Meldungen, fertige Beschriftungen. Die amtlichen Warnungen
 * bringt die Route bereits lokalisiert mit (sie bekommt `lang`), also braucht dieses Bauteil
 * ueberhaupt keine Uebersetzungsfunktion.
 */
/**
 * DIE WARNUNGEN UEBER DER SEITE (§28) — der Zubringer fuer WeatherAlertBanner.
 *
 * §28 verlangt die Warnung "direkt nach Hero oder nach Hourly Forecast prominent". Bis hierher
 * stand sie auf beiden Flaechen woanders: auf der Uebersicht in der Seitenspalte (auf dem
 * Telefon also weit unten, weil die Spalte dort hinter der Hauptspalte kommt) und auf der
 * Ortsseite ganz am Ende, in CityLiveCards.
 *
 * ZWEI QUELLEN, IN ZWEI SCHRITTEN. Die abgeleiteten Meldungen rechnet `deriveAlerts` aus der
 * Vorhersage, die ohnehin schon da ist — sie kommen fertig als `initial` herein und stehen
 * damit SOFORT, auf der Ortsseite serverseitig gerendert. Die amtlichen Warnungen brauchen
 * einen Abruf; sie kommen nach und werden ueber `mergeAlerts` eingemischt, das je Warnart
 * genau einen Eintrag stehen laesst (sonst stuende dieselbe Gewitterlage zweimal in der Karte
 * — der Befund vom 31.08.2026, siehe AlertsCard).
 *
 * KEINE FUNKTION ALS EIGENSCHAFT, und das ist hier kein Stilpunkt, sondern die Korrektur eines
 * Fehlers, der die ganze Ortsseite geworfen hat. Die erste Fassung nahm ein `t: (key) => string`
 * entgegen und rechnete `deriveAlerts` selbst. Auf der Ortsseite ist der Aufrufer aber eine
 * SERVER-Komponente, und React sagt dazu:
 *
 *     Functions cannot be passed directly to Client Components unless you explicitly expose
 *     it by marking it with "use server".
 *
 * Der Renderdurchlauf brach ab, die Fehlergrenze fing ihn auf — und die Seite antwortete
 * trotzdem mit HTTP 200, weshalb eine Statuspruefung nichts davon sah. Jetzt kommt alles
 * SERIALISIERBAR herein: fertige Meldungen, fertige Beschriftungen. Die amtlichen Warnungen
 * bringt die Route bereits lokalisiert mit (sie bekommt `lang`), also braucht dieses Bauteil
 * ueberhaupt keine Uebersetzungsfunktion.
 */
import { useMemo } from "react";
import { mergeAlerts, type WeatherAlert as AlertModel } from "@/lib/alerts";
import { useOfficialWarnings } from "@/lib/use-official-warnings";
import { WarningStatus } from "@/components/weather/WarningStatus";

import { WeatherAlertBanner, type AlertBannerItem, type AlertTier } from "./WeatherAlertBanner";
import type { GeoPlace } from "@/lib/types";

interface Props {
  place: GeoPlace;
  /**
   * Die bereits abgeleiteten Meldungen — reine Objekte, keine Funktion.
   *
   * Die Ortsseite rechnet sie serverseitig (sie hat Vorhersage, Luftqualitaet und die volle
   * Sprachtabelle), die Uebersicht in ihrem eigenen Client-Zubringer.
   */
  initial: AlertModel[];
  /** Die Sprache fuer den Warnungsabruf — die amtlichen Texte kommen lokalisiert zurueck. */
  lang: string;
  /** "Unwetter" — die Ueberschrift. */
  label: string;
  /** Je Stufe ein Wort. */
  tierLabels: Record<AlertTier, string>;
  moreHref?: string;
  moreLabel?: string;
}

function toItems(alerts: AlertModel[]): AlertBannerItem[] {
  return alerts.map((a) => ({
    key: a.id,
    title: a.title,
    detail: a.detail,
    severity: a.severity,
    // `derived` ist im Modell optional; hier ist die Frage aber binaer, und die Vorgabe ist
    // die VORSICHTIGE: was sich nicht als amtlich ausweist, gilt als abgeleitet. Eine
    // fehlende Angabe darf nie zu Rot fuehren (§18/§28, siehe tierOf).
    derived: a.derived ?? !a.source,
    source: a.source,
    icon: a.icon,
  }));
}

export function WeatherAlerts({ place, initial, lang, label, tierLabels, moreHref, moreLabel }: Props) {
  const warningResult = useOfficialWarnings(place, lang);
  const official = warningResult.warnings;

  const items = useMemo(() => toItems(mergeAlerts(official, initial)), [official, initial]);

  if (items.length === 0) return <WarningStatus {...warningResult} lang={lang} onRetry={warningResult.retry} />;

  return (
    <>
      <WarningStatus {...warningResult} lang={lang} onRetry={warningResult.retry} />
      {/*
        Die Ansage laeuft ueber einen EIGENEN, knappen Live-Bereich, nicht ueber den Kasten.
        Eine ganze Region als `aria-live` zu setzen heisst, bei jedem Neuzeichnen den ganzen
        Kasten vorgelesen zu bekommen — und die Vorhersagezahlen ticken staendig, waehrend
        dieselbe Warnung steht. `assertive`, weil eine Unwetterwarnung unterbrechen darf.
      */}
      <div className="sr-only" role="alert" aria-live="assertive">
        {`${label}: ${items[0].title}`}
      </div>
      <WeatherAlertBanner label={label} items={items} tierLabels={tierLabels} moreHref={moreHref} moreLabel={moreLabel} />
    </>
  );
}
