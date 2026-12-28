"use client";

/**
 * Das Niederschlagsmodul der Uebersicht (§29) — der Zubringer, der den Kontext des Dashboards
 * an das gemeinsame Bauteil reicht.
 *
 * Er rendert NICHTS, solange `precipContext` nichts freigibt. Das ist die ganze Vorgabe: "NICHT
 * bei jedem sonnigen Tag ein riesiges Radar-Modul im oberen Bereich zeigen."
 */
import { useForecastData } from "@/lib/forecast-context";
import { useLocation } from "@/lib/location-context";
import { useLocale } from "@/lib/i18n";
import { useTheme } from "@/lib/theme-context";
import { fmtPercent } from "@/lib/units";
import { localizedCity, canonicalCityName } from "@/lib/place-i18n";
import { precipContext } from "@/lib/weather/precip-context";
import { WeatherRadarPreview } from "@/components/weather/WeatherRadarPreview";

export function OverviewRadarContent() {
  const { forecast } = useForecastData();
  const { place } = useLocation();
  const { t, tag, code } = useLocale();
  const { resolved } = useTheme();

  const ctx = precipContext(forecast);
  if (!ctx.show) return null;

  const ort = localizedCity(
    canonicalCityName(place.name, { admin1: place.admin1, countryCode: place.countryCode, lon: place.longitude }),
    code,
  );

  return (
    <WeatherRadarPreview
      label={t("chart.precip")}
      // Die Zahl steht dabei, weil sie die Frage beantwortet, die das Modul aufwirft. Sie
      // kommt aus der Vorhersage und ist echt — anders als ein Radarbild, das diese Vorschau
      // nicht traegt (siehe den Docblock des Bauteils).
      detail={ctx.peakPop ? `${t("m.rain")} ${fmtPercent(ctx.peakPop, tag)}` : undefined}
      place={ort}
      lat={place.latitude}
      lon={place.longitude}
      href={place.seoPath ? place.seoPath.replace("/weather/", "/rain-nowcast/") : "/rain-nowcast"}
      linkLabel={t("nav.nowcast")}
      scheme={resolved === "light" ? "light" : "dark"}
    />
  );
}
