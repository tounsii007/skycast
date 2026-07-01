// Sun trajectory arc with the sun positioned by daytime progress (0..1). Pure SVG.
export function SunArc({ progress, className = "" }: { progress: number; className?: string }) {
  const p = Math.max(0, Math.min(1, progress));
  const W = 300, H = 120, pad = 20;
  const x = pad + (W - 2 * pad) * p;
  // parabola: y = base - amp * sin(pi*p)
  const base = H - 18;
  const amp = 78;
  const y = base - amp * Math.sin(Math.PI * p);
  const arc = `M ${pad} ${base} Q ${W / 2} ${base - amp * 1.4} ${W - pad} ${base}`;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={className} preserveAspectRatio="none">
      <defs>
        <linearGradient id="sunline" x1="0" x2="1">
          <stop offset="0" stopColor="#facc15" stopOpacity="0.2" />
          <stop offset="0.5" stopColor="#facc15" stopOpacity="0.9" />
          <stop offset="1" stopColor="#f97316" stopOpacity="0.2" />
        </linearGradient>
      </defs>
      <path d={arc} fill="none" stroke="url(#sunline)" strokeWidth="2" strokeDasharray="4 5" />
      {/* horizon */}
      <line x1={pad} y1={base} x2={W - pad} y2={base} stroke="rgba(148,163,184,0.25)" strokeWidth="1" />
      {/* sun */}
      <circle cx={x} cy={y} r="9" fill="#facc15" />
      <circle cx={x} cy={y} r="16" fill="#facc15" opacity="0.25" />
    </svg>
  );
}
