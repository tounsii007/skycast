// Stylised, self-contained radar/map visual (no external tiles). Renders a dark
// landmass with animated precipitation cells and a few city labels — matches the
// dashboard "Wetterradar" card and the full map hero without any tile dependency.
export function RadarMini({
  cities = [
    { name: "Hamburg", x: 120, y: 60 },
    { name: "Berlin", x: 205, y: 95 },
    { name: "Köln", x: 70, y: 140 },
    { name: "Frankfurt", x: 110, y: 165 },
    { name: "München", x: 175, y: 215 },
  ],
  showLabels = true,
  showCells = true,
  className = "",
}: {
  cities?: { name: string; x: number; y: number }[];
  showLabels?: boolean;
  showCells?: boolean;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 300 260" className={className} preserveAspectRatio="xMidYMid slice">
      <defs>
        <radialGradient id="land" cx="45%" cy="40%" r="75%">
          <stop offset="0" stopColor="#0d2033" />
          <stop offset="1" stopColor="#061019" />
        </radialGradient>
        <filter id="soft"><feGaussianBlur stdDeviation="8" /></filter>
      </defs>
      <rect width="300" height="260" fill="url(#land)" />
      {/* grid */}
      {Array.from({ length: 8 }).map((_, i) => (
        <line key={`h${i}`} x1="0" y1={i * 33} x2="300" y2={i * 33} stroke="rgba(148,163,184,0.06)" />
      ))}
      {Array.from({ length: 9 }).map((_, i) => (
        <line key={`v${i}`} x1={i * 33} y1="0" x2={i * 33} y2="260" stroke="rgba(148,163,184,0.06)" />
      ))}
      {/* landmass blob */}
      <path
        d="M95 30 C150 20 205 35 220 70 C245 95 240 150 210 185 C195 225 150 240 120 220 C80 210 55 175 60 140 C55 100 65 55 95 30 Z"
        fill="rgba(34,197,94,0.05)"
        stroke="rgba(56,189,248,0.15)"
        strokeWidth="1"
      />
      {/* precipitation cells */}
      {showCells && (
      <g filter="url(#soft)" opacity="0.75">
        <circle cx="185" cy="105" r="26" fill="#22c55e" opacity="0.5">
          <animate attributeName="r" values="24;30;24" dur="6s" repeatCount="indefinite" />
        </circle>
        <circle cx="200" cy="110" r="12" fill="#facc15" opacity="0.55" />
        <circle cx="120" cy="150" r="20" fill="#22c55e" opacity="0.4" />
        <circle cx="165" cy="200" r="16" fill="#38bdf8" opacity="0.4">
          <animate attributeName="r" values="14;20;14" dur="7s" repeatCount="indefinite" />
        </circle>
        <circle cx="205" cy="108" r="6" fill="#f97316" opacity="0.7" />
      </g>
      )}
      {/* rotating radar sweep — a live scanning line with a fading trailing sector */}
      {showCells && (
        <g transform="translate(150 130)">
          <defs>
            <linearGradient id="sweep" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#38bdf8" stopOpacity="0" />
              <stop offset="1" stopColor="#38bdf8" stopOpacity="0.5" />
            </linearGradient>
          </defs>
          <g>
            <path d="M0 0 L150 -26 A152 152 0 0 1 150 26 Z" fill="url(#sweep)" opacity="0.5" />
            <line x1="0" y1="0" x2="152" y2="0" stroke="#7dd3fc" strokeWidth="1.5" opacity="0.85" />
            <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="4s" repeatCount="indefinite" />
          </g>
        </g>
      )}

      {/* city markers (dots always; labels only when scale is small — the full-page
          map draws its own fixed-size HTML labels via showLabels=false) */}
      {cities.map((c) => (
        <g key={c.name}>
          <circle cx={c.x} cy={c.y} r="2.5" fill="#f8fafc" />
          <circle cx={c.x} cy={c.y} r="5" fill="none" stroke="#f8fafc" strokeOpacity="0.4" />
          {showLabels && (
            <text x={c.x + 8} y={c.y + 4} fontSize="10" fill="rgba(248,250,252,0.8)" fontWeight="500">{c.name}</text>
          )}
        </g>
      ))}
    </svg>
  );
}
