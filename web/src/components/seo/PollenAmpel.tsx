// "Allergiker-Ampel" — the decision-support hero of the /pollen page and its differentiator
// from a plain pollen table: a traffic-light day verdict plus the concrete answers an allergy
// sufferer actually wants (best/worst time outdoors, when rain will wash the air) and a row of
// everyday-activity go/caution/avoid chips. A PURE PRESENTATIONAL SERVER component — every string
// is pre-localized by the page and passed in, so it renders in the route language with no client
// JS and no SSR-English leak.
import { IconTile } from "@/components/ui/IconTile";
import type { LucideIcon } from "lucide-react";
import { RANK_COLOR } from "@/lib/seo/pollen-rank";
import { tint } from "@/lib/colors";

export type AmpelTone = "good" | "mod" | "poor";

/** Tone → the page's shared risk-colour ramp, so the Ampel matches the rest of the page. */
const TONE_COLOR: Record<AmpelTone, string> = { good: RANK_COLOR[1], mod: RANK_COLOR[2], poor: RANK_COLOR[3] };

export interface AmpelItem {
  label: string;
  value: string;
  tone?: AmpelTone;
}
export interface AmpelActivity {
  label: string;
  level: AmpelTone;
  Icon?: LucideIcon;
  /** Der konkrete Zeithinweis ("14:00–18:00", "ab 16:00") — die Stufe sagt OB, er sagt WANN.
   *  Fehlt, wo der Tag keine bessere Stunde hergibt. */
  hint?: string;
}

export function PollenAmpel({
  title,
  sub,
  tone,
  verdict,
  advice,
  items,
  activities,
  levelLabel,
}: {
  title: string;
  sub: string;
  tone: AmpelTone;
  verdict: string;
  advice: string;
  items: AmpelItem[];
  activities: AmpelActivity[];
  levelLabel: Record<AmpelTone, string>;
}) {
  const color = TONE_COLOR[tone];
  return (
    <section className="relative overflow-hidden rounded-3xl glass p-5" aria-label={title}>
      {/* Soft wash of the verdict colour behind the card. */}
      <span aria-hidden="true" className="pointer-events-none absolute -right-16 -top-16 size-56 rounded-full opacity-30 blur-3xl" style={{ background: color }} />

      <div className="relative flex items-center gap-4">
        {/* Vertical traffic light — only the active lamp is lit. */}
        <div className="flex shrink-0 flex-col gap-1.5 rounded-full border border-border-strong bg-veil p-1.5">
          {(["poor", "mod", "good"] as const).map((t) => (
            <span
              key={t}
              className="size-4 rounded-full transition"
              style={{
                background: TONE_COLOR[t],
                opacity: t === tone ? 1 : 0.2,
                boxShadow: t === tone ? `0 0 12px ${tint(TONE_COLOR[t], 55)}` : "none",
              }}
            />
          ))}
        </div>
        <div className="min-w-0">
          <div className="text-[11px] font-medium text-ink-dim">{title}</div>
          <div className="text-2xl font-semibold leading-tight" style={{ color }}>{verdict}</div>
          <p className="mt-1 text-xs leading-relaxed text-ink-soft">{advice}</p>
        </div>
      </div>
      <div className="relative sr-only">{sub}</div>

      {/* Concrete timing answers: best time outdoors, time to avoid, rain relief. */}
      <dl className="relative mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
        {items.map((it) => (
          <div key={it.label} className="metric-tile px-3 py-2.5">
            <dt className="text-[11px] font-medium text-ink-dim">{it.label}</dt>
            <dd className="tnum mt-0.5 text-sm font-semibold" style={{ color: it.tone ? TONE_COLOR[it.tone] : undefined }}>{it.value}</dd>
          </div>
        ))}
      </dl>

      {/* Everyday-activity guidance — the "should I…" chips. */}
      <ul className="relative mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
        {activities.map((a) => {
          const c = TONE_COLOR[a.level];
          return (
            <li key={a.label} className="metric-tile flex items-center gap-2.5 px-3 py-2">
              {/* Die Symbolkachel der App statt eines eigenen runden Flecks (22.09.2026). */}
              {a.Icon ? (
                <IconTile icon={a.Icon} color={c} size="sm" />
              ) : (
                <span className="grid size-7 shrink-0 place-items-center" aria-hidden="true"><span className="size-2.5 rounded-full" style={{ background: c }} /></span>
              )}
              <span className="min-w-0 flex-1">
                <span className="block truncate text-xs text-ink-soft">{a.label}</span>
                {a.hint && <span className="block truncate text-[11px] tnum text-ink-dim">{a.hint}</span>}
              </span>
              <span className="shrink-0 text-[11px] font-semibold" style={{ color: c }}>{levelLabel[a.level]}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
