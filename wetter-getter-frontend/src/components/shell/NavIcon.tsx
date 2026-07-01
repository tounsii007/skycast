import {
  Home, CalendarDays, Map, Radar, Wind, Flower2, TriangleAlert,
  SunMoon, Compass, LayoutGrid, Settings, type LucideIcon,
} from "lucide-react";
import type { IconName } from "./nav";

const MAP: Record<IconName, LucideIcon> = {
  home: Home,
  calendar: CalendarDays,
  map: Map,
  radar: Radar,
  wind: Wind,
  flower: Flower2,
  alert: TriangleAlert,
  sunmoon: SunMoon,
  compass: Compass,
  layout: LayoutGrid,
  settings: Settings,
};

export function NavIcon({ name, className }: { name: IconName; className?: string }) {
  const I = MAP[name];
  return <I className={className} strokeWidth={2} />;
}
