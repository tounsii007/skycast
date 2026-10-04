// SSR "worldwide" discovery strip for the per-city pro views (heat-stress, fire-weather,
// wind-energy, uv-index, …). Those pages only linked sideways to same-country cities; this adds
// the missing cross-country tier — a crawlable, globally-spread dozen of city links into the SAME
// view (so /heat-stress/<city> links to other cities' /heat-stress pages), mirroring the world
// strips on the weather / air-quality pages. Pure server component (no client hooks, no live
// temps): a deterministic spread across the region-clustered CITIES pool, so every link sits in
// the SSR HTML. City names localize via the static map; the target view is a plain path rewrite.
import Link from "next/link";
import { Flag } from "@/components/ui/Flag";
import { localizedCity } from "@/lib/place-i18n";
import { cityWeatherPath } from "@/lib/slug";
import { LINKABLE_CITIES } from "@/lib/travel-data";
import { inSuggestScope } from "@/lib/seo/suggest-scope";
import type { PageLang } from "@/lib/seo/i18n-seo";
import { isRetiredPath } from "@/lib/seo/retired-views";
import { ExploreGroup } from "./ExploreMore";

const SHOW = 12;

/** Derselbe Betreiberzuschnitt wie in den Weltreihen der Luftqualitaets- und Pollenseiten
 *  (26.09.2026, lib/seo/suggest-scope.ts): Westeuropa, GB, USA, Kanada, Japan — keine
 *  chinesischen Vorschlaege. Der Streifen zog vorher quer durch alle kuratierten Ziele und bot
 *  auf /heat-stress/<stadt> Schanghai, Dhaka und Lagos an. 37 Ziele, zwoelf davon gezeigt. */
const SCOPED_CITIES = LINKABLE_CITIES.filter((c) => inSuggestScope(c.countryCode));

/** Evenly-spread pick across the region-clustered CITIES list — geographically diverse and
 *  deterministic (identical server & client, no hydration concern). */
function spread<T>(arr: readonly T[], n: number): T[] {
  const out: T[] = [];
  for (let i = 0; i < n && i < arr.length; i++) out.push(arr[Math.floor((i * arr.length) / n)]);
  return out;
}

export function WorldViewStrip({
  lang,
  view,
  heading,
  prefix = "",
  asGroup = false,
}: {
  lang: PageLang;
  /** URL segment of the host view — /weather is rewritten to /<view> (e.g. "heat-stress"). */
  view: string;
  /** Already-localized section heading (e.g. "Worldwide"). */
  heading: string;
  /** "" on the EN route, "/de" etc. on a localized route — prefixes the link hrefs. */
  prefix?: string;
  /** Rendert den Streifen als Zeile INNERHALB der ExploreMore-Karte statt als eigene Karte. */
  asGroup?: boolean;
}) {
  // A retired view (lib/seo/retired-views.ts) keeps its pages for visitors but emits no crawl paths
  // into its own family — Google still holds ~18k of those URLs from before 16.09.2026.
  if (isRetiredPath(`/${view}/`)) return null;
  const picks = spread(SCOPED_CITIES, SHOW);
  const links = picks.map((d) => (
    <Link
      key={`${d.name}-${d.lat}-${d.lon}`}
      href={`${prefix}${cityWeatherPath(d.name, d.countryCode).replace("/weather/", `/${view}/`)}`}
      className="chip-icon"
    >
      <Flag code={d.countryCode} className="-ms-0.5" />
      {localizedCity(d.name, lang, d.countryCode)}
    </Link>
  ));
  if (asGroup) return <ExploreGroup label={heading}>{links}</ExploreGroup>;
  return (
    <section className="rounded-3xl glass p-5" aria-labelledby="world-view-strip-heading">
      {/* Ohne Symbol vor der Ueberschrift, wie jede Karte auf Uebersicht und Wetterseite (22.09.2026). */}
      <h2 id="world-view-strip-heading" className="text-sm font-semibold text-ink">{heading}</h2>
      <div className="mt-3 flex flex-wrap gap-2 suggest-row">{links}</div>
    </section>
  );
}
