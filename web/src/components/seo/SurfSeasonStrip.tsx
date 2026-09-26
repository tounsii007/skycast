// Best-season strip for a surf break: a 12-month mini bar chart where the break's peak months rise
// as filled bars, so the swell window reads at a glance. Month initials are localized via Intl.
// Pure presentational server component.
import { tint } from "@/lib/colors";
import { dtf } from "@/lib/intl-cache";

export function SurfSeasonStrip({ months, bcp, color, ariaLabel }: { months: number[]; bcp: string; color: string; ariaLabel: string }) {
  const set = new Set(months);
  const narrow = (m: number) => dtf(bcp, { month: "narrow" }).format(new Date(2020, m - 1, 1));
  const cells = Array.from({ length: 12 }, (_, i) => i + 1);
  return (
    <div role="img" aria-label={ariaLabel}>
      <div className="flex items-end gap-1" style={{ height: 40 }}>
        {cells.map((m) => {
          const on = set.has(m);
          return (
            <div
              key={m}
              className="flex-1 rounded-t"
              style={{ height: on ? "100%" : 5, background: on ? color : tint("currentColor", 12), minWidth: 0 }}
              aria-hidden
            />
          );
        })}
      </div>
      <div className="mt-1 flex gap-1">
        {cells.map((m) => {
          const on = set.has(m);
          return (
            <div key={m} className={`flex-1 text-center text-[10px] ${on ? "font-semibold text-ink" : "text-ink-dim"}`} style={{ minWidth: 0 }}>
              {narrow(m)}
            </div>
          );
        })}
      </div>
    </div>
  );
}
