import { ACCENTS, tint } from "@/lib/colors";

/**
 * Mountain cross-section for the /ski page: shows how conditions change with altitude —
 * the snow line (freezing level) drawn across a peak silhouette, snow above / bare-or-rain
 * below, plus base/mid/summit altitude bands with the temperature at each (dry-adiabatic
 * lapse ≈ 6.5 °C/km). The summit is an estimate (base + ~1400 m of vertical) since the
 * curated dataset has no per-resort top elevation. Pure server-rendered SVG + CSS shimmer.
 */
export interface AltitudeLabels { summit: string; mid: string; base: string; snow: string; bare: string; snowLine: string; allSnow: string; noSnow: string }
const EN_ALT: AltitudeLabels = { summit: "Summit", mid: "Mid-mountain", base: "Base", snow: "snow", bare: "bare", snowLine: "Snow line {m} m", allSnow: "Snow line below base — all snow", noSnow: "Snow line above summit — bare" };

export function AltitudeProfile({ baseM, snowLineM, baseTemp, labels = EN_ALT }: { baseM: number; snowLineM: number | null; baseTemp: number; labels?: AltitudeLabels }) {
  const summitM = baseM + 1400;
  const span = summitM - baseM;
  const LAPSE = 6.5; // °C per 1000 m
  const tempAt = (alt: number) => baseTemp - (LAPSE * (alt - baseM)) / 1000;

  const W = 340;
  const H = 200;
  const top = 16;
  const bottom = 182;
  const yFor = (alt: number) => bottom - Math.max(0, Math.min(1, (alt - baseM) / span)) * (bottom - top);

  // Snow line position (clamped into the drawn range); note whether it's off-scale.
  const slClamped = snowLineM == null ? summitM + 1 : Math.max(baseM - 200, Math.min(summitM + 200, snowLineM));
  const snowLineY = yFor(slClamped);
  const allSnow = snowLineM != null && snowLineM <= baseM;
  const noSnow = snowLineM != null && snowLineM >= summitM;

  const mid = baseM + Math.round(span / 2);
  const bands = [
    { name: labels.summit, alt: summitM, est: true },
    { name: labels.mid, alt: mid, est: false },
    { name: labels.base, alt: baseM, est: false },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-center">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`${labels.base} – ${labels.summit}`}>
        <style>{`@keyframes apshim{0%,100%{opacity:.55}50%{opacity:1}}.apsl{animation:apshim 3.5s ease-in-out infinite}@media(prefers-reduced-motion:reduce){.apsl{animation:none}}`}</style>
        <defs>
          <clipPath id="apMtn"><path d="M8 182 L 96 70 L 150 118 L 220 40 L 300 120 L 332 182 Z" /></clipPath>
          <linearGradient id="apSnow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#dbe7f4" /></linearGradient>
          <linearGradient id="apRock" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6b788f" /><stop offset="1" stopColor="#464f61" /></linearGradient>
        </defs>

        {/* rock/bare base, then snow above the snow line — clipped to the peak silhouette */}
        <g clipPath="url(#apMtn)">
          <rect x="0" y={top - 4} width={W} height={H} fill="url(#apRock)" />
          <rect x="0" y={top - 4} width={W} height={Math.max(0, snowLineY - (top - 4))} fill="url(#apSnow)" />
        </g>
        <path d="M8 182 L 96 70 L 150 118 L 220 40 L 300 120 L 332 182 Z" fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="1" />

        {/* snow line */}
        {!allSnow && !noSnow && snowLineM != null && (
          <g className="apsl">
            <line x1="8" y1={snowLineY} x2="332" y2={snowLineY} stroke={ACCENTS.info} strokeWidth="1.5" strokeDasharray="5 4" />
            <rect x="238" y={snowLineY - 18} width="96" height="15" rx="4" fill="#0b1220" opacity="0.7" />
            <text x="286" y={snowLineY - 7} textAnchor="middle" fontSize="10" fill={ACCENTS.info}>{labels.snowLine.replace("{m}", String(Math.round(snowLineM)))}</text>
          </g>
        )}
        {allSnow && <text x="170" y="176" textAnchor="middle" fontSize="10" fill={ACCENTS.info}>{labels.allSnow}</text>}
        {noSnow && <text x="170" y="30" textAnchor="middle" fontSize="10" fill={ACCENTS.mod}>{labels.noSnow}</text>}
      </svg>

      <div className="grid grid-cols-3 gap-2 sm:grid-cols-1 sm:gap-1.5">
        {bands.map((b) => {
          const t = tempAt(b.alt);
          const snowy = snowLineM == null ? t < 0 : b.alt >= snowLineM;
          return (
            <div key={b.name} className="inset-surface rounded-xl px-2.5 py-2">
              <div className="text-[10px] font-semibold uppercase tracking-wide text-ink-dim">{b.name}{b.est ? "*" : ""}</div>
              <div className="tnum text-sm font-semibold text-ink">{b.alt} m</div>
              <div className="mt-0.5 flex items-center gap-1.5 text-[11px] tnum">
                <span style={{ color: t <= 0 ? ACCENTS.cold : ACCENTS.hot }}>{Math.round(t)} °C</span>
                <span className="rounded-full px-1.5 py-0.5 text-[10px] font-semibold" style={{ background: snowy ? tint(ACCENTS.info, 13) : tint(ACCENTS.mod, 13), color: snowy ? ACCENTS.info : ACCENTS.mod }}>{snowy ? labels.snow : labels.bare}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
