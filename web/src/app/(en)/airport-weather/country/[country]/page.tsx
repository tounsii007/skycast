import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AirportCountryView, airportCountryMetadata, airportCountryFromSlug } from "@/components/seo/AirportHubView";

// 1800, nicht 86400, und KEIN Vorab-Rendern mehr (11.10.2026): seit die Laenderseite die
// Messwerte zeigt, die ihr Einleitungssatz zusagt (Kachelreihe, AirportCountryView), ist sie
// nicht mehr allein aus dem gebuendelten Datensatz gerechnet. Ein Tagesfenster haette die Sicht
// von gestern frueh gezeigt — dieselbe Begruendung wie auf dem Hub darueber.
//
// `generateStaticParams` gibt bewusst eine LEERE Liste zurueck (laut Next-Doku genau der
// Schalter, der ISR zur Laufzeit statt Vorab-Rendern waehlt, und dieselbe Form, die der
// (intl)-Zwilling schon fuehrt): 238 Laender x 6 Kacheln waeren 1.428 Vorhersageabrufe in
// EINEM Build, die zuverlaessig in die Drossel der Quelle laufen — und was dort ausfaellt,
// stand danach als leere Reihe im Cache. So fuellt der erste Abruf je URL die Seite und
// haelt sie dann eine halbe Stunde.
export const revalidate = 1800;

export function generateStaticParams(): Array<{ country: string }> {
  return [];
}

interface Props {
  params: Promise<{ country: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { country } = await params;
  const cc = airportCountryFromSlug(country);
  if (!cc) return { title: "Airport weather — country not found" };
  return airportCountryMetadata("en", cc);
}

export default async function AirportCountryPage({ params }: Props) {
  const { country } = await params;
  const cc = airportCountryFromSlug(country);
  if (!cc) notFound();
  return <AirportCountryView lang="en" cc={cc} />;
}
