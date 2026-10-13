"use client";

// Localized body of the branded 404 (app/not-found.tsx). Client component so the message +
// onward links follow the app language (useLocale) — consistent with the rest of the app's
// 30-locale UI. SSR/static prerender renders the default 'en'; the client localizes after
// mount. All motion is reduced-motion-safe via the global block (.animate-rise / .animate-float
// / the `flash` keyframe collapse under prefers-reduced-motion).
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SHELL_DICT, shellString } from "@/lib/i18n-shell";
import { CloudOff, Globe2, Home, Plane, Search } from "lucide-react";
import { useLocaleOptional } from "@/lib/i18n";
import { localePath } from "@/lib/seo-url";
import { ACCENTS } from "@/lib/colors";

/** The five strings this view needs, for the provider-less case only. Short, self-contained and
 *  English — importing a dictionary here would defeat the point, since the reason we are in this
 *  branch is that the normal wiring is absent. Values mirror lib/i18n-shell (PAGE_EN_DICT); the
 *  guard test pins them so they cannot silently drift from the real table. */
const NF_FALLBACK_EN: Record<string, string> = {
  "nav.overview": "Weather overview",
  "nav.countries": "Countries",
  "nav.travel": "Travel weather",
  "nf.search": "Search a city",
  "nf.body":
    "This forecast drifted off the map — the page you're looking for doesn't exist, but the weather everywhere else is just a click away.",
};

/**
 * @param countryHint Wenn der Pfad, der nichts getroffen hat, der Slug eines LANDES war
 *   (`/weather/nigeria`), bekommt die Seite den Verweis auf `/country/<slug>` als ERSTEN
 *   Weiterweg. 96 von 248 dieser Adressen waren sonst Sackgassen — gemessen 13.10.2026, siehe
 *   `lib/seo/country-slug-hint`. Die Beschriftung ist der Landesname, also ein Eigenname: der
 *   braucht keine Uebersetzung, und diese Ansicht steht in 34 Sprachen.
 */
export function NotFoundView({ countryHint }: { countryHint?: { slug: string; name: string } } = {}) {
  // OPTIONAL on purpose. Next renders this component while it is already handling a failure, and
  // depending on which shell it picks for a 404 there may be no LocaleProvider above us. A
  // throwing hook there does not degrade the page, it REPLACES it: measured live on 2026-08-19,
  // every un-prefixed 404 (/weather/germany/nicht, /beach-weather/kuta, an unmatched URL) served
  // an empty error document and then hydrated into "Something went wrong". The 404 view is the
  // last thing that should be able to take down the page it is standing on, so it falls back to
  // English and keeps rendering. Where a provider IS present — /<lang>/ 404s, and every
  // notFound() inside the app shell — nothing changes and the copy stays localized.
  const loc = useLocaleOptional();
  // Without a provider the language still stands in the URL: /de/weather/… is German. It used to
  // fall straight to English — a German visitor on a mistyped German URL read "This forecast
  // drifted off the map" (live, 12.09.2026). The five strings come from the shell slice, which is
  // client-safe and carries them in all 34 languages.
  const pathname = usePathname() || "";
  const pathLang = pathname.split("/")[1] || "";
  // Checked against the shell slice itself rather than SEO_LANGS: lib/seo/i18n-seo is 130 KB and
  // would ride into the 404's client bundle for a one-line membership test.
  const fallbackCode = /^[a-z]{2}$/.test(pathLang) && SHELL_DICT[pathLang] ? pathLang : "en";
  const t = loc?.t ?? ((key: string) => shellString(fallbackCode, key) ?? NF_FALLBACK_EN[key] ?? key);
  const code = loc?.code ?? fallbackCode;
  // NO automatic redirect any more. It sent every 404 to the overview after 2.5 s — so a mistyped
  // or unknown place ("/de/weather/germany/xyzqwertz-dorf") silently became the home page of the
  // visitor's OWN city, with no word that the place was not found (live, 12.09.2026). The visitor
  // could not tell a typo from a working link. The page now stays: it says what happened and
  // offers the search and the overview as the next step.
  const overview = localePath("/", code);

  const links = [
    // Der Laenderhinweis zuerst: er ist der einzige Weiterweg, der die FRAGE des Besuchers
    // beantwortet, waehrend die vier darunter allgemeine Ausgaenge sind.
    ...(countryHint
      ? [{
          href: localePath(`/country/${countryHint.slug}`, code),
          label: countryHint.name,
          Icon: Globe2,
          accent: ACCENTS.good,
        }]
      : []),
    { href: overview, label: t("nav.overview"), Icon: Home, accent: ACCENTS.info },
    { href: localePath("/search", code), label: t("nf.search"), Icon: Search, accent: ACCENTS.teal },
    { href: localePath("/weather-countries", code), label: t("nav.countries"), Icon: Globe2, accent: ACCENTS.good },
    { href: localePath("/travel-weather", code), label: t("nav.travel"), Icon: Plane, accent: ACCENTS.warn },
  ];
  return (
    <div className="relative flex min-h-[68vh] flex-col items-center justify-center gap-6 overflow-hidden px-4 pb-12 text-center">
      {/* Soft ambient glow that slowly breathes behind the headline (reuses the global
          `flash` opacity keyframe — no new CSS). */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 -z-10 size-[460px] max-w-[90vw] -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{
          background: "radial-gradient(circle, rgba(76,201,255,0.18) 0%, rgba(76,201,255,0.05) 42%, transparent 70%)",
          animation: "flash 7s ease-in-out infinite",
        }}
      />

      {/* Heading FIRST in the DOM, decorative badge after it — order-* keeps the column looking
          identical (the ambient glow above is position:absolute, so it is out of flow and needs
          no order). Why it matters: seo/heading-icon-order.guard.test.ts. */}
      <div className="animate-rise order-2" style={{ animationDelay: "0.07s" }}>
        <h1 className="bg-gradient-to-b from-white via-ink to-ink-dim bg-clip-text text-7xl font-bold tracking-tighter text-transparent drop-shadow-[0_6px_30px_rgba(76,201,255,0.25)] sm:text-8xl">
          404
        </h1>
        <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-ink-soft">{t("nf.body")}</p>
      </div>

      {/* Floating, glowing icon badge. */}
      <div
        className="animate-rise animate-float order-1 grid size-24 place-items-center rounded-[1.75rem] glass-strong"
        style={{ boxShadow: "0 0 44px -10px rgba(76,201,255,0.4)" }}
      >
        <CloudOff className="size-11 text-brand" strokeWidth={1.25} aria-hidden="true" />
      </div>

      <div className="animate-rise order-3 flex flex-wrap items-center justify-center gap-2" style={{ animationDelay: "0.14s" }}>
        {links.map(({ href, label, Icon, accent }) => (
          <Link
            key={href}
            href={href}
            className="group inset-surface inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm text-ink-soft transition duration-200 hover:-translate-y-0.5 hover:bg-veil hover:text-ink hover:ring-1 hover:ring-brand/30"
          >
            <Icon className="size-4 shrink-0 transition-transform duration-200 group-hover:scale-110" style={{ color: accent }} aria-hidden="true" />
            {label}
          </Link>
        ))}
      </div>
    </div>
  );
}
