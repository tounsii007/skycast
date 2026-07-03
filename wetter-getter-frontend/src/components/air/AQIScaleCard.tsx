// Vertical US-EPA AQI scale with the current band highlighted (soft pulse glow).
const ROWS = [
  { range: "0 – 50", c: "#22c55e", key: "good" as const },
  { range: "51 – 100", c: "#84cc16", key: "moderate" as const },
  { range: "101 – 150", c: "#facc15", key: "usg" as const },
  { range: "151 – 200", c: "#f97316", key: "unhealthy" as const },
  { range: "201 – 300", c: "#ef4444", key: "veryUnhealthy" as const },
  { range: "301+", c: "#8b5cf6", key: "hazardous" as const },
];
const bandIndex = (aqi: number) => (aqi <= 50 ? 0 : aqi <= 100 ? 1 : aqi <= 150 ? 2 : aqi <= 200 ? 3 : aqi <= 300 ? 4 : 5);

export function AQIScaleCard({
  aqi,
  words,
}: {
  aqi: number;
  words: { good: string; moderate: string; usg: string; unhealthy: string; veryUnhealthy: string; hazardous: string };
}) {
  const active = bandIndex(aqi);
  return (
    <div className="grid gap-1.5" role="list">
      {ROWS.map((r, i) => {
        const on = i === active;
        return (
          <div
            key={r.range}
            role="listitem"
            aria-current={on || undefined}
            className="flex items-center gap-3 rounded-xl border px-3 py-2.5 transition-all duration-300"
            style={
              on
                ? { borderColor: `${r.c}66`, background: `${r.c}14`, boxShadow: `0 0 18px ${r.c}33`, transform: "scale(1.02)" }
                : { borderColor: "rgba(255,255,255,0.06)", background: "rgba(255,255,255,0.02)" }
            }
          >
            <span
              className="grid h-9 w-[86px] shrink-0 place-items-center rounded-lg text-[13px] font-bold tabular-nums text-white"
              style={{ background: r.c, boxShadow: on ? `0 0 14px ${r.c}88` : undefined, textShadow: "0 1px 2px rgba(0,0,0,0.35)" }}
            >
              {r.range}
            </span>
            <span className={`min-w-0 text-xs leading-snug ${on ? "font-semibold text-ink" : "text-ink-muted"}`}>{words[r.key]}</span>
          </div>
        );
      })}
    </div>
  );
}
