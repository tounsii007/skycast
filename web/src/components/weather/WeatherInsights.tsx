// SSR, semantic render of the data-driven weather insights (lib/weather/insights). Pure
// presentational server component: it receives already-computed + selected insights and
// localizes each via insightCopy. Renders real prose in a <section> of <article>s — never a
// keyword list — so the "information gain" is in the crawlable HTML, not behind hydration.
// Renders nothing when there are no visible insights (keeps thin days clean).
import type { WeatherInsight } from "@/lib/weather/insights/types";
import { insightCopy, INSIGHT_NATIVE_LANGS } from "@/lib/weather/insights/messages";

// The stripe needs `!`: .glass sets the `border` shorthand and comes later in the cascade, so a
// plain border-s-4 / border-s-* lost to it and every card showed the neutral 1px edge instead
// (measured 16.09.2026: border-inline-start 1px, rgba(24,45,94,.14)).
const CATEGORY_ACCENT: Record<string, string> = {
  temperature: "!border-s-rose-400/70",
  precipitation: "!border-s-sky-400/70",
  wind: "!border-s-teal-400/70",
  comfort: "!border-s-amber-400/70",
  climate: "!border-s-violet-400/70",
  "model-consensus": "!border-s-slate-400/70",
  activity: "!border-s-emerald-400/70",
};

export function WeatherInsights({ insights, lang }: { insights: WeatherInsight[]; lang: string }) {
  // Every page language carries native copy since 15.09.2026 (lib/weather/insights/messages,
  // translated and read by a second native reviewer). The gate stays for anything else: a
  // language without copy would only get the English fallback, and an English block on a
  // localized page is exactly what had to be switched off before the translation existed.
  if (!INSIGHT_NATIVE_LANGS.includes(lang)) return null;
  const visible = insights.filter((i) => i.visible);
  if (visible.length === 0) return null;
  const section = insightCopy(lang, "insight.section", {}) ?? { title: "Weather insights", body: "" };

  return (
    // EINE KARTE WIE JEDE ANDERE (v1.33.40). Der Abschnitt stand als einziger der Ortsseite ohne
    // Karte, mit 18-px-Ueberschrift, und seine Hinweise waren Glas direkt auf dem Seitengrund
    // (21.09.2026). Jetzt: Kartenform der Seite, die Hinweise als deren Unterkacheln.
    <section aria-labelledby="weather-insights-title" className="mt-6 rounded-3xl glass p-5">
      <h2 id="weather-insights-title" className="text-sm font-semibold text-ink">
        {section.title}
      </h2>
      {section.body ? <p className="mt-1 text-sm text-ink-dim">{section.body}</p> : null}
      <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
        {visible.map((ins) => {
          const copy = insightCopy(lang, ins.messageKey, ins.values);
          if (!copy) return null;
          const accent = CATEGORY_ACCENT[ins.category] ?? "!border-s-slate-400/70";
          return (
            <article
              key={ins.id}
              className={`metric-tile !border-s-4 ${accent} p-4`}
            >
              <h3 className="text-sm font-semibold text-ink">{copy.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-ink-soft">{copy.body}</p>
            </article>
          );
        })}
      </div>
    </section>
  );
}
