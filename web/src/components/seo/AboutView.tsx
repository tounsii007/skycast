"use client";

// Localized body of the /about page. Client component so the whole page follows the app
// language (useLocale, all UI locales). The static route stays English in its <head>/SSR
// for crawlers; the client localizes the visible prose after mount. Onward links reuse the
// existing footer labels — no extra keys.
import Link from "next/link";
import { useLocale } from "@/lib/i18n";

function Card({ title, children, delay = 0 }: { title: string; children: React.ReactNode; delay?: number }) {
  return (
    <section className="animate-rise rounded-3xl glass p-5" style={{ animationDelay: `${delay * 0.08}s` }}>
      <h2 className="text-sm font-semibold text-ink">{title}</h2>
      <div className="mt-2 space-y-2 text-sm leading-relaxed text-ink-soft">{children}</div>
    </section>
  );
}

export function AboutView() {
  const { t } = useLocale();
  const sources = [
    { title: t("about.power1t"), body: t("about.power1b") },
    { title: t("about.power2t"), body: t("about.power2b") },
    { title: t("about.power3t"), body: t("about.power3b") },
    { title: t("about.power4t"), body: t("about.power4b") },
  ];
  const explore = [
    { label: t("foot.rainMap"), href: "/weather-maps/rain" },
    { label: t("foot.bestHiking"), href: "/best-weather-for-hiking" },
    { label: t("foot.compareLP"), href: "/weather-compare/london-vs-paris" },
    { label: t("foot.bestTimeSpain"), href: "/best-time-to-visit/spain" },
  ];

  return (
    <>
      <nav className="text-xs text-ink-dim" aria-label={t("lbl.breadcrumb")}>
        <Link href="/" className="inline-flex min-h-6 items-center transition hover:text-ink">{t("nav.overview")}</Link>
        <span className="mx-1.5">/</span>
        <span className="text-ink-soft">{t("about.h1")}</span>
      </nav>

      <header className="animate-rise">
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{t("about.h1")}</h1>
        <p className="mt-2 text-sm text-ink-soft">{t("about.intro")}</p>
      </header>

      <Card title={t("about.h2power")} delay={1}>
        <ul className="space-y-2">
          {sources.map((s, i) => (
            <li key={i}>
              <span className="font-medium text-ink">{s.title}</span>
              <span className="text-ink-soft"> — {s.body}</span>
            </li>
          ))}
        </ul>
      </Card>

      <Card title={t("about.h2updates")} delay={2}>
        <p>{t("about.updates")}</p>
      </Card>

      <Card title={t("about.h2scores")} delay={3}>
        <p>{t("about.scores")}</p>
      </Card>

      <Card title={t("about.h2coverage")} delay={4}>
        <p>{t("about.coverage")}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {explore.map((e) => (
            <Link key={e.href} href={e.href} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">
              {e.label}
            </Link>
          ))}
        </div>
      </Card>
    </>
  );
}
