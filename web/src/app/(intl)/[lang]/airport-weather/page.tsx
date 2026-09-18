import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isSeoLang, SEO_LANGS, type PageLang } from "@/lib/seo/i18n-seo";
import { AirportHubView, airportHubMetadata } from "@/components/seo/AirportHubView";

// 1800, nicht 86400: seit dem 18.09.2026 steht ueber dem Verzeichnis eine Reihe mit LIVEN
// Bedingungen an den meistgesuchten Flughaefen (AirportHubBoard). Ein Tagesfenster haette die
// Sicht von gestern frueh gezeigt — und ein Build ohne Netz (docker build) haette die leere
// Reihe fuer einen ganzen Tag eingefroren. Der Datensatz selbst bleibt statisch; nur die
// Messwerte kosten dieses Fenster.
export const revalidate = 1800;

export function generateStaticParams(): Array<{ lang: string }> {
  return SEO_LANGS.map((lang) => ({ lang }));
}

interface Props {
  params: Promise<{ lang: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return airportHubMetadata(isSeoLang(lang) ? (lang as PageLang) : "en");
}

export default async function LocalizedAirportHubPage({ params }: Props) {
  const { lang } = await params;
  if (!isSeoLang(lang)) notFound();
  return <AirportHubView lang={lang as PageLang} />;
}
