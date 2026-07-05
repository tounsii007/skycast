import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbLd, SITE } from "@/lib/seo";
import type { Locale } from "@/i18n/config";

// Visible breadcrumb + matching BreadcrumbList JSON-LD for section-root pages
// (14-tage-wetter, luftqualitaet, pollenflug, …). These previously had neither, so
// crawlers saw them as orphan top-level pages. `items` are the trail AFTER the
// "Übersicht" home crumb (which is prepended); the last item renders unlinked = current.
export function SectionCrumbs({
  locale,
  overview,
  items,
}: {
  locale: Locale;
  overview: string;
  items: { name: string; path: string }[];
}) {
  const crumbs = [{ name: overview, path: `/${locale}` }, ...items];
  return (
    <>
      <nav aria-label="Breadcrumb" className="mb-2 flex flex-wrap items-center gap-1.5 text-xs text-ink-muted">
        {crumbs.map((c, i) => (
          <span key={c.path} className="flex items-center gap-1.5">
            {i > 0 && <ChevronRight className="h-3 w-3" aria-hidden="true" />}
            {i < crumbs.length - 1 ? (
              <Link href={c.path} className="hover:text-ink">{c.name}</Link>
            ) : (
              <span className="text-ink" aria-current="page">{c.name}</span>
            )}
          </span>
        ))}
      </nav>
      <JsonLd data={breadcrumbLd(crumbs.map((c) => ({ name: c.name, url: `${SITE}${c.path}` })))} />
    </>
  );
}
