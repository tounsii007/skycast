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
 * Vorhersage, die ohnehin schon da ist — sie koennen also SOFORT stehen, auf der Ortsseite
 * sogar serverseitig gerendert (`initial`). Die amtlichen Warnungen brauchen einen Abruf; sie
 * kommen nach und werden ueber `mergeAlerts` eingemischt, das je Warnart genau einen Eintrag
 * stehen laesst (sonst stuende dieselbe Gewitterlage zweimal in der Karte — der Befund vom
 * 31.08.2026, siehe AlertsCard).
 *
 * Erst dann kann ein Eintrag ROT werden: `tierOf` deckelt jede abgeleitete Meldung bei Orange.
 * Die Reihenfolge ist also nicht nur schneller, sie ist auch richtig — was sofort steht, ist
 * das, was wir selbst gerechnet haben, und es gibt sich nicht als amtlich aus.
 */
import { useEffect, useMemo, useState } from "react";
import { deriveAlerts, mergeAlerts, type WeatherAlert as AlertModel } from "@/lib/alerts";
import { fetchOfficialWarnings } from "@/lib/warnings";
import { useLocationGate } from "@/lib/location-gate";
import { WeatherAlertBanner, type AlertBannerItem, type AlertTier } from "./WeatherAlertBanner";
import type { Forecast, GeoPlace, UnitSystem, AirQuality } from "@/lib/types";

interface Props {
  place: GeoPlace;
  forecast: Forecast | null;
  air?: AirQuality | null;
  units?: UnitSystem;
  /** Lokalisierte Nachschlagefunktion — `t()` auf dem Client, `tstr(lang, …)` auf dem Server. */
  t: (key: string) => string;
  /** Die Sprache fuer den Warnungsabruf (die amtlichen Texte kommen lokalisiert). */
  lang: string;
  /** "Wetterwarnung" — die Ueberschrift. */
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
    // fehlende Angabe darf nie zu Rot fuehren.
    derived: a.derived ?? !a.source,
    source: a.source,
    icon: a.icon,
  }));
}

export function WeatherAlerts({ place, forecast, air, units = "metric", t, lang, label, tierLabels, moreHref, moreLabel }: Props) {
  const [official, setOfficial] = useState<AlertModel[]>([]);
  // Nie fuer den Platzhalterort abrufen — erst wenn der echte Ort feststeht.
  const deferred = useLocationGate(place.latitude, place.longitude);

  useEffect(() => {
    if (deferred) return;
    const ctrl = new AbortController();
    // `true`: die abgeleiteten Meldungen rechnet dieses Bauteil selbst, das Backend braucht
    // seinen Weg dafuer nicht zu gehen.
    fetchOfficialWarnings(place, lang, ctrl.signal, true)
      .then(setOfficial)
      .catch(() => setOfficial([]));
    return () => ctrl.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [place.id, place.latitude, place.longitude, lang, deferred]);

  // useMemo, weil deriveAlerts die ganze Stundenreihe mehrfach durchlaeuft (Gewitter, Regen,
  // Boeen, Hitze, Kaelte, UV) und dieses Bauteil bei jedem Vorhersage-Tick neu rendert.
  const items = useMemo(() => {
    if (!forecast) return [];
    return toItems(mergeAlerts(official, deriveAlerts(forecast, air, t, units)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [forecast, official, air, units]);

  if (items.length === 0) return null;

  return (
    <>
      {/*
        Die Ansage laeuft ueber einen EIGENEN, knappen Live-Bereich, nicht ueber den Kasten.
        Eine ganze Region als `aria-live` zu setzen heisst, bei jedem Neuzeichnen den ganzen
        Kasten vorgelesen zu bekommen — und die Vorhersagezahlen ticken staendig, waehrend
        dieselbe Warnung steht. Der Text haengt deshalb an der Warnungs-SIGNATUR, nicht an der
        Renderzahl. `assertive`, weil eine Unwetterwarnung unterbrechen darf.
      */}
      <div className="sr-only" role="alert" aria-live="assertive">
        {`${label}: ${items[0].title}`}
      </div>
      <WeatherAlertBanner label={label} items={items} tierLabels={tierLabels} moreHref={moreHref} moreLabel={moreLabel} />
    </>
  );
}
