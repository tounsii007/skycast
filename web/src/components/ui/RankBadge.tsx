// Shared leaderboard rank badge — a gold/silver/bronze medal for the top three
// (ring + soft glow), a quiet neutral chip from #4 on. One source of truth so the
// Travel podium, the city-page "best weather" rankings and the activity rankings
// all read identically. `rankMedal` is exported pure so the mapping is unit-tested.
import { tint } from "@/lib/colors";

/** Medal colour for a 1-based rank, or null past the podium.
 *
 *  Tokens, not literals: the medal hex is used as the badge's TEXT colour on a 15% tint of
 *  itself, which reads at 11:1 on the dark glass and at 1.3–2.3:1 on the light one — measured
 *  live 30.08.2026, where the podium numbers on /de were effectively unreadable in light mode.
 *  --color-medal-* carries a darkened value under html[data-theme="light"]. */
const MEDAL = ["var(--color-medal-gold)", "var(--color-medal-silver)", "var(--color-medal-bronze)"];
export function rankMedal(rank: number): string | null {
  return Number.isInteger(rank) && rank >= 1 && rank <= 3 ? MEDAL[rank - 1] : null;
}

export function RankBadge({
  rank,
  size = "md",
  className = "",
  label,
}: {
  rank: number;
  /** md = spacious card grids (Travel); sm = compact ranking rows. */
  size?: "sm" | "md";
  className?: string;
  /** When the badge carries meaning NOT already conveyed by an enclosing <ol>
   *  (e.g. the Travel card grid), pass a localized label ("Rang 3") so it reads as
   *  an image to assistive tech. Inside an <ol> leave it unset → decorative. */
  label?: string;
}) {
  const medal = rankMedal(rank);
  const dim = size === "sm" ? "size-5 text-[10px]" : "size-6 text-[11px]";
  const base = `grid shrink-0 place-items-center rounded-full font-bold tabular-nums ${dim} ${className}`;
  const a11y = label ? ({ role: "img", "aria-label": label } as const) : ({ "aria-hidden": true } as const);
  if (medal) {
    return (
      <span
        className={base}
        style={{ background: `${tint(medal, 15)}`, color: medal, boxShadow: `inset 0 0 0 1.5px ${tint(medal, 45)}, 0 2px 12px -3px ${tint(medal, 50)}` }}
        {...a11y}
      >
        {rank}
      </span>
    );
  }
  // `ink-soft`, not `ink-dim`: the `bg-veil` fill lightens the ground under the glyph just enough
  // to pull dim text under AA — measured 4.25:1 on the live city page (needs 4.5). ink-soft on
  // the same fill clears it with margin, and the badge still reads as the quiet, non-podium one.
  return (
    <span className={`${base} bg-veil text-ink-soft ring-1 ring-white/10`} {...a11y}>
      {rank}
    </span>
  );
}
