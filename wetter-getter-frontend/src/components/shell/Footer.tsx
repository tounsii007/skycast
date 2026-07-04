import Link from "next/link";
import type { Locale } from "@/i18n/config";
import type { Dict } from "@/i18n/dictionaries";
import { NAV } from "./nav";
import { CITIES } from "@/lib/cities";
import { cityPath, countryPath, countryDisplayName } from "@/lib/seo";
import { APP_VERSION } from "@/lib/version";
import { CookieSettingsButton } from "@/components/consent/CookieSettingsButton";
import { NewsletterSignup } from "@/components/newsletter/NewsletterSignup";

// Countries with a hub page that get a permanent footer link (canonical DB slugs).
const FOOTER_COUNTRIES: { code: string; slug: string }[] = [
  { code: "DE", slug: "germany" },
  { code: "AT", slug: "austria" },
  { code: "CH", slug: "switzerland" },
  { code: "FR", slug: "france" },
  { code: "IT", slug: "italy" },
  { code: "ES", slug: "spain" },
  { code: "NL", slug: "netherlands" },
  { code: "PL", slug: "poland" },
  { code: "GB", slug: "united-kingdom" },
  { code: "US", slug: "united-states" },
];

const FOOTER_CITIES = CITIES.slice(0, 10);

// Legal/trust link labels (de authoritative; en for every other locale).
const LEGAL_LABELS: Record<string, { about: string; privacy: string; imprint: string; cookies: string }> = {
  de: { about: "Über uns", privacy: "Datenschutz", imprint: "Impressum", cookies: "Cookie-Einstellungen" },
  en: { about: "About", privacy: "Privacy", imprint: "Imprint", cookies: "Cookie settings" },
};

export function Footer({ locale, dict }: { locale: Locale; dict: Dict }) {
  const legal = LEGAL_LABELS[locale] ?? LEGAL_LABELS.en;
  const cols: { title: string; links: { href: string; label: string }[] }[] = [
    {
      title: dict.footer.forecasts,
      links: NAV.filter((n) => n.key !== "settings").map((n) => ({ href: n.href(locale), label: dict.nav[n.key] })),
    },
    {
      title: dict.footer.cities,
      links: FOOTER_CITIES.map((c) => ({ href: cityPath(locale, c.countrySlug, c.slug), label: c.name })),
    },
    {
      title: dict.footer.countries,
      links: FOOTER_COUNTRIES.map((c) => ({
        href: countryPath(locale, c.slug),
        label: countryDisplayName(c.code, locale) ?? c.slug,
      })),
    },
  ];

  return (
    <footer className="border-t border-white/[0.06] px-4 pb-24 pt-8 sm:px-6 lg:pb-8">
      {/* Recurring channel — first-party newsletter capture (consent-gated). */}
      <div className="mx-auto mb-8 max-w-[1400px]">
        <NewsletterSignup locale={locale} />
      </div>
      <div className="mx-auto grid max-w-[1400px] grid-cols-1 gap-8 sm:grid-cols-3">
        {cols.map((col) => (
          <nav key={col.title} aria-label={col.title}>
            <h2 className="mb-3 text-sm font-semibold text-ink">{col.title}</h2>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-1.5">
              {col.links.map((l) => (
                <li key={l.href} className="min-w-0">
                  <Link href={l.href} className="block hyphens-auto break-words text-sm text-ink-muted transition hover:text-ink">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      {/* Trust / legal row — E-E-A-T + GDPR links. */}
      <nav aria-label="Legal" className="mx-auto mt-8 flex max-w-[1400px] flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/[0.06] pt-4 text-xs text-ink-muted">
        <Link href={`/${locale}/ueber-uns`} className="transition hover:text-ink">{legal.about}</Link>
        <Link href={`/${locale}/datenschutz`} className="transition hover:text-ink">{legal.privacy}</Link>
        <Link href={`/${locale}/impressum`} className="transition hover:text-ink">{legal.imprint}</Link>
        <CookieSettingsButton label={legal.cookies} />
      </nav>
      <div className="mx-auto mt-4 flex max-w-[1400px] flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
        <span>© {new Date().getFullYear()} WetterGetter.de</span>
        <span>v{APP_VERSION} · {dict.footer.data}</span>
      </div>
    </footer>
  );
}
