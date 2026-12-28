import Link from "next/link";
import { MA } from "@/lib/warnings/sources/meteoalarm";
import { countryName, countrySlug } from "@/lib/seo/place-format";
import { localizedCountry } from "@/lib/place-i18n";
import { localePath } from "@/lib/seo-url";
import { tstr } from "@/lib/i18n-server";

/** Crawlable country links remain available behind a compact native disclosure. */
export function SevereCountries({ lang = "en" }: { lang?: string }) {
  const title = `${tstr(lang, "sev.warnings")} · ${tstr(lang, "nav.countries")}`;
  const links = Object.keys(MA).map(cc => ({
    href: localePath(`/severe-weather/${countrySlug(cc)}`, lang),
    name: localizedCountry(cc, lang, countryName(cc)),
  })).sort((a,b) => a.name.localeCompare(b.name, lang));
  return <details className="rounded-3xl glass" data-warning-countries>
    <summary className="cursor-pointer rounded-3xl px-5 py-4 text-sm font-semibold text-ink focus-visible:outline-2 focus-visible:outline-offset-2">
      {title}
    </summary>
    <div className="flex flex-wrap gap-2 px-5 pb-5">
      {links.map(link => <Link key={link.href} className="chip min-h-11" href={link.href}>{link.name}</Link>)}
    </div>
  </details>;
}
