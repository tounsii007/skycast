"use client";

// Crawlable intro shown ABOVE the (client, geolocation-gated) Pro board. Because
// the live board only hydrates client-side and renders skeletons in SSR, this
// lead + the five metric-group cards are what gives /pro real, keyword-rich
// content in its server HTML. Localized copy comes from lib/pro-faq (proIntro,
// native prose with an English fallback — no new coverage-gated string).
import { useLocale } from "@/lib/i18n";
import { proIntro } from "@/lib/pro-faq";

// `lang` (optional): SSR-localizes for the /<lang>/pro route (useLocale returns "en" during
// SSR — see ViewIntro). Un-prefixed /pro omits it and stays client-localized, unchanged.
export function ProIntro({ lang: propLang }: { lang?: string }) {
  const { code } = useLocale();
  const { lead, groups } = proIntro(propLang ?? code);
  return (
    <section className="mb-6" aria-label="About the Pro Weather Board">
      <p className="max-w-3xl text-sm leading-relaxed text-ink-soft">{lead}</p>
      <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {groups.map((g) => (
          <li key={g.label} className="inset-surface rounded-2xl px-3.5 py-3">
            <span className="block text-xs font-semibold uppercase tracking-wide text-accent">
              {g.label}
            </span>
            <span className="mt-1 block text-[13px] leading-snug text-ink-soft">{g.text}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
