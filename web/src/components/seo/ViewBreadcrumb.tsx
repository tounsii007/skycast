"use client";

// Visible, client-localized breadcrumb for the interactive app-view pages (/aviation,
// /severe, /travel, …). Those pages ship a JSON-LD BreadcrumbList (English, consolidated
// via the self-canonical) but had no VISIBLE trail. This renders "Home › <View>" in the
// visitor's app language after mount — reusing the already-localized nav.home + the view's
// page.<view>Title key, so it needs no new translations and covers all UI languages. SSR
// renders the default (English) surface, matching the indexable self-canonical page.
import Link from "next/link";
import { useLocale } from "@/lib/i18n";
import { isRtlLang } from "@/lib/seo/i18n-seo";

export function ViewBreadcrumb({ titleKey, className = "" }: { titleKey: string; className?: string }) {
  const { t, code } = useLocale();
  const dir = isRtlLang(code) ? "rtl" : "ltr";
  return (
    <nav dir={dir} className={`text-xs text-ink-dim ${className}`} aria-label={t("lbl.breadcrumb")}>
      <ol className="flex flex-wrap items-center">
        <li className="flex items-center">
          <Link href="/" className="transition hover:text-ink">{t("nav.home")}</Link>
        </li>
        <li className="flex items-center">
          <span className="mx-1.5 opacity-40" aria-hidden="true">/</span>
          <span className="text-ink-soft" aria-current="page">{t(titleKey)}</span>
        </li>
      </ol>
    </nav>
  );
}
