// Sun trajectory arc with a modern, glowing sun positioned by daytime progress (0..1).
// Pure SVG: gradient day-band fill under the arc, dashed path, soft-glow sun with rays.
export function SunArc({ progress, className = "" }: { progress: number; className?: string }) {
  const p = Math.max(0, Math.min(1, progress));
  const W = 300, H = 120, pad = 22;
  const base = H - 16;
  const amp = 74;
  const x = pad + (W - 2 * pad) * p;
  const y = base - amp * Math.sin(Math.PI * p);
  const arc = `M ${pad} ${base} Q ${W / 2} ${base - amp * 1.42} ${W - pad} ${base}`;
  const isUp = p > 0.02 && p < 0.98;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={className} preserveAspectRatio="none">
      <defs>
        <linearGradient id="sun-line" x1="0" x2="1">
          <stop offset="0" stopColor="#facc15" stopOpacity="0.15" />
          <stop offset="0.5" stopColor="#facc15" stopOpacity="0.95" />
          <stop offset="1" stopColor="#f97316" stopOpacity="0.15" />
        </linearGradient>
        <linearGradient id="sun-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#facc15" stopOpacity="0.18" />
          <stop offset="1" stopColor="#facc15" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="sun-core" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#fffbeb" />
          <stop offset="45%" stopColor="#fde047" />
          <stop offset="100%" stopColor="#f59e0b" />
        </radialGradient>
        <radialGradient id="sun-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#facc15" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#facc15" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* day-band fill under the arc */}
      <path d={`${arc} L ${W - pad} ${base} L ${pad} ${base} Z`} fill="url(#sun-fill)" />
      {/* horizon */}
      <line x1={pad - 6} y1={base} x2={W - pad + 6} y2={base} stroke="rgba(148,163,184,0.22)" strokeWidth="1" />
      {/* arc path */}
      <path d={arc} fill="none" stroke="url(#sun-line)" strokeWidth="2.5" strokeDasharray="1 7" strokeLinecap="round" />

      {/* sun */}
      {isUp && (
        <g>
          <circle cx={x} cy={y} r="22" fill="url(#sun-glow)" />
          {/* rays */}
          {Array.from({ length: 8 }).map((_, i) => {
            const a = (i / 8) * Math.PI * 2;
            const r1 = 11.5, r2 = 15.5;
            return (
              <line
                key={i}
                x1={x + Math.cos(a) * r1} y1={y + Math.sin(a) * r1}
                x2={x + Math.cos(a) * r2} y2={y + Math.sin(a) * r2}
                stroke="#fde047" strokeOpacity="0.85" strokeWidth="1.6" strokeLinecap="round"
              />
            );
          })}
          <circle cx={x} cy={y} r="8" fill="url(#sun-core)" />
        </g>
      )}
    </svg>
  );
}
