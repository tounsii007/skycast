"use client";

// Crawlable intro (lead + metric-group cards) for an interactive app-view. Rendered
// ABOVE the client/geolocation-gated board so the page ships real, keyword-rich
// content in its SSR HTML. Localized copy comes from lib/seo/view-seo (viewIntro,
// native prose with an English fallback — no new coverage-gated string).
import { useLocale } from "@/lib/i18n";
import { viewIntro, VIEW_SEO } from "@/lib/seo/view-seo";

export function ViewIntro({ view }: { view: string }) {
  const { code } = useLocale();
  const intro = viewIntro(view, code);
  if (!intro) return null;
  // Every app-view SSR'd only its lead paragraph — NO <h1> (the interactive board is
  // client/geolocation-gated and adds none), so all 10 views (/hourly, /climate, /maps, …)
  // shipped H1-less HTML. Render the view's WebApplication name as the single page H1 so each
  // has exactly one keyword-relevant heading. It's the same short title the WebApplication
  // JSON-LD advertises, so heading + structured data agree.
  const heading = VIEW_SEO[view]?.app.name;
  return (
    <section className="mb-6" aria-label="Overview">
      {heading && <h1 className="mb-2 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{heading}</h1>}
      <p className="max-w-3xl text-sm leading-relaxed text-ink-soft">{intro.lead}</p>
      <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {intro.groups.map((g) => (
          <li key={g.label} className="inset-surface rounded-2xl px-3.5 py-3">
            <span className="block text-xs font-semibold uppercase tracking-wide text-accent">{g.label}</span>
            <span className="mt-1 block text-[13px] leading-snug text-ink-soft">{g.text}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
