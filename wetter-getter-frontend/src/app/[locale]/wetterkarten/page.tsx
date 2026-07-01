import type { Metadata } from "next";
import { resolvePage } from "@/lib/page-utils";
import { getDict } from "@/i18n/dictionaries";
import { isLocale } from "@/i18n/config";
import { PageHeader } from "@/components/ui/PageHeader";
import { WeatherMap, type MapLayer } from "@/components/map/WeatherMap";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const dict = getDict(isLocale(locale) ? locale : "de");
  return { title: dict.nav.maps, description: dict.pages.mapsSub };
}

export default async function Page({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<Record<string, string>> }) {
  const { dict, locale } = await resolvePage(params, searchParams);
  const t = (de: string, en: string, fr: string) => (locale === "en" ? en : locale === "fr" ? fr : de);

  const layers: MapLayer[] = [
    {
      key: "temp", label: t("Temperatur", "Temperature", "Température"),
      gradient: "linear-gradient(90deg,#2563eb,#38bdf8,#22c55e,#facc15,#f97316,#ef4444)",
      legend: [{ color: "#2563eb", label: "-20°" }, { color: "#22c55e", label: "0°" }, { color: "#facc15", label: "20°" }, { color: "#ef4444", label: "40°" }],
    },
    {
      key: "precip", label: t("Niederschlag", "Precipitation", "Précipitations"),
      gradient: "linear-gradient(90deg,#0b1628,#38bdf8,#22c55e,#facc15,#ef4444)",
      legend: [{ color: "#38bdf8", label: "0" }, { color: "#22c55e", label: "5" }, { color: "#ef4444", label: "50 mm" }],
    },
    {
      key: "wind", label: t("Wind", "Wind", "Vent"),
      gradient: "linear-gradient(90deg,#0b1628,#8b5cf6,#38bdf8,#facc15,#ef4444)",
      legend: [{ color: "#38bdf8", label: "0" }, { color: "#facc15", label: "40" }, { color: "#ef4444", label: "120 km/h" }],
    },
    {
      key: "pressure", label: t("Luftdruck", "Pressure", "Pression"),
      gradient: "linear-gradient(90deg,#8b5cf6,#2563eb,#38bdf8,#f8fafc)",
      legend: [{ color: "#8b5cf6", label: "980" }, { color: "#38bdf8", label: "1013" }, { color: "#f8fafc", label: "1040 hPa" }],
    },
  ];

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader title={dict.nav.maps} subtitle={dict.pages.mapsSub} />
      <WeatherMap layers={layers} hours={12} mode="map" />
    </div>
  );
}
