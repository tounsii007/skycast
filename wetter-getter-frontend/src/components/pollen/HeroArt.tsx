// Decorative dandelion-meadow illustration for the pollen hero — pure SVG,
// glowing seed heads on dark meadow silhouette (mirrors the UX mock's artwork).
export function HeroArt() {
  const head = (cx: number, cy: number, r: number, o: number) => (
    <g opacity={o}>
      <circle cx={cx} cy={cy} r={r * 1.9} fill="url(#pollen-glow)" />
      <circle cx={cx} cy={cy} r={r * 0.28} fill="#fde68a" />
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2;
        const x2 = cx + Math.cos(a) * r;
        const y2 = cy + Math.sin(a) * r;
        return (
          <g key={i}>
            <line x1={cx} y1={cy} x2={x2} y2={y2} stroke="#fcd34d" strokeWidth="0.7" opacity="0.8" />
            <circle cx={x2} cy={y2} r="1.3" fill="#fef3c7" />
          </g>
        );
      })}
    </g>
  );
  return (
    <svg
      aria-hidden
      viewBox="0 0 420 130"
      preserveAspectRatio="xMaxYMax meet"
      className="pointer-events-none absolute bottom-0 right-0 h-[68%] w-auto max-w-[55%] opacity-80"
    >
      <defs>
        <radialGradient id="pollen-glow">
          <stop offset="0%" stopColor="#facc15" stopOpacity="0.45" />
          <stop offset="60%" stopColor="#f59e0b" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="pollen-meadow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1a2f1f" stopOpacity="0" />
          <stop offset="100%" stopColor="#14532d" stopOpacity="0.5" />
        </linearGradient>
      </defs>
      {/* meadow silhouette */}
      <path d="M0 130 Q 80 96 160 112 T 300 104 T 420 96 L 420 130 Z" fill="url(#pollen-meadow)" />
      {/* stems */}
      {[[330, 128, 322, 58], [376, 128, 382, 76], [262, 128, 254, 92], [408, 128, 405, 96]].map(([x1, y1, x2, y2], i) => (
        <path key={i} d={`M ${x1} ${y1} Q ${(x1 + x2) / 2 + 6} ${(y1 + y2) / 2} ${x2} ${y2}`} stroke="#3f6212" strokeWidth="1.6" fill="none" opacity="0.7" />
      ))}
      {/* seed heads */}
      {head(322, 52, 16, 0.95)}
      {head(382, 72, 11, 0.75)}
      {head(254, 88, 8, 0.55)}
      {head(405, 93, 6, 0.45)}
      {/* drifting seeds */}
      {[[290, 34], [345, 22], [368, 44], [240, 60], [310, 70]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="1.4" fill="#fef3c7" opacity={0.5 - i * 0.06} />
      ))}
    </svg>
  );
}
