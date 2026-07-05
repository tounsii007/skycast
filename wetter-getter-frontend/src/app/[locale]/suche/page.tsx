import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale, ROUTE, type Locale } from "@/i18n/config";
import { getDict } from "@/i18n/dictionaries";
import { searchPlaces, flagEmoji } from "@/lib/db";
import { slugify } from "@/lib/utils";
import { sectionMetadata } from "@/lib/seo";
import { PageHeader } from "@/components/ui/PageHeader";
import { SectionCrumbs } from "@/components/ui/SectionCrumbs";

// SSR search-results page. Its sole SEO job is to be a real, resolvable target for the
// WebSite SearchAction (Google sitelinks searchbox) — the on-site search itself is a
// direct-nav autocomplete. Results are query-dependent + noindex (not index-worthy
// content), but the page must render matches so the SearchAction is honest.

type P = Promise<{ locale: string }>;
type SP = Promise<Record<string, string | string[] | undefined>>;

const NO_RESULTS: Record<Locale, string> = {
  de: "Keine Treffer.", en: "No matches.", "en-us": "No matches.", fr: "Aucun résultat.",
  es: "Sin resultados.", it: "Nessun risultato.", nl: "Geen resultaten.", pt: "Sem resultados.",
  sv: "Inga träffar.", nb: "Ingen treff.", pl: "Brak wyników.", ru: "Ничего не найдено.",
  el: "Καμία αντιστοιχία.", fi: "Ei osumia.", tr: "Sonuç yok.",
};

function queryOf(sp: Record<string, string | string[] | undefined>): string {
  const raw = sp.q;
  return (Array.isArray(raw) ? raw[0] : raw ?? "").toString().trim();
}

export async function generateMetadata({ params, searchParams }: { params: P; searchParams: SP }): Promise<Metadata> {
  const { locale } = await params;
  const l = isLocale(locale) ? locale : "de";
  const dict = getDict(l);
  const q = queryOf(await searchParams);
  const title = q ? `${dict.common.search}: ${q} | WetterGetter.de` : `${dict.common.search} | WetterGetter.de`;
  // Search results are query-scoped → always noindex,follow (never index thin/infinite pages).
  return sectionMetadata(l, "suche", title, dict.common.searchPlaceholder, { noindex: true });
}

export default async function Page({ params, searchParams }: { params: P; searchParams: SP }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDict(locale);
  const q = queryOf(await searchParams);

  let results: Awaited<ReturnType<typeof searchPlaces>> = [];
  if (q.length >= 2) {
    // Search failing (e.g. DB blip) degrades to "no results" — this page is noindex, so a
    // transient empty result is harmless (unlike the indexable city pages, which 503).
    try {
      results = await searchPlaces(q, 20, null);
    } catch {
      results = [];
    }
  }

  return (
    <div className="mx-auto max-w-3xl">
      <SectionCrumbs locale={locale} overview={dict.nav.overview} items={[{ name: dict.common.search, path: `/${locale}/suche` }]} />
      <PageHeader title={q ? `${dict.common.search}: „${q}"` : dict.common.search} subtitle={dict.common.searchPlaceholder} />
      {results.length === 0 ? (
        <p className="text-sm text-ink-muted">{q.length >= 2 ? NO_RESULTS[locale] : dict.common.searchPlaceholder}</p>
      ) : (
        <ul className="flex flex-col gap-1.5">
          {results.map((r) => (
            <li key={`${r.slug}-${r.id}`}>
              <Link
                href={`/${locale}/${ROUTE[locale].weather}/${slugify(r.country || "")}/${r.slug}?lat=${r.latitude}&lon=${r.longitude}&cc=${r.countryCode}`}
                className="flex items-center gap-3 rounded-xl border border-white/8 bg-white/5 px-4 py-3 transition hover:border-white/15 hover:bg-white/8"
              >
                <span className="text-lg" aria-hidden="true">{flagEmoji(r.countryCode)}</span>
                <span className="text-ink">{r.name}</span>
                <span className="ml-auto text-xs text-ink-muted">{r.country}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
