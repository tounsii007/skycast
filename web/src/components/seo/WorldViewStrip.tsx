// SSR "worldwide" discovery strip for the per-city pro views (heat-stress, fire-weather,
// wind-energy, uv-index, …). Those pages only linked sideways to same-country cities; this adds
// the missing cross-country tier — a crawlable, globally-spread dozen of city links into the SAME
// view (so /heat-stress/<city> links to other cities' /heat-stress pages), mirroring the world
// strips on the weather / air-quality pages. Pure server component (no client hooks, no live
// temps): a deterministic spread across the region-clustered CITIES pool, so every link sits in
// the SSR HTML. City names localize via the static map; the target view is a plain path rewrite.
import Link from "next/link";
import { Globe2 } from "lucide-react";
import { Flag } from "@/components/ui/Flag";
import { localizedCity } from "@/lib/place-i18n";
import { cityWeatherPath } from "@/lib/slug";
import { CITIES } from "@/lib/travel-data";
import type { PageLang } from "@/lib/seo/i18n-seo";

const SHOW = 12;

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
}: {
  lang: PageLang;
  /** URL segment of the host view — /weather is rewritten to /<view> (e.g. "heat-stress"). */
  view: string;
  /** Already-localized section heading (e.g. "Worldwide"). */
  heading: string;
  /** "" on the EN route, "/de" etc. on a localized route — prefixes the link hrefs. */
  prefix?: string;
}) {
  const picks = spread(CITIES, SHOW);
  return (
    <section className="rounded-3xl glass p-5" aria-label={heading}>
      <div className="flex items-center gap-2">
        <Globe2 className="size-3.5 text-ink-dim" aria-hidden="true" />
        <h2 className="text-sm font-semibold text-ink">{heading}</h2>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {picks.map((d) => (
          <Link
            key={`${d.name}-${d.lat}-${d.lon}`}
            href={`${prefix}${cityWeatherPath(d.name, d.countryCode).replace("/weather/", `/${view}/`)}`}
            className="inset-surface inline-flex items-center gap-1.5 rounded-full pointer-coarse:min-h-11 px-3 py-1.5 text-xs text-ink-soft transition duration-200 hover:-translate-y-0.5 hover:bg-veil hover:text-ink"
          >
            <Flag code={d.countryCode} className="-ms-0.5" />
            {localizedCity(d.name, lang)}
          </Link>
        ))}
      </div>
    </section>
  );
}
