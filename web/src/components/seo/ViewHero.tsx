import { ViewTitle } from "@/components/shell/ViewTitle";
import type { ExamplePlace } from "@/components/weather/WeatherExample";

// The header of a pro-Open-Meteo view page (hub and per-city detail alike). Since 22.09.2026 it is
// the shared ViewTitle — the city page's plain H1 with the view's menu tile in front of it — instead
// of a gradient glass band with an uppercase eyebrow chip; see ViewTitle for the measurement behind
// that. `view` picks the tile (and stays the FIRST attribute at every call site: the ViewMyPlace
// wiring test reads `<ViewHero view="…"` literally). Server component.
export function ViewHero({
  view,
  title,
  summary,
  examplePlace,
}: {
  view: string;
  title: string;
  summary?: string;
  examplePlace?: ExamplePlace;
}) {
  return <ViewTitle view={view} title={title} summary={summary} examplePlace={examplePlace} />;
}
