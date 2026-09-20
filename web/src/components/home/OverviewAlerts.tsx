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
import { WeatherAlerts } from "@/components/weather/WeatherAlerts";

export function OverviewAlerts() {
  const { forecast } = useForecastData();
  const { place, units } = useLocation();
  const { t, code } = useLocale();
  const { data: air } = useAirQuality(place.latitude, place.longitude);

  return (
    <WeatherAlerts
      place={place}
      forecast={forecast}
      air={air}
      units={units}
      t={t}
      lang={code}
      label={t("sec.severe")}
      tierLabels={{ info: t("warn.advisory"), elevated: t("warn.moderate"), severe: t("warn.critical") }}
    />
  );
}
