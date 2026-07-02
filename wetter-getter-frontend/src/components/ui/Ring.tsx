// Circular progress ring (AQI / pollen / activity scores). value/max drives the arc.
export function Ring({
  value,
  max = 100,
  color = "#22c55e",
  size = 92,
  stroke = 8,
  glow = false,
  children,
}: {
  value: number;
  max?: number;
  color?: string;
  size?: number;
  stroke?: number;
  glow?: boolean;
  children?: React.ReactNode;
}) {
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(1, value / max));
  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={circ * (1 - pct)}
          style={{ transition: "stroke-dashoffset 0.8s cubic-bezier(0.22,1,0.36,1)", filter: glow ? `drop-shadow(0 0 ${Math.round(stroke * 0.9)}px ${color}66)` : undefined }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center">{children}</div>
    </div>
  );
}
