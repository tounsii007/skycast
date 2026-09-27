// SSR, semantic render of the data-driven weather insights (lib/weather/insights). Pure
// presentational server component: it receives already-computed + selected insights and
// localizes each via insightCopy. Renders real prose in a <section> of <article>s — never a
// keyword list — so the "information gain" is in the crawlable HTML, not behind hydration.
// Renders nothing when there are no visible insights (keeps thin days clean).
import { Activity, CalendarRange, CloudRain, Layers, Thermometer, ThermometerSun, Wind } from "lucide-react";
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

/**
 * EIN SYMBOL JE GATTUNG — in derselben Farbe wie der Streifen daneben.
 *
 * Der farbige Streifen allein traegt die Gattung nur fuer den, der die Zuordnung kennt;
 * rosa und bernstein nebeneinander sagen "verschieden", nicht "Temperatur" und "Komfort".
 * Das Symbol benennt sie. Es ist `aria-hidden`: die Ueberschrift des Hinweises sagt dasselbe
 * in Worten, ein zweites Vorlesen waere Laerm.
 */
const CATEGORY_ICON: Record<string, { Icon: typeof Thermometer; cls: string }> = {
  temperature: { Icon: Thermometer, cls: "text-rose-400" },
  precipitation: { Icon: CloudRain, cls: "text-sky-400" },
  wind: { Icon: Wind, cls: "text-teal-400" },
  comfort: { Icon: ThermometerSun, cls: "text-amber-400" },
  climate: { Icon: CalendarRange, cls: "text-violet-400" },
  "model-consensus": { Icon: Layers, cls: "text-slate-400" },
  activity: { Icon: Activity, cls: "text-emerald-400" },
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
    <section aria-labelledby="weather-insights-title" className="rounded-3xl glass p-5">
      <h2 id="weather-insights-title" className="text-sm font-semibold text-ink">
        {section.title}
      </h2>
      {section.body ? <p className="mt-1 text-sm text-ink-dim">{section.body}</p> : null}
      <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
        {visible.map((ins, i) => {
          const copy = insightCopy(lang, ins.messageKey, ins.values);
          if (!copy) return null;
          const accent = CATEGORY_ACCENT[ins.category] ?? "!border-s-slate-400/70";
          const { Icon, cls } = CATEGORY_ICON[ins.category] ?? CATEGORY_ICON["model-consensus"];
          return (
            <article
              key={ins.id}
              // `insight-in` ist eine CSS-Animation, keine framer-motion: dieser Abschnitt ist
              // eine SERVER-Komponente, und das ist der Grund, warum seine Prosa im
              // ausgelieferten HTML steht statt hinter der Hydration. Eine Bewegung, fuer die
              // man ihn zur Client-Komponente machen muesste, waere den Tausch nicht wert.
              // Der Versatz je Kachel laeuft ueber eine eigene Eigenschaft, damit die
              // reduzierte-Bewegung-Regel ihn mit einem Griff auf null setzen kann.
              style={{ "--insight-delay": `${i * 70}ms` } as React.CSSProperties}
              // Bei UNGERADER Zahl fuellt die letzte Kachel beide Spalten — dieselbe Regel
              // wie in der Heute-Karte und in der Glasleiste des Hero, und aus demselben
              // Grund: ein Raster, das in einem Loch endet, sieht nach Fehler aus. Berlin
              // hatte am 27.09.2026 genau EINEN Hinweis, und die Karte stand mit 220 px
              // leerer Flaeche rechts daneben.
              className={`metric-tile insight-in !border-s-4 ${accent} p-4${
                visible.length % 2 === 1 && i === visible.length - 1 ? " sm:col-span-2" : ""
              }`}
            >
              <h3 className="flex items-start gap-2 text-sm font-semibold text-ink">
                <Icon className={`mt-px size-4 shrink-0 ${cls}`} aria-hidden="true" />
                <span>{copy.title}</span>
              </h3>
              {/* `max-w-[75ch]`: eine EINZELNE Auffaelligkeit fuellt beide Spalten (siehe oben),
                  und dort laeuft ein langer Rumpf sonst ueber die ganze Kartenbreite — auf der
                  Ortsseite 1.126 px, rund 140 Zeichen je Zeile. Derselbe Deckel wie bei den
                  Absaetzen am Seitenende. */}
              <p className="mt-1.5 max-w-[75ch] text-sm leading-relaxed text-ink-soft">{copy.body}</p>
            </article>
          );
        })}
      </div>
    </section>
  );
}
