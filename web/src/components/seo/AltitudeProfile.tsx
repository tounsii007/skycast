import { Snowflake } from "lucide-react";
import { ACCENTS, tint } from "@/lib/colors";
import { wideRange } from "@/lib/i18n-punctuation";
import { lengthUnit } from "@/lib/units";

/**
 * Mountain cross-section for the /ski page: shows how conditions change with altitude — the snow
 * line (freezing level) drawn across a ridge, snow above / bare-or-rain below, the base/mid/summit
 * stations as altitude guides, and a card per station with the temperature there (lapse
 * ≈ 6.5 °C/km). The summit is an estimate (base + ~1400 m of vertical) since the curated dataset
 * has no per-resort top elevation. Pure server-rendered SVG + HTML, CSS shimmer only.
 *
 * Layout (v1.26.62): the SVG stretches to a FIXED-HEIGHT box (preserveAspectRatio="none"), so an
 * altitude sits at the same percentage in the drawing and in the HTML overlays, and every label is
 * crisp CSS text at a fixed size. The previous 340×200 viewBox scaled with the card — on desktop it
 * grew to ~800 px tall and its 10-unit snow-line text outgrew a fixed 96-unit pill — and the three
 * stations were not drawn at all, so the cards had nothing in the picture to point at.
 */
export interface AltitudeLabels { summit: string; mid: string; base: string; snow: string; bare: string; snowLine: string; allSnow: string; noSnow: string }
const EN_ALT: AltitudeLabels = { summit: "Summit", mid: "Mid-mountain", base: "Base", snow: "snow", bare: "bare", snowLine: "Snow line {m} m", allSnow: "Snow line below base — all snow", noSnow: "Snow line above summit — bare" };

// Drawing space. TOP/BOTTOM are the summit/base altitudes; the ridge's highest point is exactly TOP,
// so the summit guide touches the peak instead of floating above it.
const VB_W = 340;
const VB_H = 200;
const TOP = 16;
const BOTTOM = 182;
const RIDGE = "M0 200 L0 152 L44 108 L86 134 L148 60 L182 86 L212 16 L262 98 L294 76 L340 144 L340 200 Z";
const BACK_RIDGE = "M0 200 L0 118 L58 82 L112 112 L168 64 L236 102 L300 52 L340 88 L340 200 Z";
const SNOW_DOT = ACCENTS.info;
const BARE_DOT = ACCENTS.mod;
const PILL = "rounded-full bg-[#0b1220]/80 text-white shadow-sm backdrop-blur-sm";

export function AltitudeProfile({ baseM, snowLineM, baseTemp, labels = EN_ALT, lang = "en" }: { baseM: number; snowLineM: number | null; baseTemp: number; labels?: AltitudeLabels; lang?: string }) {
  // Die Einheit gehoert der Sprache, nicht der Grafik: die Vorlagen daneben schreiben in
  // ar, fa, ru und uk ihr eigenes Zeichen, das Etikett hier stand fest auf "m".
  const UM = lengthUnit(lang);
  const summitM = baseM + 1400;
  const span = summitM - baseM;
  const LAPSE = 6.5; // °C per 1000 m
  const tempAt = (alt: number) => baseTemp - (LAPSE * (alt - baseM)) / 1000;
  const yFor = (alt: number) => BOTTOM - Math.max(0, Math.min(1, (alt - baseM) / span)) * (BOTTOM - TOP);
  const pct = (alt: number) => (yFor(alt) / VB_H) * 100;

  const allSnow = snowLineM != null && snowLineM <= baseM;
  const noSnow = snowLineM != null && snowLineM >= summitM;
  const showLine = snowLineM != null && !allSnow && !noSnow;
  // Height of the snow fill from the top of the drawing: everything above the line; all of it when
  // the line is under the base; none when it is above the summit or unknown.
  const snowY = allSnow ? VB_H : showLine ? yFor(snowLineM) : 0;
  const linePct = showLine ? pct(snowLineM) : 0;
  // Close to the summit there is no room above the line for the pill — put it underneath.
  const labelBelow = linePct < 22;

  const mid = baseM + Math.round(span / 2);
  const bands = [
    { key: "summit", name: labels.summit, alt: summitM, est: true },
    { key: "mid", name: labels.mid, alt: mid, est: false },
    { key: "base", name: labels.base, alt: baseM, est: false },
  ].map((b) => {
    const temp = tempAt(b.alt);
    return { ...b, temp, snowy: snowLineM == null ? temp < 0 : b.alt >= snowLineM };
  });

  return (
    <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_12.5rem]">
      <div
        role="group"
        aria-label={wideRange(labels.base, labels.summit, lang)}
        className="relative h-52 overflow-hidden rounded-2xl sm:h-60 lg:h-auto lg:min-h-60"
        style={{ background: `linear-gradient(to bottom, ${tint(ACCENTS.info, 16)}, ${tint(ACCENTS.info, 4)})` }}
      >
        <svg viewBox={`0 0 ${VB_W} ${VB_H}`} preserveAspectRatio="none" className="absolute inset-0 size-full text-ink" aria-hidden="true">
          <style>{`@keyframes apshim{0%,100%{opacity:.6}50%{opacity:1}}.apsl{animation:apshim 3.5s ease-in-out infinite}@media(prefers-reduced-motion:reduce){.apsl{animation:none}}`}</style>
          <defs>
            <clipPath id="apMtn"><path d={RIDGE} /></clipPath>
            <linearGradient id="apSnow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#c3d5ea" /></linearGradient>
            <linearGradient id="apRock" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6b788f" /><stop offset="1" stopColor="#3f4758" /></linearGradient>
          </defs>

          {/* a paler ridge behind for depth */}
          <path d={BACK_RIDGE} fill="currentColor" fillOpacity={0.07} />

          {/* rock below, snow above the snow line — clipped to the ridge */}
          <g clipPath="url(#apMtn)">
            <rect x="0" y="0" width={VB_W} height={VB_H} fill="url(#apRock)" />
            {snowY > 0 && <rect x="0" y="0" width={VB_W} height={snowY} fill="url(#apSnow)" />}
          </g>
          {/* outline in the ink colour: the white snowcaps otherwise dissolve into the light sky */}
          <path d={RIDGE} fill="none" stroke="currentColor" strokeOpacity={0.28} strokeWidth="1.25" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />

          {/* station guides */}
          {bands.map((b) => (
            <line key={b.key} x1="0" x2={VB_W} y1={yFor(b.alt)} y2={yFor(b.alt)} stroke="currentColor" strokeOpacity={0.3} strokeWidth="1" strokeDasharray="2 4" vectorEffect="non-scaling-stroke" />
          ))}

          {/* snow line */}
          {showLine && (
            <line className="apsl" x1="0" x2={VB_W} y1={yFor(snowLineM)} y2={yFor(snowLineM)} stroke={ACCENTS.info} strokeWidth="2" strokeDasharray="7 5" vectorEffect="non-scaling-stroke" />
          )}
        </svg>

        {/* station altitudes, on the guides */}
        {bands.map((b) => (
          <span
            key={b.key}
            data-station={b.key}
            className="absolute start-2 inline-flex -translate-y-1/2 items-center gap-1 rounded-md bg-black/45 px-1.5 py-0.5 text-[10px] font-semibold text-white tnum backdrop-blur-sm"
            style={{ top: `${pct(b.alt)}%` }}
          >
            <span aria-hidden="true" className="size-1.5 rounded-full" style={{ background: b.snowy ? SNOW_DOT : BARE_DOT }} />
            {b.alt} {UM}
          </span>
        ))}

        {/* snow-line label: sized by its text, never by the drawing */}
        {showLine && (
          <span
            data-snowline
            className={`absolute end-2 inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold tnum ${PILL} ${labelBelow ? "translate-y-1.5" : "-translate-y-[calc(100%+6px)]"}`}
            style={{ top: `${linePct}%` }}
          >
            <Snowflake className="size-3" style={{ color: "#9ad0ff" }} aria-hidden="true" />
            {labels.snowLine.replace("{m}", String(Math.round(snowLineM)))}
          </span>
        )}
        {allSnow && (
          <span className={`absolute inset-x-0 bottom-2 mx-auto w-fit max-w-[92%] px-2.5 py-1 text-center text-[11px] font-semibold ${PILL}`}>{labels.allSnow}</span>
        )}
        {noSnow && (
          <span className={`absolute inset-x-0 top-2 mx-auto w-fit max-w-[92%] px-2.5 py-1 text-center text-[11px] font-semibold ${PILL}`}>{labels.noSnow}</span>
        )}
      </div>

      <ul className="grid grid-cols-3 gap-2 lg:grid-cols-1 lg:grid-rows-3">
        {bands.map((b) => (
          <li key={b.key} className="inset-surface flex min-w-0 flex-col justify-center rounded-xl px-2.5 py-2">
            {/* Three columns on a phone: uppercase + tracking split "MITTELSTA-TION"; caps only from sm. */}
            <div className="flex items-center gap-1.5 text-[10px] font-semibold text-ink-dim sm:uppercase sm:tracking-wide">
              <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full" style={{ background: b.snowy ? SNOW_DOT : BARE_DOT }} />
              <span className="min-w-0 hyphens-auto break-words">{b.name}{b.est ? "*" : ""}</span>
            </div>
            <div className="tnum text-sm font-semibold text-ink">{b.alt} {UM}</div>
            <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] tnum">
              <span style={{ color: b.temp <= 0 ? ACCENTS.cold : ACCENTS.hot }}>{Math.round(b.temp)} °C</span>
              <span className="rounded-full px-1.5 py-0.5 text-[10px] font-semibold" style={{ background: b.snowy ? tint(SNOW_DOT, 13) : tint(BARE_DOT, 13), color: b.snowy ? SNOW_DOT : BARE_DOT }}>{b.snowy ? labels.snow : labels.bare}</span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
