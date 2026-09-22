"use client";

// Modernised national-warnings board for /severe-weather/<country>. Renders a
// traffic-light national status pill, an animated severity-count bar, and
// severity-accented warning cards with a staggered reveal. Every label is passed
// in PRE-LOCALIZED from the server component (no i18n here) so SSR stays in the
// page language. framer-motion `m` (LazyMotion provider lives at the app root).
import { m as motion, useReducedMotion } from "framer-motion";
import { ShieldCheck, TriangleAlert } from "lucide-react";
import { IconTile } from "@/components/ui/IconTile";

export type BoardItem = { id: string; icon: string; title: string; area?: string };
export type BoardGroup = { key: string; label: string; color: string; countLabel: string; items: BoardItem[] };

type Props = {
  clear: boolean;
  statusColor: string; // green when clear, else the top-severity accent
  statusTitle: string;
  statusDesc: string;
  total: number;
  // n drives the bar width; nLabel is the locale-formatted count (server-side, for ar/fa digits).
  counts: { key: string; label: string; color: string; n: number; nLabel: string }[]; // only groups with n>0
  groups: BoardGroup[];
};

export function WarningsBoard({ clear, statusColor, statusTitle, statusDesc, total, counts, groups }: Props) {
  const reduce = useReducedMotion();
  const rise = (i = 0) =>
    reduce
      ? {}
      : { initial: { opacity: 0, y: 8 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, amount: 0.3 }, transition: { duration: 0.4, delay: i * 0.04 } };

  return (
    <div className="space-y-5">
      {/* National status pill — traffic-light headline driven by the top severity. */}
      <motion.section
        aria-label={statusTitle}
        className="relative overflow-hidden rounded-3xl p-5 ring-1"
        style={{
          background: `color-mix(in oklab, ${statusColor} 12%, transparent)`,
          // @ts-expect-error CSS custom prop for the ring colour
          "--tw-ring-color": `color-mix(in oklab, ${statusColor} 45%, transparent)`,
        }}
        {...(reduce ? {} : { initial: { opacity: 0, scale: 0.98 }, animate: { opacity: 1, scale: 1 }, transition: { duration: 0.45 } })}
      >
        {/* soft pulsing glow when warnings are active */}
        {!clear && !reduce && (
          <motion.span
            aria-hidden
            className="pointer-events-none absolute -inset-px rounded-3xl"
            style={{ boxShadow: `inset 0 0 0 1px ${statusColor}` }}
            animate={{ opacity: [0.25, 0.6, 0.25] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
          />
        )}
        <div className="relative flex items-center gap-4">
          {/* Die Symbolkachel der App (IconTile) mit Lucide-Schild bzw. -Warndreieck — dasselbe
              Zeichen, das der Unwetter-Hub fuer "keine Warnungen" zeigt; vorher ein Emoji (✅/⚠️),
              das je Betriebssystem anders aussah (22.09.2026). */}
          <motion.span
            aria-hidden
            className="shrink-0"
            {...(reduce ? {} : { initial: { scale: 0.6, opacity: 0 }, animate: { scale: 1, opacity: 1 }, transition: { type: "spring", stiffness: 260, damping: 18, delay: 0.1 } })}
          >
            <IconTile icon={clear ? ShieldCheck : TriangleAlert} color={statusColor} size="xl" />
          </motion.span>
          <div className="min-w-0">
            <div className="text-lg font-semibold tracking-tight text-ink" style={{ color: clear ? undefined : statusColor }}>
              {statusTitle}
            </div>
            <p className="mt-0.5 text-sm text-ink-soft">{statusDesc}</p>
          </div>
        </div>

        {/* Animated severity-count bar. */}
        {total > 0 && (
          <div className="relative mt-4">
            <div className="flex h-3 w-full overflow-hidden rounded-full bg-veil-strong">
              {counts.map((c, i) => (
                <motion.div
                  key={c.key}
                  className="h-full first:rounded-s-full last:rounded-e-full"
                  style={{ background: c.color }}
                  {...(reduce
                    ? { style: { background: c.color, width: `${(c.n / total) * 100}%` } }
                    : { initial: { width: 0 }, animate: { width: `${(c.n / total) * 100}%` }, transition: { duration: 0.7, delay: 0.15 + i * 0.1, ease: "easeOut" } })}
                />
              ))}
            </div>
            <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1.5">
              {counts.map((c) => (
                <span key={c.key} className="inline-flex items-center gap-1.5 text-xs text-ink-soft">
                  <span className="inline-block size-2 rounded-full" style={{ background: c.color }} />
                  <span className="font-medium text-ink">{c.nLabel}</span> {c.label}
                </span>
              ))}
            </div>
          </div>
        )}
      </motion.section>

      {/* Severity-accented warning cards. */}
      {groups.map((g) => (
        <section key={g.key} className="rounded-3xl glass p-5" aria-label={g.label}>
          <h2 className="flex items-center gap-2 text-sm font-semibold text-ink">
            <span className="inline-block size-2.5 rounded-full" style={{ background: g.color }} />
            {g.label} · {g.countLabel}
          </h2>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {g.items.map((w, i) => (
              <motion.li
                key={w.id}
                className="inset-surface overflow-hidden rounded-2xl"
                style={{ borderInlineStart: `3px solid ${g.color}` }}
                {...rise(i)}
                {...(reduce ? {} : { whileHover: { y: -2 } })}
              >
                <div className="flex items-start gap-2.5 px-3.5 py-3">
                  <span aria-hidden className="text-lg leading-none">{w.icon}</span>
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-ink">{w.title}</div>
                    {w.area && <div className="mt-0.5 text-xs text-ink-soft">{w.area}</div>}
                  </div>
                </div>
              </motion.li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
