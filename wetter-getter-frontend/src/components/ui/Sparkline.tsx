// Pure-SVG area sparkline — no chart library, renders identically on server and client
// (Recharts' ResponsiveContainer measures 0px under React 19 here). Scales to its box.
export function Sparkline({
  data,
  color = "#38bdf8",
  height = 140,
  fill = true,
  labels,
  className = "",
}: {
  data: number[];
  color?: string;
  height?: number;
  fill?: boolean;
  labels?: string[];
  className?: string;
}) {
  const W = 600;
  const H = 160;
  const padY = 16;
  if (!data || data.length < 2) return <div style={{ height }} className={className} />;

  const min = Math.min(...data);
  const max = Math.max(...data);
  const span = max - min || 1;
  const stepX = W / (data.length - 1);
  const toXY = (v: number, i: number) => {
    const x = i * stepX;
    const y = padY + (1 - (v - min) / span) * (H - 2 * padY);
    return [x, y] as const;
  };
  const pts = data.map(toXY);
  const line = pts.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const area = `${line} L${W},${H} L0,${H} Z`;
  const gid = `spk-${color.replace(/[^a-z0-9]/gi, "")}`;

  return (
    <div className={className}>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height={height} preserveAspectRatio="none">
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.35} />
            <stop offset="100%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        {fill && <path d={area} fill={`url(#${gid})`} />}
        <path d={line} fill="none" stroke={color} strokeWidth={2.5} vectorEffect="non-scaling-stroke" strokeLinejoin="round" strokeLinecap="round" />
        {pts.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={2.5} fill={color} vectorEffect="non-scaling-stroke" opacity={data.length > 30 ? 0 : 0.9} />
        ))}
      </svg>
      {labels && (
        <div className="mt-1 flex justify-between px-1 text-[10px] text-ink-faint">
          {labels.map((l, i) => <span key={i}>{l}</span>)}
        </div>
      )}
    </div>
  );
}
