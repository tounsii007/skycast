"use client";

// Localized body of the /search landing. Client component so the whole page follows the
// app language (useLocale, all 30 UI locales). The route stays English in its <head>/SSR for
// crawlers; the client localizes the visible prose after mount. The popular-city list is
// resolved server-side (no place dataset on the client) and passed in.
import Link from "next/link";
import { statusCopy } from "@/lib/status-copy";
import { localePath } from "@/lib/seo-url";
import { ViewRecovery } from "./ViewRecovery";
import { useLocale } from "@/lib/i18n";

export function SearchView({ query, popular }: { query: string; popular: { name: string; href: string }[] }) {
  const { t, code } = useLocale();
  return (
    <div className="space-y-4 pb-6">
      <header className="animate-rise">
        <h1 className="text-2xl font-semibold tracking-tight text-ink text-balance hyphens-auto break-words sm:text-3xl">{t("search.h1")}</h1>
        <p className="mt-2 text-sm text-ink-soft">
          {query ? t("search.noMatch").replace("{query}", query) : t("search.intro")}
        </p>
      </header>

      <form action={localePath("/search", code)} className="flex gap-2">
        <input suppressHydrationWarning
          name="q"
          defaultValue={query}
          placeholder={t("search.placeholder")}
          aria-label={t("search.placeholder")}
          autoComplete="off"
          // 16 px, damit ein iPhone beim Fokus nicht die Seite heranzoomt — siehe CountriesExplorer.
          className="min-w-0 flex-1 rounded-full glass px-4 py-2.5 text-base text-ink outline-none placeholder:text-ink-dim focus:ring-1 focus:ring-brand/50"
        />
        <button type="submit" className="shrink-0 rounded-full bg-brand/20 px-4 py-2.5 text-sm font-semibold text-ink transition duration-200 hover:bg-brand/30 active:scale-95">
          {t("act.search")}
        </button>
      </form>

      {popular.length === 0 && <ViewRecovery lang={code} message={statusCopy(code).searchUnavailable} />}
      {popular.length > 0 && (
        <section className="animate-rise rounded-3xl glass p-5" style={{ animationDelay: "0.08s" }}>
          <h2 className="text-sm font-semibold text-ink">{t("foot.popularCities")}</h2>
          <div className="mt-3 flex flex-wrap gap-2 suggest-row">
            {popular.map((p) => (
              <Link key={p.name} href={localePath(p.href, code)} className="chip">
                {p.name}
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
