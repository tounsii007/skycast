"use client";

// Dynamic official-warnings panel for the flood/river view. The server resolves + localizes the
// real warnings (NWS / Meteoalarm / DWD / …) and passes them in; this client component adds a
// modern segmented filter so a reader can switch between the hydrologically-relevant warnings
// (flood / rain / coastal / thunderstorm — the default on a river page) and every official
// warning in effect. Pure presentation over server-provided data — no fetching here.
import { useMemo, useState } from "react";
import Link from "next/link";
import { TriangleAlert } from "lucide-react";
import { severityColor } from "@/lib/alerts";

export interface PanelWarning {
  id: string;
  icon: string;
  severity: string;
  kind: string;
  title: string;
  detail: string;
  sourceLine: string;
}

/** Warning kinds that belong on a river/flood page. */
const HYDRO_KINDS = new Set(["flood", "rain", "coast", "thunderstorm"]);
const SEV_ORDER: Record<string, number> = { warning: 3, watch: 2, advisory: 1 };

const colorFor = (sev: string) => severityColor[sev as keyof typeof severityColor] ?? severityColor.advisory;
const topColorOf = (ws: PanelWarning[]) => (ws.length ? colorFor([...ws].sort((a, b) => (SEV_ORDER[b.severity] ?? 0) - (SEV_ORDER[a.severity] ?? 0))[0].severity) : severityColor.advisory);

/** One segment of the hydro/all filter. Defined at module scope, not inside the panel: a component
 *  created during render is a new type on every pass, so React unmounts and remounts the button
 *  instead of updating it — losing focus mid-interaction on a control that exists to be clicked. */
function Tab({ id, label, count, mode, setMode, panelColor }: {
  id: "hydro" | "all";
  label: string;
  count: number;
  mode: "hydro" | "all";
  setMode: (m: "hydro" | "all") => void;
  panelColor: string;
}) {
  const active = mode === id;
  return (
    <button
      type="button"
      onClick={() => setMode(id)}
      aria-pressed={active}
      className={`rounded-full px-3 py-1 text-[11px] font-semibold transition ${active ? "text-white shadow-sm" : "text-ink-soft hover:text-ink"}`}
      style={active ? { background: panelColor } : { background: "color-mix(in srgb, currentColor 8%, transparent)" }}
    >
      {label}
      <span className={`ms-1 tnum ${active ? "opacity-90" : "opacity-60"}`}>{count}</span>
    </button>
  );
}

export function OfficialWarningsPanel({
  warnings,
  labels,
  ctaHref,
}: {
  warnings: PanelWarning[];
  labels: { inEffect: string; paramount: string; cta: string; filterHydro: string; filterAll: string; noHydro: string };
  ctaHref: string;
}) {
  const hydro = useMemo(() => warnings.filter((w) => HYDRO_KINDS.has(w.kind)), [warnings]);
  const [mode, setMode] = useState<"hydro" | "all">(hydro.length > 0 ? "hydro" : "all");

  const shown = mode === "hydro" ? hydro : warnings;
  const panelColor = topColorOf(shown.length ? shown : warnings);

  return (
    <aside className="rounded-2xl border p-4" role="alert" style={{ borderColor: `${panelColor}55`, background: `${panelColor}12` }}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm font-semibold" style={{ color: panelColor }}>
          <TriangleAlert className="size-4 shrink-0" strokeWidth={1.9} aria-hidden="true" />
          {labels.inEffect}
        </div>
        {/* Only worth a toggle when the two sets actually differ. */}
        {hydro.length !== warnings.length && (
          <div className="inline-flex items-center gap-1 rounded-full p-0.5" style={{ background: "color-mix(in srgb, currentColor 6%, transparent)" }}>
            <Tab id="hydro" label={labels.filterHydro} count={hydro.length} mode={mode} setMode={setMode} panelColor={panelColor} />
            <Tab id="all" label={labels.filterAll} count={warnings.length} mode={mode} setMode={setMode} panelColor={panelColor} />
          </div>
        )}
      </div>

      {shown.length === 0 ? (
        <p className="mt-3 text-[13px] text-ink-soft">{labels.noHydro}</p>
      ) : (
        <ul className="mt-3 space-y-2">
          {shown.slice(0, 8).map((w) => {
            const c = colorFor(w.severity);
            return (
              <li key={w.id} className="flex items-start gap-2.5 rounded-xl px-3 py-2 transition" style={{ background: `${c}12` }}>
                <span aria-hidden="true" className="mt-0.5 text-base">{w.icon}</span>
                <div className="min-w-0">
                  <div className="text-[13px] font-semibold" style={{ color: c }}>{w.title}</div>
                  {w.detail && <div className="text-xs text-ink-soft">{w.detail}</div>}
                  <div className="mt-0.5 text-[11px] font-medium text-ink-dim">{w.sourceLine}</div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <p className="mt-3 text-[12px] font-medium text-ink-soft">{labels.paramount}</p>
      <Link href={ctaHref} className="mt-1 inline-block text-[12px] font-medium text-accent transition hover:underline">{labels.cta} →</Link>
    </aside>
  );
}
