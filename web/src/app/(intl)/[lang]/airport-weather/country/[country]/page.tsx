import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isSeoLang, type PageLang } from "@/lib/seo/i18n-seo";
import { AirportCountryView, airportCountryMetadata, airportCountryFromSlug } from "@/components/seo/AirportHubView";

// 1800 wie der (en)-Zwilling und wie der Hub: die Seite zeigt seit dem 11.10.2026 die Messwerte,
// die ihr Einleitungssatz zusagt (Kachelreihe), und ein Tagesfenster haette die Sicht von gestern
// frueh gezeigt. Der gebuendelte Datensatz darunter ist weiter statisch; nur die Werte kosten
// dieses Fenster.
export const revalidate = 1800;

// ISR switch. Behind the [lang] segment a route WITHOUT this export renders ON REQUEST:
// the `revalidate` above is then decoration, nothing reaches the ISR cache, and the streamed
// render leaves the SSR body in a `<div hidden>` at the end of the document. Full note and
// measurement: app/(intl)/[lang]/page.tsx.
// EMPTY ON PURPOSE: lang x `[country]` ist ein Parameterraum, den vorab zu rendern sich nicht
// lohnt, wenn ISR jede URL beim ersten Abruf fuellt und von dann an haelt — und seit die Seite
// Messwerte holt (sechs Vorhersageabrufe je Land) waeren es 34 x 238 x 6 Abrufe in einem Build.
// Der (en)-Zwilling gibt aus demselben Grund seit dem 11.10.2026 ebenfalls eine leere Liste zurueck.
export function generateStaticParams() {
  return [];
}

interface Props {
  params: Promise<{ lang: string; country: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, country } = await params;
  const cc = airportCountryFromSlug(country);
  if (!isSeoLang(lang) || !cc) return {};
  return airportCountryMetadata(lang as PageLang, cc);
}

export default async function LocalizedAirportCountryPage({ params }: Props) {
  const { lang, country } = await params;
  const cc = airportCountryFromSlug(country);
  if (!isSeoLang(lang) || !cc) notFound();
  return <AirportCountryView lang={lang as PageLang} cc={cc} />;
}
