// Shared leaderboard rank badge — a gold/silver/bronze medal for the top three
// (ring + soft glow), a quiet neutral chip from #4 on. One source of truth so the
// Travel podium, the city-page "best weather" rankings and the activity rankings
// all read identically. `rankMedal` is exported pure so the mapping is unit-tested.

/** Medal colour for a 1-based rank, or null past the podium. */
const MEDAL = ["#F4C84B", "#C8D2E0", "#D98E54"]; // gold · silver · bronze
export function rankMedal(rank: number): string | null {
  return Number.isInteger(rank) && rank >= 1 && rank <= 3 ? MEDAL[rank - 1] : null;
}

export function RankBadge({
  rank,
  size = "md",
  className = "",
}: {
  rank: number;
  /** md = spacious card grids (Travel); sm = compact ranking rows. */
  size?: "sm" | "md";
  className?: string;
}) {
  const medal = rankMedal(rank);
  const dim = size === "sm" ? "size-5 text-[10px]" : "size-6 text-[11px]";
  const base = `grid shrink-0 place-items-center rounded-full font-bold tabular-nums ${dim} ${className}`;
  if (medal) {
    return (
      <span
        className={base}
        style={{ background: `${medal}26`, color: medal, boxShadow: `inset 0 0 0 1.5px ${medal}73, 0 2px 12px -3px ${medal}80` }}
        aria-hidden="true"
      >
        {rank}
      </span>
    );
  }
  return (
    <span className={`${base} bg-white/[0.06] text-ink-dim ring-1 ring-white/10`} aria-hidden="true">
      {rank}
    </span>
  );
}
