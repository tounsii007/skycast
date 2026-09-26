"use client";

// Visible, client-localized breadcrumb for the interactive app-view pages (/aviation,
// /severe, /travel, …). Those pages ship a JSON-LD BreadcrumbList (English, consolidated
// via the self-canonical) but had no VISIBLE trail. This renders "Home › <View>" in the
// visitor's app language after mount — reusing the already-localized nav.home + the view's
// page.<view>Title key, so it needs no new translations and covers all UI languages. SSR
// renders the default (English) surface, matching the indexable self-canonical page.
import Link from "next/link";
import { useLocale } from "@/lib/i18n";
import { useRouteDict } from "@/components/i18n/RouteDictProvider";
import { isRtlLang } from "@/lib/seo/i18n-seo";

// `lang` (optional): SSR-localizes the trail + points Home at /<lang>/ for the localized
// /<lang>/<view> routes (see ViewIntro). Un-prefixed app-views omit it (client-localized).
export function ViewBreadcrumb({ titleKey, className = "", lang: propLang }: { titleKey: string; className?: string; lang?: string }) {
  const { t, code } = useLocale();
  const tRoute = useRouteDict();
  const lang = propLang ?? code;
  const dir = isRtlLang(lang) ? "rtl" : "ltr";
  const tr = (k: string) => (propLang ? tRoute(k) : t(k));
  const homeHref = propLang ? `/${propLang}/` : "/";
  return (
    <nav dir={dir} className={`text-xs text-ink-dim ${className}`} aria-label={tr("lbl.breadcrumb")}>
      <ol className="flex flex-wrap items-center">
        <li className="flex items-center">
          {/* min-h-6: der Link mass 27x16 px und lag damit unter der 24x24-px-Grenze aus
              WCAG 2.2 (2.5.8). Die Hoehe waechst in die Zeile hinein, der Text bleibt gleich. */}
          <Link
            href={homeHref}
            className="crumb-link"
          >
            {tr("nav.home")}
          </Link>
        </li>
        <li className="flex items-center">
          <span className="mx-1.5 text-ink-dim/70" aria-hidden="true">/</span>
          <span aria-current="page">{tr(titleKey)}</span>
        </li>
      </ol>
    </nav>
  );
}
