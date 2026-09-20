"use client";

/**
 * Die Warnungen der Uebersicht — der Zubringer, der die Kontexte des Dashboards an das
 * gemeinsame Bauteil (components/weather/WeatherAlerts) reicht.
 *
 * Er existiert, damit HomeBody (eine SERVER-Komponente) den Kasten einhaengen kann, ohne
 * selbst `useForecastData`/`useLocation`/`useLocale` zu benutzen — das sind Haken, und die
 * gibt es nur im Client-Baum.
 *
 * Die Luftqualitaet fliesst mit ein: `deriveAlerts` macht aus einem AQI ab 200 eine Meldung,
 * und das ist auf der Uebersicht die einzige Stelle, an der sie oben steht.
 */
import { useForecastData } from "@/lib/forecast-context";
import { useLocation } from "@/lib/location-context";
import { useLocale } from "@/lib/i18n";
import { useAirQuality } from "@/lib/hooks";
import { deriveAlerts } from "@/lib/alerts";
import { WeatherAlerts } from "@/components/weather/WeatherAlerts";
import { useMemo } from "react";

export function OverviewAlerts() {
  const { forecast } = useForecastData();
  const { place, units } = useLocation();
  const { t, code } = useLocale();
  const { data: air } = useAirQuality(place.latitude, place.longitude);

  // HIER gerechnet, nicht im gemeinsamen Bauteil: `deriveAlerts` braucht eine
  // Nachschlagefunktion, und die gibt es nur im Client-Baum. Das Bauteil selbst nimmt
  // ausschliesslich reine Objekte entgegen, damit die Ortsseite es serverseitig fuellen kann.
  //
  // useMemo, weil deriveAlerts die ganze Stundenreihe mehrfach durchlaeuft (Gewitter, Regen,
  // Boeen, Hitze, Kaelte, UV) und dieses Bauteil bei jedem Vorhersage-Tick neu rendert.
  const initial = useMemo(
    () => (forecast ? deriveAlerts(forecast, air, t, units) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [forecast, air, units],
  );

  return (
    <WeatherAlerts
      place={place}
      initial={initial}
      lang={code}
      label={t("sec.severe")}
      tierLabels={{ info: t("warn.advisory"), elevated: t("warn.moderate"), severe: t("warn.critical") }}
    />
  );
}
