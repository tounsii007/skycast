import { ACCENTS, tint } from "@/lib/colors";
import { apStr } from "@/lib/seo/airport-locales";
import type { PageLang } from "@/lib/seo/i18n-seo";

// Iteration 3 — the coded, METAR-style observation the airport view synthesises from the model
// surface data. Rendered server-side in a compact "terminal" card so pilots see the familiar
// `wind vis cloud temp/dew Qnnnn` line at a glance, with a clear MODEL tag + note that it is not an
// official METAR/TAF. `groups` are the pre-split code tokens, highlighted for readability.
export function MetarCard({ lang, code, category, categoryColor }: {
  lang: PageLang;
  code: string;
  category: string;
  categoryColor: string;
}) {
  const s = (k: string, v?: Record<string, string | number>) => apStr(lang, k, v);
  const groups = code.split(" ");
  return (
    <section className="rounded-3xl glass p-5" aria-labelledby="metar-card-title">
      <div className="flex items-center justify-between gap-3">
        {/* Ohne Symbol vor der Ueberschrift, wie jede Karte auf Uebersicht und Wetterseite (22.09.2026). */}
        <h2 id="metar-card-title" className="text-sm font-semibold text-ink">{s("metarTitle")}</h2>
        {/* Normale Schreibung wie die Pillen der Wetterseite (Prognosesicherheit, Warnstufe). */}
        <span className="rounded-full px-2 py-0.5 text-[11px] font-semibold" style={{ background: tint(ACCENTS.warn, 14), color: ACCENTS.warn }}>{s("metarModel")}</span>
      </div>
      {/* The coded line — monospace, selectable, on a dark "readout" surface. */}
      <div className="mt-3 overflow-x-auto rounded-2xl bg-black/35 p-3.5 ring-1 ring-white/10">
        <code dir="ltr" className="flex flex-wrap gap-x-2 gap-y-1 whitespace-nowrap font-mono text-[13px] sm:text-sm">
          {groups.map((g, i) => (
            <span key={i} className={i === 0 ? "font-bold text-brand" : "text-ink"}>{g}</span>
          ))}
        </code>
      </div>
      <div className="mt-3 flex items-center gap-2">
        <span className="rounded-lg px-2 py-1 text-xs font-bold" style={{ background: tint(categoryColor, 12), color: categoryColor }}>{category}</span>
        <p className="text-[11px] text-ink-dim">{s("metarNote")}</p>
      </div>
    </section>
  );
}
