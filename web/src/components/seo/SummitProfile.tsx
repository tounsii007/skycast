// Inline SVG cross-section of a peak for the richer (tier ≥ 2) /mountains pages: a stylised
// mountain silhouette with the valley / mid-station / summit stages marked at their real heights
// and interpolated temperatures, plus the freezing-level (0 °C) line drawn across it — so a reader
// sees at a glance how much colder the summit is and where snow begins. Pure server component,
// no client JS; theme-aware via currentColor + explicit cold/rock fills.

export interface ProfileStage {
  altM: number;
  tempC: number | null;
  kind: "valley" | "mid" | "summit";
  label: string; // localised stage name
}

export function SummitProfile({
  stages,
  freezingLevelM,
  freezingLabel,
  fmtTemp,
  fmtAlt,
  label,
}: {
  stages: ProfileStage[];
  freezingLevelM: number | null;
  freezingLabel: string;
  fmtTemp: (v: number | null) => string;
  fmtAlt: (v: number) => string;
  /** Was ein Bildschirmleser fuer die Grafik ansagt. Die umgebende <section> traegt dieselbe
   *  uebersetzte Ueberschrift; ohne diese Prop stand hier als einziges Englisch. */
  label?: string;
}) {
  const W = 420;
  const H = 240;
  const padTop = 24;
  const padBottom = 34;
  const baseY = H - padBottom;
  const peakY = padTop;

  const summit = stages.find((s) => s.kind === "summit")!;
  const valley = stages.find((s) => s.kind === "valley") ?? stages[0];
  const loAlt = Math.min(valley.altM, freezingLevelM ?? valley.altM);
  const hiAlt = Math.max(summit.altM, freezingLevelM ?? summit.altM);
  const span = Math.max(1, hiAlt - loAlt);
  const yOf = (alt: number) => baseY - ((alt - loAlt) / span) * (baseY - peakY);

  // Mountain silhouette: a soft asymmetric massif peaking at the summit.
  const apexX = W * 0.5;
  const sil = `M0,${baseY} L${W * 0.16},${baseY - 14} L${W * 0.34},${yOf(valley.altM + (summit.altM - valley.altM) * 0.45)} L${apexX},${peakY} L${W * 0.7},${yOf(valley.altM + (summit.altM - valley.altM) * 0.5)} L${W * 0.86},${baseY - 18} L${W},${baseY} Z`;

  const fzY = freezingLevelM != null ? Math.min(baseY, Math.max(peakY - 6, yOf(freezingLevelM))) : null;
  const rock = "#6b7280";
  const rockDark = "#4b5563";
  // Die Farbe der Nullgradgrenze — Linie UND Beschriftung. Als Theme-Marke, nicht als Hex:
  // `#7fb2ff` auf dem hellen Glas ergab fuer die 10-px-Beschriftung 1,93:1, und zwar auf jedem
  // der 1.410 Querschnitte (gemessen 04.10.2026). Im dunklen Thema war derselbe Wert in
  // Ordnung, weshalb es nur im hellen auffiel — und nur, wenn man SVG-Text mitmisst, was eine
  // Sonde auf `span, div, p` nicht tut.
  const cold = "var(--color-frost)";
  const snow = "#eaf2ff";

  return (
    <div dir="ltr" className="w-full overflow-x-auto">
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={label ?? "Altitude cross-section"} style={{ maxWidth: 560 }}>
        <defs>
          <linearGradient id="mtnRock" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={rock} />
            <stop offset="100%" stopColor={rockDark} />
          </linearGradient>
          <clipPath id="mtnClip"><path d={sil} /></clipPath>
        </defs>

        {/* Massif */}
        <path d={sil} fill="url(#mtnRock)" />
        {/* Snow cap above the freezing line (clipped to the silhouette) */}
        {fzY != null && (
          <g clipPath="url(#mtnClip)">
            <rect x="0" y={peakY - 8} width={W} height={fzY - (peakY - 8)} fill={snow} opacity="0.92" />
          </g>
        )}

        {/* Freezing-level line */}
        {fzY != null && (
          <g>
            <line x1="0" y1={fzY} x2={W} y2={fzY} stroke={cold} strokeWidth="1.5" strokeDasharray="5 4" />
            <text x={W - 4} y={fzY - 4} textAnchor="end" fontSize="10" fontWeight="600" fill={cold}>
              {freezingLabel} {freezingLevelM != null ? fmtAlt(freezingLevelM) : ""}
            </text>
          </g>
        )}

        {/* Stage markers */}
        {stages.map((s) => {
          const y = yOf(s.altM);
          const x = s.kind === "summit" ? apexX : s.kind === "valley" ? W * 0.2 : W * 0.36;
          const anchor = s.kind === "summit" ? "middle" : "start";
          const tx = s.kind === "summit" ? apexX : x + 10;
          const ty = s.kind === "summit" ? peakY - 8 : y;
          return (
            <g key={s.kind}>
              <circle cx={x} cy={y} r="3.5" fill="#fff" stroke={rockDark} strokeWidth="1.5" />
              <text x={tx} y={ty} textAnchor={anchor} fontSize="11" fontWeight="700" fill="currentColor">
                {fmtTemp(s.tempC)}
              </text>
              <text x={tx} y={ty + 13} textAnchor={anchor} fontSize="9" fill="currentColor" opacity="0.65">
                {s.label} · {fmtAlt(s.altM)}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
