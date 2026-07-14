// SSR, semantic render of the data-driven weather insights (lib/weather/insights). Pure
// presentational server component: it receives already-computed + selected insights and
// localizes each via insightCopy. Renders real prose in a <section> of <article>s — never a
// keyword list — so the "information gain" is in the crawlable HTML, not behind hydration.
// Renders nothing when there are no visible insights (keeps thin days clean).
import type { WeatherInsight } from "@/lib/weather/insights/types";
import { insightCopy } from "@/lib/weather/insights/messages";

const CATEGORY_ACCENT: Record<string, string> = {
  temperature: "border-l-rose-400/70",
  precipitation: "border-l-sky-400/70",
  wind: "border-l-teal-400/70",
  comfort: "border-l-amber-400/70",
  climate: "border-l-violet-400/70",
  "model-consensus": "border-l-slate-400/70",
  activity: "border-l-emerald-400/70",
};

export function WeatherInsights({ insights, lang }: { insights: WeatherInsight[]; lang: string }) {
  const visible = insights.filter((i) => i.visible);
  if (visible.length === 0) return null;
  const section = insightCopy(lang, "insight.section", {}) ?? { title: "Weather insights", body: "" };

  return (
    <section aria-labelledby="weather-insights-title" className="mt-8">
      <h2 id="weather-insights-title" className="text-lg font-semibold tracking-tight">
        {section.title}
      </h2>
      {section.body ? <p className="mt-1 text-sm text-black/60 dark:text-white/60">{section.body}</p> : null}
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {visible.map((ins) => {
          const copy = insightCopy(lang, ins.messageKey, ins.values);
          if (!copy) return null;
          const accent = CATEGORY_ACCENT[ins.category] ?? "border-l-slate-400/70";
          return (
            <article
              key={ins.id}
              className={`rounded-xl border border-black/10 dark:border-white/10 border-l-4 ${accent} bg-black/[0.02] dark:bg-white/[0.03] p-4`}
            >
              <h3 className="text-sm font-semibold">{copy.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-black/70 dark:text-white/70">{copy.body}</p>
            </article>
          );
        })}
      </div>
    </section>
  );
}
