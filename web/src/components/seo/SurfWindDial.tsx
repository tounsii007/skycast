// Wind-vs-swell compass dial for a surf break. Pure presentational server component: draws the
// incoming SWELL and the WIND as two arrows pointing at the break in the centre. When they come
// from OPPOSITE sides (wind against the swell) the wind is offshore and grooms the wave — you see
// it at a glance; from the SAME side it is onshore. The wind arrow is tinted by the shore band.
import { compass, compassRose } from "@/lib/units";

/** Compass bearing (0 = N, clockwise) → SVG point at radius r around centre (100,100). */
function pt(deg: number, r: number): [number, number] {
  const a = (deg * Math.PI) / 180;
  return [100 + r * Math.sin(a), 100 - r * Math.cos(a)];
}
const f = (n: number) => n.toFixed(1);

/** An arrow of colour `color` coming FROM bearing `deg`, pointing inward to the centre. */
function Arrow({ deg, color, rOut, rIn, width }: { deg: number; color: string; rOut: number; rIn: number; width: number }) {
  const [x1, y1] = pt(deg, rOut);
  const [sx, sy] = pt(deg, rIn + 9); // shaft stops short of the head
  const [hx, hy] = pt(deg, rIn); // head tip
  // Head base corners: step back along the bearing, then offset perpendicular.
  const [bx, by] = pt(deg, rIn + 11);
  const perpA = ((deg + 90) * Math.PI) / 180;
  const ox = Math.cos(perpA) * 5.5;
  const oy = Math.sin(perpA) * 5.5;
  return (
    <g>
      <line x1={f(x1)} y1={f(y1)} x2={f(sx)} y2={f(sy)} stroke={color} strokeWidth={width} strokeLinecap="round" />
      <polygon points={`${f(hx)},${f(hy)} ${f(bx + ox)},${f(by + oy)} ${f(bx - ox)},${f(by - oy)}`} fill={color} />
    </g>
  );
}

export function SurfWindDial({
  windFrom,
  swellFrom,
  windColor,
  swellColor,
  windLabel,
  swellLabel,
  lang,
}: {
  windFrom: number;
  swellFrom: number;
  windColor: string;
  swellColor: string;
  windLabel: string;
  swellLabel: string;
  /** Picks the cardinal letters (French O for west; S is north in cs/sk/sl/hr). */
  lang?: string;
}) {
  const ticks = [0, 90, 180, 270];
  // The cardinals come from the language's own rose (lib/units): French writes O for the west
  // point, Czech/Slovak/Slovene S-V-J-Z and Croatian S-I-J-Z — where S is NORTH.
  const rose = compassRose(lang);
  const labels: Record<number, string> = { 0: rose[0], 90: rose[4], 180: rose[8], 270: rose[12] };
  return (
    <svg viewBox="0 0 200 200" className="h-40 w-40 shrink-0" role="img" aria-label={`${windLabel} ${compass(windFrom, lang)} · ${swellLabel} ${compass(swellFrom, lang)}`}>
      {/* dial */}
      <circle cx="100" cy="100" r="84" fill="none" stroke="currentColor" strokeOpacity="0.14" strokeWidth="1.5" />
      <circle cx="100" cy="100" r="60" fill="none" stroke="currentColor" strokeOpacity="0.08" strokeWidth="1" />
      {/* cardinal ticks + labels */}
      {ticks.map((d) => {
        const [ox, oy] = pt(d, 84);
        const [ix, iy] = pt(d, 76);
        const [lx, ly] = pt(d, 96);
        return (
          <g key={d}>
            <line x1={f(ox)} y1={f(oy)} x2={f(ix)} y2={f(iy)} stroke="currentColor" strokeOpacity="0.35" strokeWidth="1.5" />
            <text x={f(lx)} y={f(ly)} textAnchor="middle" dominantBaseline="central" fontSize="11" fontWeight="600" fill="currentColor" fillOpacity="0.5">
              {labels[d]}
            </text>
          </g>
        );
      })}
      {/* swell (incoming), then wind on top */}
      <Arrow deg={swellFrom} color={swellColor} rOut={72} rIn={30} width={5} />
      <Arrow deg={windFrom} color={windColor} rOut={72} rIn={14} width={3.5} />
      {/* break at centre */}
      <circle cx="100" cy="100" r="4.5" fill="currentColor" fillOpacity="0.85" />
    </svg>
  );
}
