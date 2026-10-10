import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isSeoLang } from "@/lib/seo/i18n-seo";
import { LocationRedirect } from "@/components/seo/LocationRedirect";

// Localized menu entry (/<lang>/best-weather) → redirects to the best-weather ranking for the
// user's current COUNTRY, in the active language. The proxy routes /<seoLang>/best-weather here
// natively (SEO_NATIVE), so without this landing the sidebar's locale-prefixed "Best weather"
// link 404s — the /<lang>/ twin of the bare /best-weather index shell. noindex: a personal
// redirect, not a canonical SEO URL (those live at /<lang>/best-weather/<country>).
export const metadata: Metadata = { robots: { index: false, follow: false } };

// ISR-SCHALTER, 10.10.2026. Hinter dem [lang]-Segment rendert eine Route OHNE diesen Export bei
// JEDER Anfrage — nichts erreicht den ISR-Speicher, und das `revalidate` einer Route waere dann
// Dekoration. Der EN-Zwilling braucht ihn nicht, weil er gar keinen dynamischen Parameter hat und
// darum ohnehin vorgerendert wird; GENAU DARIN lag der Unterschied. Gemessen an der Produktion:
// /climate, /about, /severe-weather, /weather-history trugen `x-nextjs-cache`, ihre /de-Zwillinge
// GAR KEINEN Header — elf von elf geprueften Hubs. Volle Notiz: app/(intl)/[lang]/page.tsx.
//
// LEER MIT ABSICHT, wie an jeder anderen Stelle in (intl): `docker build` reicht kein
// WEATHERVIO_BACKEND_ORIGIN durch (eine LAUFZEIT-Variable, kein Build-Argument), also kaemen die
// Lesevorgaenge beim Vorrendern leer zurueck und die Leere waere fuer das ganze Fenster eingebacken.
// Die blosse ANWESENHEIT des Exports ist der Schalter; der erste Abruf fuellt den Speicher.
export function generateStaticParams() {
  return [];
}

export default async function LocalizedBestWeatherIndexPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isSeoLang(lang)) notFound();
  return <LocationRedirect kind="best-weather" />;
}
