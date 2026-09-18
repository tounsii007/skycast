import type { Metadata } from "next";
import { AirportHubView, airportHubMetadata } from "@/components/seo/AirportHubView";

// 1800, nicht 86400: seit dem 18.09.2026 steht ueber dem Verzeichnis eine Reihe mit LIVEN
// Bedingungen an den meistgesuchten Flughaefen (AirportHubBoard). Ein Tagesfenster haette die
// Sicht von gestern frueh gezeigt — und ein Build ohne Netz (docker build) haette die leere
// Reihe fuer einen ganzen Tag eingefroren. Der Datensatz selbst bleibt statisch; nur die
// Messwerte kosten dieses Fenster.
export const revalidate = 1800;

export const metadata: Metadata = airportHubMetadata("en");

export default function AirportHubPage() {
  return <AirportHubView lang="en" />;
}
