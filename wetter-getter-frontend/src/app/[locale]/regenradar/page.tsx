import type { Metadata } from "next";
import { resolvePage } from "@/lib/page-utils";
import { getDict } from "@/i18n/dictionaries";
import { isLocale } from "@/i18n/config";
import { PageHeader } from "@/components/ui/PageHeader";
import { WeatherMap, type MapLayer } from "@/components/map/WeatherMap";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const dict = getDict(isLocale(locale) ? locale : "de");
  return { title: dict.nav.radar, description: dict.pages.radarSub };
}

export default async function Page({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<Record<string, string>> }) {
  const { dict, locale } = await resolvePage(params, searchParams);
  const t = (de: string, en: string, fr: string) => (locale === "en" ? en : locale === "fr" ? fr : de);
  const layers: MapLayer[] = [
    {
      key: "rain", label: t("Regenradar", "Rain radar", "Radar de pluie"),
      gradient: "linear-gradient(115deg,#0b1628,#0b1628,#22c55e,#38bdf8,#facc15,#ef4444)",
      legend: [{ color: "#22c55e", label: t("leicht", "light", "faible") }, { color: "#facc15", label: t("mäßig", "moderate", "modéré") }, { color: "#ef4444", label: t("stark", "heavy", "fort") }],
      cells: [
        { color: "#22c55e", x: 58, y: 42, r: 34 }, { color: "#38bdf8", x: 45, y: 60, r: 26 },
        { color: "#facc15", x: 60, y: 44, r: 16 }, { color: "#ef4444", x: 61, y: 43, r: 8 },
        { color: "#22c55e", x: 30, y: 30, r: 22 },
      ],
    },
  ];
  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader title={dict.nav.radar} subtitle={dict.pages.radarSub} />
      <WeatherMap layers={layers} hours={10} mode="radar" />
    </div>
  );
}
