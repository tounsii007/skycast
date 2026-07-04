import type { Dict } from "@/i18n/dictionaries";

// Section slugs (canonical, German-first product). Nav labels come from the dict so
// the same routes render localized text under /de, /en and /fr.
export const SECTIONS = {
  hourly: "stundenwetter",
  forecast14: "14-tage-wetter",
  maps: "wetterkarten",
  radar: "regenradar",
  air: "luftqualitaet",
  pollen: "pollenflug",
  severe: "unwetterwarnungen",
  sunmoon: "sonne-mond",
  travel: "reise",
  widgets: "widgets",
  settings: "einstellungen",
  locations: "orte",
  premium: "premium",
} as const;

export type IconName =
  | "home" | "calendar" | "clock" | "map" | "radar" | "wind" | "flower"
  | "alert" | "sunmoon" | "compass" | "layout" | "settings";

export interface NavItem {
  key: keyof Dict["nav"];
  href: (locale: string) => string;
  icon: IconName;
}

export const NAV: NavItem[] = [
  { key: "overview", href: (l) => `/${l}`, icon: "home" },
  { key: "hourly", href: (l) => `/${l}/${SECTIONS.hourly}`, icon: "clock" },
  { key: "forecast14", href: (l) => `/${l}/${SECTIONS.forecast14}`, icon: "calendar" },
  { key: "maps", href: (l) => `/${l}/${SECTIONS.maps}`, icon: "map" },
  { key: "radar", href: (l) => `/${l}/${SECTIONS.radar}`, icon: "radar" },
  { key: "air", href: (l) => `/${l}/${SECTIONS.air}`, icon: "wind" },
  { key: "pollen", href: (l) => `/${l}/${SECTIONS.pollen}`, icon: "flower" },
  { key: "severe", href: (l) => `/${l}/${SECTIONS.severe}`, icon: "alert" },
  { key: "sunmoon", href: (l) => `/${l}/${SECTIONS.sunmoon}`, icon: "sunmoon" },
  { key: "travel", href: (l) => `/${l}/${SECTIONS.travel}`, icon: "compass" },
  { key: "widgets", href: (l) => `/${l}/${SECTIONS.widgets}`, icon: "layout" },
  { key: "settings", href: (l) => `/${l}/${SECTIONS.settings}`, icon: "settings" },
];

// Bottom-nav subset for mobile (Übersicht · Prognose · Karten · Radar · Mehr).
export const MOBILE_NAV: { key: keyof Dict["nav"] | "more"; href: (l: string) => string; icon: IconName }[] = [
  { key: "overview", href: (l) => `/${l}`, icon: "home" },
  { key: "forecast14", href: (l) => `/${l}/${SECTIONS.forecast14}`, icon: "calendar" },
  { key: "maps", href: (l) => `/${l}/${SECTIONS.maps}`, icon: "map" },
  { key: "radar", href: (l) => `/${l}/${SECTIONS.radar}`, icon: "radar" },
];
