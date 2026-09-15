"use client";

// Themed animated hero scene for a generic /event-weather/<slug> page — the counterpart to
// OktoberfestScene, but driven by an EventTheme so one component dresses ~90 events. It's a
// self-contained decorative SVG (sky + drifting clouds/stars + a theme-specific motif); it
// carries NO data and is aria-hidden. All motion is CSS keyframes (nothing on the JS main
// thread) and it fully stills under prefers-reduced-motion. Night themes swap to a starfield.
import { useReducedMotion } from "framer-motion";
import type { EventTheme } from "@/lib/seo/event-theme";
import { NIGHT_THEMES } from "@/lib/seo/event-theme";
import { svgCoord } from "@/lib/svg-coord";

// Per-theme sky gradient stops [top, bottom]. Day themes get an airy blue; the accent colour
// tints the foreground motif.
const SKY: Record<EventTheme, { sky: [string, string]; accent: string }> = {
  festival: { sky: ["#4f8ff0", "#a9d0ff"], accent: "#ff7ea8" },
  carnival: { sky: ["#7c3aed", "#f0abfc"], accent: "#fbbf24" },
  music: { sky: ["#5b6ff0", "#b9c4ff"], accent: "#f472b6" },
  christmas: { sky: ["#8aa8d8", "#dfeaf7"], accent: "#e11d48" },
  newyear: { sky: ["#0b1836", "#1b2f5e"], accent: "#ffd24a" },
  winter: { sky: ["#9fc3e6", "#eaf4ff"], accent: "#38bdf8" },
  motorsport: { sky: ["#3f4a63", "#94a3b8"], accent: "#ef4444" },
  cycling: { sky: ["#4f97e0", "#bfe0a8"], accent: "#facc15" },
  running: { sky: ["#5aa0e6", "#cdeaff"], accent: "#f97316" },
  racket: { sky: ["#4aa6e0", "#bfe6ff"], accent: "#bef264" },
  water: { sky: ["#38b6d6", "#a9ecf5"], accent: "#fbbf24" },
  balloon: { sky: ["#5aa0ec", "#ffd9a8"], accent: "#ef4444" },
  lantern: { sky: ["#2a1c4a", "#7b3f6e"], accent: "#ffb54a" },
  flower: { sky: ["#6db5f0", "#ffd6ea"], accent: "#fb7185" },
  fire: { sky: ["#1a1020", "#4a1f28"], accent: "#fb923c" },
  stadium: { sky: ["#4a7fb5", "#bcd9f0"], accent: "#22c55e" },
  default: { sky: ["#3b82f6", "#8fc7ff"], accent: "#ffd24a" },
};

export function EventScene({ theme }: { theme: EventTheme }) {
  const reduce = useReducedMotion() ?? false;
  const night = NIGHT_THEMES.has(theme);
  const { sky, accent } = SKY[theme] ?? SKY.default;
  const A = (css: string) => (reduce ? undefined : css); // gate every animation on reduced-motion

  return (
    <div
      className="relative aspect-[16/7] max-h-[340px] w-full overflow-hidden rounded-3xl lg:aspect-[24/7]"
      aria-hidden="true"
    >
      <svg viewBox="0 0 800 320" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" role="presentation">
        <defs>
          <linearGradient id={`evSky-${theme}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={sky[0]} />
            <stop offset="1" stopColor={sky[1]} />
          </linearGradient>
          <radialGradient id={`evGlow-${theme}`} cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor={night ? "#fff4d0" : "#fff4c2"} stopOpacity="0.9" />
            <stop offset="1" stopColor={night ? "#fff4d0" : "#fff4c2"} stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Sky */}
        <rect width="800" height="320" fill={`url(#evSky-${theme})`} />

        {/* Sun / moon glow */}
        <g style={{ animation: A("evGlow 6s ease-in-out infinite") }}>
          <circle cx={night ? 640 : 668} cy="78" r="88" fill={`url(#evGlow-${theme})`} />
          <circle cx={night ? 640 : 668} cy="78" r="30" fill={night ? "#eef0ff" : "#fff2b0"} />
        </g>

        {night ? <Stars reduce={reduce} /> : <Clouds reduce={reduce} />}

        {/* Ground band (skipped for water/balloon, which own the lower area) */}
        {theme !== "water" && theme !== "balloon" && (
          <>
            <rect y="256" width="800" height="64" fill={night ? "#16233f" : "#3f9d4e"} opacity={theme === "motorsport" || theme === "winter" ? 0 : 1} />
            {(theme === "winter") && <rect y="250" width="800" height="70" fill="#eaf4ff" />}
          </>
        )}

        <Motif theme={theme} accent={accent} night={night} reduce={reduce} A={A} />
      </svg>

      <style>{`
        @keyframes evGlow { 0%,100% { opacity: .82; } 50% { opacity: 1; } }
        @keyframes evDrift { from { transform: translateX(-80px); } to { transform: translateX(860px); } }
        @keyframes evTwinkle { 0%,100% { opacity: .25; } 50% { opacity: 1; } }
        @keyframes evConfetti { 0% { transform: translateY(-20px) rotate(0deg); opacity: 0; } 10% { opacity: 1; } 100% { transform: translateY(300px) rotate(320deg); opacity: 0; } }
        @keyframes evFirework { 0% { transform: scale(.2); opacity: 0; } 40% { opacity: 1; } 100% { transform: scale(1.15); opacity: 0; } }
        @keyframes evSpin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes evWave { 0%,100% { transform: translateX(0); } 50% { transform: translateX(-24px); } }
        @keyframes evBob { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-10px); } }
        @keyframes evFall { 0% { transform: translateY(-20px); opacity: .9; } 100% { transform: translateY(300px); opacity: .3; } }
        @keyframes evEmber { 0% { transform: translateY(0) scale(1); opacity: .9; } 100% { transform: translateY(-120px) scale(.3); opacity: 0; } }
        @keyframes evBounce { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-40px); } }
        @keyframes evPetal { 0% { transform: translate(0,-20px) rotate(0); opacity: 0; } 12% { opacity: 1; } 100% { transform: translate(-40px,300px) rotate(240deg); opacity: 0; } }
        @keyframes evSway { 0%,100% { transform: rotate(-4deg); } 50% { transform: rotate(4deg); } }
        @keyframes evFloatUp { 0% { transform: translateY(20px); opacity: .4; } 50% { opacity: 1; } 100% { transform: translateY(-30px); opacity: .4; } }
      `}</style>
    </div>
  );
}

function Clouds({ reduce }: { reduce: boolean }) {
  const A = (css: string) => (reduce ? undefined : css);
  return (
    <g fill="#ffffff" opacity="0.82">
      <g style={{ animation: A("evDrift 30s linear infinite") }}>
        <ellipse cx="150" cy="72" rx="46" ry="18" />
        <ellipse cx="190" cy="62" rx="34" ry="15" />
        <ellipse cx="110" cy="64" rx="28" ry="13" />
      </g>
      <g style={{ animation: A("evDrift 46s linear infinite"), animationDelay: "-16s" }}>
        <ellipse cx="430" cy="48" rx="40" ry="15" />
        <ellipse cx="470" cy="42" rx="26" ry="12" />
      </g>
    </g>
  );
}

function Stars({ reduce }: { reduce: boolean }) {
  const A = (css: string) => (reduce ? undefined : css);
  const pts = [
    [90, 60], [160, 40], [230, 90], [300, 50], [360, 30], [430, 70], [520, 44], [80, 120],
    [200, 140], [340, 120], [470, 130], [560, 90], [610, 150], [700, 60], [740, 120], [270, 30],
  ];
  return (
    <g fill="#ffffff">
      {pts.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={i % 3 === 0 ? 1.8 : 1.2} style={{ animation: A(`evTwinkle ${2.5 + (i % 4)}s ease-in-out infinite`), animationDelay: `${-(i % 5) * 0.6}s` }} />
      ))}
    </g>
  );
}

// Falling confetti / petals / snow — a column of drifting shapes reused by several themes.
function Fallers({ kind, accent, reduce }: { kind: "confetti" | "petal" | "snow"; accent: string; reduce: boolean }) {
  const A = (css: string) => (reduce ? undefined : css);
  const colors = kind === "snow" ? ["#ffffff"] : kind === "petal" ? ["#fb7185", "#fda4af", "#fecdd3"] : [accent, "#60a5fa", "#34d399", "#fbbf24", "#f472b6"];
  const anim = kind === "confetti" ? "evConfetti" : kind === "petal" ? "evPetal" : "evFall";
  return (
    <g>
      {Array.from({ length: 22 }).map((_, i) => {
        const x = (i * 37 + 20) % 790;
        const dur = 4 + (i % 5);
        const delay = -(i % 7) * 0.8;
        const c = colors[i % colors.length];
        return (
          <g key={i} style={{ animation: A(`${anim} ${dur}s linear infinite`), animationDelay: `${delay}s`, transformOrigin: `${x}px 0px` }}>
            {kind === "snow" ? (
              <circle cx={x} cy="0" r={1.5 + (i % 3)} fill={c} opacity="0.9" />
            ) : (
              <rect x={x} y="0" width={kind === "petal" ? 9 : 6} height={kind === "petal" ? 6 : 9} rx={kind === "petal" ? 3 : 1} fill={c} opacity="0.92" />
            )}
          </g>
        );
      })}
    </g>
  );
}

// Blue-white style bunting across the top, tinted by accent.
function Bunting({ accent }: { accent: string }) {
  return (
    <g>
      <path d="M0 24 Q 400 60 800 24" stroke="#ffffff" strokeWidth="2" fill="none" opacity="0.6" />
      {Array.from({ length: 20 }).map((_, i) => {
        const x = i * 42 + 8;
        const y = svgCoord(28 + Math.sin(i / 3) * 6);
        return <polygon key={i} points={`${x},${y} ${x + 24},${y} ${x + 12},${y + 20}`} fill={i % 2 === 0 ? accent : "#ffffff"} opacity="0.9" />;
      })}
    </g>
  );
}

// A striped festival marquee (used by festival/music/carnival), stage-lit for music.
function Marquee({ accent, x = 300 }: { accent: string; x?: number }) {
  return (
    <g transform={`translate(${x} 150)`}>
      <rect x="0" y="42" width="200" height="76" rx="6" fill="#f4f7ff" stroke={accent} strokeWidth="2" />
      {Array.from({ length: 7 }).map((_, i) => (
        <polygon key={i} points={`${i * 30},42 ${i * 30 + 30},42 ${i * 30 + 15},8`} fill={i % 2 === 0 ? accent : "#ffffff"} />
      ))}
      <rect x="80" y="78" width="40" height="40" rx="4" fill={accent} opacity="0.85" />
    </g>
  );
}

// A silhouetted festival crowd along the foreground — heads + shoulders, some with a raised
// arm, gently bobbing out of phase. Reused by festival/music/carnival/christmas scenes.
function Crowd({ reduce, fill = "#0f1a30", baseline = 300, count = 26 }: { reduce: boolean; fill?: string; baseline?: number; count?: number }) {
  const A = (css: string) => (reduce ? undefined : css);
  return (
    <g fill={fill}>
      {Array.from({ length: count }).map((_, i) => {
        const x = 12 + i * (776 / count) + ((i % 3) - 1) * 4;
        const r = 8 + (i % 3);
        const raised = i % 4 === 0;
        return (
          <g key={i} style={{ animation: A(`evBob ${1.6 + (i % 5) * 0.25}s ease-in-out infinite`), animationDelay: `${-(i % 7) * 0.3}s`, transformOrigin: `${x}px ${baseline}px` }}>
            <circle cx={x} cy={baseline - 26} r={r} />
            <path d={`M${x - r - 3} ${baseline} Q ${x} ${baseline - 30} ${x + r + 3} ${baseline} Z`} />
            {raised && <rect x={x + r - 1} y={baseline - 52} width="3.5" height="26" rx="1.6" transform={`rotate(18 ${x + r} ${baseline - 40})`} />}
          </g>
        );
      })}
    </g>
  );
}

// Angled stage-light beams fanning up from a point (for music/festival stages).
function StageLights({ x, y, accent, reduce }: { x: number; y: number; accent: string; reduce: boolean }) {
  const A = (css: string) => (reduce ? undefined : css);
  const cols = [accent, "#60a5fa", "#f472b6", "#34d399"];
  return (
    <g style={{ transformOrigin: `${x}px ${y}px`, animation: A("evSway 4s ease-in-out infinite") }}>
      {[-40, -14, 14, 40].map((dx, i) => (
        <polygon key={i} points={`${x},${y} ${x + dx - 10},${y - 120} ${x + dx + 10},${y - 120}`} fill={cols[i % cols.length]} opacity="0.16" />
      ))}
    </g>
  );
}

function Motif({ theme, accent, night, reduce, A }: { theme: EventTheme; accent: string; night: boolean; reduce: boolean; A: (css: string) => string | undefined }) {
  void night;
  switch (theme) {
    case "festival":
      return (<><Bunting accent={accent} /><StageLights x={400} y={230} accent={accent} reduce={reduce} /><Marquee accent={accent} /><Crowd reduce={reduce} /><Fallers kind="confetti" accent={accent} reduce={reduce} /></>);

    case "carnival":
      return (
        <>
          <Bunting accent={accent} />
          <Crowd reduce={reduce} fill="#3a1d5e" count={22} />
          <Fallers kind="confetti" accent={accent} reduce={reduce} />
          {/* Venetian mask */}
          <g transform="translate(330 150)" style={{ animation: A("evSway 5s ease-in-out infinite"), transformOrigin: "70px 60px" }}>
            <path d="M10 30 Q70 -6 130 30 Q120 86 70 96 Q20 86 10 30 Z" fill="#ffffff" stroke={accent} strokeWidth="3" />
            <path d="M24 34 Q46 22 62 36 Q46 50 24 34 Z" fill={accent} />
            <path d="M78 36 Q94 22 116 34 Q94 50 78 36 Z" fill={accent} />
            <path d="M70 16 L64 -14 M70 16 L86 -10" stroke={accent} strokeWidth="4" strokeLinecap="round" />
            <circle cx="64" cy="-16" r="5" fill="#60a5fa" /><circle cx="88" cy="-12" r="5" fill="#f472b6" />
          </g>
        </>
      );

    case "music":
      return (
        <>
          {/* Stage with a big screen + light rig, a note cloud and a dense crowd */}
          <StageLights x={400} y={214} accent={accent} reduce={reduce} />
          <g transform="translate(300 150)">
            <rect x="-6" y="34" width="212" height="84" rx="6" fill="#1b2540" stroke={accent} strokeWidth="2" />
            <rect x="14" y="48" width="172" height="46" rx="3" fill="#0f172a" />
            <rect x="14" y="48" width="172" height="46" rx="3" fill={accent} opacity="0.25" />
            {Array.from({ length: 9 }).map((_, i) => (<circle key={i} cx={22 + i * 20} cy="40" r="3" fill={["#f472b6", "#60a5fa", "#facc15"][i % 3]} style={{ animation: A(`evTwinkle ${1.4 + (i % 3) * 0.4}s ease-in-out infinite`), animationDelay: `${-(i % 4) * 0.3}s` }} />))}
          </g>
          <g fill={accent}>
            {[[180, 140], [560, 120], [430, 104], [640, 158]].map(([x, y], i) => (
              <g key={i} transform={`translate(${x} ${y})`} style={{ animation: A(`evFloatUp ${3 + i}s ease-in-out infinite`), animationDelay: `${-i}s` }}>
                <circle cx="0" cy="16" r="7" /><rect x="6" y="-14" width="3" height="30" /><path d="M9 -14 q12 2 12 12 q-6 -6 -12 -4 Z" />
              </g>
            ))}
          </g>
          <Crowd reduce={reduce} count={30} />
        </>
      );

    case "christmas":
      return (
        <>
          <Fallers kind="snow" accent={accent} reduce={reduce} />
          {/* Two market stalls with snowy pitched roofs */}
          {[280, 430].map((x, i) => (
            <g key={i} transform={`translate(${x} 176)`}>
              <rect x="0" y="30" width="90" height="52" rx="3" fill="#7a4a2b" />
              <polygon points="-6,30 96,30 45,4" fill={accent} />
              <polygon points="-6,30 96,30 45,4" fill="#ffffff" opacity="0.25" />
              <rect x="14" y="46" width="26" height="26" fill="#ffe9a8" />
              <rect x="52" y="46" width="26" height="26" fill="#ffe9a8" />
            </g>
          ))}
          {/* Lit fir tree */}
          <g transform="translate(610 160)">
            <polygon points="30,0 56,40 4,40" fill="#1f7a44" /><polygon points="30,24 62,74 -2,74" fill="#1f7a44" />
            <rect x="24" y="74" width="12" height="14" fill="#7a4a2b" />
            <circle cx="30" cy="18" r="3" fill={accent} /><circle cx="18" cy="52" r="3" fill="#fbbf24" /><circle cx="44" cy="58" r="3" fill="#60a5fa" />
          </g>
          {/* A few warmly-lit shoppers */}
          <Crowd reduce={reduce} fill="#243247" count={14} />
        </>
      );

    case "newyear":
      return (
        <>
          {/* City skyline silhouette with lit windows */}
          <g fill="#0a1730">
            {[[20, 196, 44, 84], [70, 210, 34, 70], [110, 176, 40, 104], [156, 205, 30, 75], [192, 160, 54, 120],
              [250, 200, 36, 80], [292, 182, 46, 98], [520, 190, 40, 90], [566, 205, 30, 75], [602, 168, 50, 112], [656, 196, 36, 84], [700, 178, 46, 102], [750, 205, 34, 75]].map(([x, y, w, h], i) => (
              <rect key={i} x={x} y={y} width={w} height={h} />
            ))}
          </g>
          <g fill="#ffe9a8" opacity="0.75">
            {Array.from({ length: 40 }).map((_, i) => (<rect key={i} x={24 + (i * 53) % 740} y={190 + ((i * 37) % 90)} width="3" height="4" style={{ animation: A(`evTwinkle ${2 + (i % 5)}s ease-in-out infinite`), animationDelay: `${-(i % 6) * 0.5}s` }} />))}
          </g>
          {[[220, 100, accent], [420, 84, "#f472b6"], [590, 116, "#60a5fa"], [320, 130, "#34d399"], [690, 96, "#ffffff"]].map(([cx, cy, col], i) => (
            <g key={i} transform={`translate(${cx} ${cy})`} style={{ animation: A(`evFirework ${2.2 + i * 0.4}s ease-out infinite`), animationDelay: `${-i * 0.7}s`, transformOrigin: `0px 0px` }}>
              {Array.from({ length: 14 }).map((_, k) => {
                const a = (k / 14) * Math.PI * 2;
                return <line key={k} x1="0" y1="0" x2={svgCoord(Math.cos(a) * 36)} y2={svgCoord(Math.sin(a) * 36)} stroke={col as string} strokeWidth="2.4" strokeLinecap="round" />;
              })}
              <circle r="3" fill="#ffffff" />
            </g>
          ))}
        </>
      );

    case "winter":
      return (
        <>
          {/* Snowy peaks */}
          <polygon points="0,256 160,150 320,256" fill="#cfe4f7" /><polygon points="120,256 320,120 520,256" fill="#dcecfa" />
          <polygon points="380,256 560,160 740,256" fill="#cfe4f7" />
          <polygon points="120,256 320,120 380,182 300,256" fill="#ffffff" opacity="0.8" />
          {/* Lit ice-festival sculpture (a little ice castle) */}
          <g transform="translate(356 196)">
            <rect x="0" y="0" width="88" height="60" rx="2" fill="#bfe3f7" opacity="0.9" />
            <rect x="0" y="0" width="88" height="60" rx="2" fill="#60a5fa" opacity="0.15" />
            <rect x="-8" y="-16" width="20" height="20" fill="#d7eefc" /><rect x="76" y="-16" width="20" height="20" fill="#d7eefc" />
            <rect x="32" y="-28" width="24" height="30" fill="#e8f6ff" />
            <rect x="34" y="30" width="20" height="30" fill="#7ec3ea" opacity="0.6" />
            <circle cx="44" cy="16" r="4" fill="#fff7d6" style={{ animation: A("evTwinkle 2.4s ease-in-out infinite") }} />
          </g>
          {/* Bundled-up visitors */}
          <Crowd reduce={reduce} fill="#3a4a63" baseline={300} count={14} />
          <Fallers kind="snow" accent={accent} reduce={reduce} />
        </>
      );

    case "motorsport":
      return (
        <>
          {/* Asphalt + red/white kerb */}
          <rect y="248" width="800" height="72" fill="#2e3444" />
          {Array.from({ length: 40 }).map((_, i) => (<rect key={`k${i}`} x={i * 20} y="248" width="10" height="6" fill={i % 2 === 0 ? "#ef4444" : "#ffffff"} opacity="0.9" />))}
          {/* Start/finish grid line */}
          {Array.from({ length: 6 }).map((_, r) => Array.from({ length: 2 }).map((_, c) => (
            <rect key={`sf${r}-${c}`} x={120 + c * 12} y={258 + r * 10} width="12" height="10" fill={(r + c) % 2 ? "#0b0f1a" : "#e5e7eb"} />
          )))}
          {/* Grandstand with tiered spectators */}
          <g transform="translate(474 150)">
            <path d="M-10 0 L310 0 L295 -16 L5 -16 Z" fill="#1c2740" />
            <rect x="0" y="0" width="300" height="100" rx="6" fill="#26324f" />
            {Array.from({ length: 6 }).map((_, r) => (
              <g key={`gr${r}`}>
                <rect x="8" y={12 + r * 14} width="284" height="9" fill="#33415f" />
                {Array.from({ length: 23 }).map((_, c) => (
                  <circle key={c} cx={16 + c * 12} cy={16 + r * 14} r="2.4" fill={["#f87171", "#fbbf24", "#60a5fa", "#e5e7eb", "#34d399"][(r + c) % 5]} />
                ))}
              </g>
            ))}
          </g>
          {/* Chequered flag on a pole */}
          <g style={{ animation: A("evSway 2.6s ease-in-out infinite"), transformOrigin: "150px 96px" }}>
            <line x1="150" y1="96" x2="150" y2="250" stroke="#cbd5e1" strokeWidth="4" />
            {Array.from({ length: 5 }).map((_, r) => Array.from({ length: 6 }).map((_, c) => (
              <rect key={`fl${r}-${c}`} x={156 + c * 11} y={96 + r * 11} width="11" height="11" fill={(r + c) % 2 === 0 ? "#0f172a" : "#ffffff"} />
            )))}
          </g>
          {/* Speed streaks trailing the car */}
          {[214, 232].map((y, i) => (<rect key={`ss${i}`} x="40" y={y} width="140" height="4" rx="2" fill={accent} opacity="0.55" style={{ animation: A(`evDrift ${1.2 + i * 0.3}s linear infinite`) }} />))}
          {/* F1 car (side view, facing right) — body, halo, wings, spinning wheels */}
          <g transform="translate(250 236)">
            <g style={{ animation: A("evBob 0.5s ease-in-out infinite") }}>
              <path d="M-30 -6 L150 -6 L176 2 L176 8 L-30 8 Z" fill={accent} />
              <path d="M40 -6 Q70 -34 96 -20 L120 -8 L40 -8 Z" fill={accent} />
              <path d="M64 -20 Q80 -30 96 -20 L96 -8 L64 -8 Z" fill="#0f172a" opacity="0.75" />
              <path d="M60 -18 Q84 -34 104 -14" fill="none" stroke="#0f172a" strokeWidth="3" />
              {/* rear wing */}
              <rect x="-34" y="-30" width="10" height="26" fill="#0f172a" />
              <rect x="-40" y="-32" width="22" height="5" fill={accent} />
              {/* front wing */}
              <rect x="168" y="6" width="26" height="5" fill="#0f172a" />
              {/* wheels with spinning rims */}
              {[[-6, 8], [132, 8]].map(([cx, cy], w) => (
                <g key={`wh${w}`} transform={`translate(${cx} ${cy})`}>
                  <circle r="18" fill="#0b0f1a" />
                  <g style={{ animation: A("evSpin 0.35s linear infinite"), transformOrigin: "0px 0px" }}>
                    <circle r="8" fill="#334155" />
                    {Array.from({ length: 5 }).map((_, k) => { const a = (k / 5) * Math.PI * 2; return <line key={k} x1="0" y1="0" x2={svgCoord(Math.cos(a) * 8)} y2={svgCoord(Math.sin(a) * 8)} stroke="#94a3b8" strokeWidth="1.6" />; })}
                  </g>
                </g>
              ))}
            </g>
          </g>
        </>
      );

    case "cycling":
      return (
        <>
          {/* Rolling hills + road */}
          <path d="M0 250 Q 200 224 400 244 T 800 236 V320 H0 Z" fill="#6ea84a" />
          <rect y="256" width="800" height="64" fill="#5a8f3c" />
          <rect y="266" width="800" height="6" fill="#e5e7eb" opacity="0.6" />
          {Array.from({ length: 12 }).map((_, i) => (<rect key={`cl${i}`} x={i * 70} y="288" width="38" height="4" fill="#ffffff" opacity="0.55" />))}
          {/* Cyclist: spinning wheels, frame, rider leaning over the bars */}
          <g transform="translate(300 214)">
            {[0, 120].map((dx, w) => (
              <g key={w} transform={`translate(${dx} 0)`}>
                <circle r="34" fill="none" stroke="#1f2937" strokeWidth="4" />
                <g style={{ animation: A("evSpin 0.7s linear infinite"), transformOrigin: "0px 0px" }}>
                  {Array.from({ length: 8 }).map((_, k) => { const a = (k / 8) * Math.PI * 2; return <line key={k} x1="0" y1="0" x2={svgCoord(Math.cos(a) * 32)} y2={svgCoord(Math.sin(a) * 32)} stroke="#9ca3af" strokeWidth="1.4" />; })}
                </g>
                <circle r="4" fill="#334155" />
              </g>
            ))}
            {/* frame */}
            <path d="M0 0 L60 0 L34 -34 Z" fill="none" stroke={accent} strokeWidth="5" />
            <line x1="60" y1="0" x2="120" y2="0" stroke={accent} strokeWidth="5" />
            <line x1="34" y1="-34" x2="18" y2="-40" stroke="#1f2937" strokeWidth="4" strokeLinecap="round" />
            <line x1="120" y1="0" x2="116" y2="-34" stroke={accent} strokeWidth="5" />
            {/* rider */}
            <g stroke="#111827" strokeWidth="6" strokeLinecap="round" fill="none">
              <line x1="116" y1="-34" x2="70" y2="-30" />
              <path d="M70 -30 L40 -6" />
              <path d="M70 -30 L104 -14 L120 0" />
              <path d="M40 -6 L60 0 M40 -6 L20 6" />
            </g>
            <circle cx="112" cy="-42" r="8" fill="#111827" />
          </g>
        </>
      );

    case "running":
      return (
        <>
          {/* City skyline silhouette behind the route */}
          <g fill="#3f5f9e" opacity="0.55">
            {[[40, 190, 46, 66], [92, 205, 34, 51], [130, 175, 40, 81], [176, 200, 30, 56], [212, 165, 52, 91],
              [560, 185, 40, 71], [604, 200, 32, 56], [640, 168, 46, 88], [690, 195, 34, 61], [730, 178, 44, 78]].map(([x, y, w, h], i) => (
              <rect key={i} x={x} y={y} width={w} height={h} />
            ))}
          </g>
          {/* Road with centre lane markings */}
          <rect y="250" width="800" height="70" fill="#54534f" />
          <rect y="250" width="800" height="6" fill="#6b6a66" />
          {Array.from({ length: 14 }).map((_, i) => (<rect key={`ln${i}`} x={i * 60} y="286" width="34" height="4" fill="#e8c24a" opacity="0.85" />))}
          {/* Finish gantry */}
          <g transform="translate(430 128)">
            <rect x="0" y="0" width="10" height="128" fill={accent} /><rect x="150" y="0" width="10" height="128" fill={accent} />
            <rect x="-6" y="0" width="172" height="26" rx="4" fill={accent} />
            <text x="80" y="19" textAnchor="middle" fontSize="15" fontWeight="700" fill="#ffffff" fontFamily="system-ui, sans-serif">FINISH</text>
            {Array.from({ length: 8 }).map((_, r) => Array.from({ length: 2 }).map((_, c) => (
              <rect key={`c${r}-${c}`} x={c * 8} y={30 + r * 8} width="8" height="8" fill={(r + c) % 2 ? "#ffffff" : accent} opacity="0.6" />
            )))}
          </g>
          {/* A small pack of runners, each bobbing out of phase */}
          {[[210, "#1f2937", 0], [250, "#b91c1c", 0.18], [292, "#1d4ed8", 0.34], [176, "#0f766e", 0.5]].map(([x, col, delay], i) => (
            <g key={`r${i}`} transform={`translate(${x} 214)`} style={{ animation: A("evBob 0.66s ease-in-out infinite"), animationDelay: `${-(delay as number)}s`, transformOrigin: "0px 0px" }}>
              <circle cx="0" cy="-30" r="8" fill={col as string} />
              <path d="M0 -22 L2 2 M0 -15 L-15 -7 M0 -15 L15 -19 M2 2 L-12 22 M2 2 L16 18" stroke={col as string} strokeWidth="5" strokeLinecap="round" fill="none" />
            </g>
          ))}
        </>
      );

    case "racket":
      return (
        <>
          {/* Stadium stands + crowd behind the court */}
          <rect y="150" width="800" height="62" fill="#1f6b45" opacity="0.35" />
          <Crowd reduce={reduce} fill="#1c5138" baseline={210} count={32} />
          {/* Court */}
          <rect y="248" width="800" height="72" fill="#2f7d4f" />
          <rect x="120" y="258" width="560" height="58" fill="none" stroke="#ffffff" strokeWidth="2" opacity="0.85" />
          <line x1="400" y1="248" x2="400" y2="316" stroke="#ffffff" strokeWidth="2" opacity="0.85" />
          {/* Net across the middle */}
          <g stroke="#e5e7eb">
            <line x1="110" y1="238" x2="110" y2="290" strokeWidth="3" /><line x1="690" y1="238" x2="690" y2="290" strokeWidth="3" />
            <line x1="110" y1="242" x2="690" y2="242" strokeWidth="3" />
            {Array.from({ length: 30 }).map((_, i) => (<line key={i} x1={110 + i * 19.3} y1="242" x2={110 + i * 19.3} y2="276" strokeWidth="0.7" opacity="0.5" />))}
          </g>
          {/* Player silhouette mid-swing */}
          <g transform="translate(250 214)" fill="#111827" stroke="#111827">
            <circle cx="0" cy="-42" r="9" />
            <path d="M0 -34 L-4 -6 M0 -20 L-20 -30 M0 -20 L22 -34 M-4 -6 L-16 22 M-4 -6 L14 20" strokeWidth="6" strokeLinecap="round" fill="none" />
            <g transform="translate(22 -34) rotate(-32)"><ellipse cx="0" cy="-14" rx="12" ry="16" fill="none" strokeWidth="4" /><line x1="0" y1="2" x2="0" y2="18" strokeWidth="5" strokeLinecap="round" /></g>
          </g>
          {/* Bouncing ball */}
          <circle cx="470" cy="200" r="11" fill={accent} stroke="#65a30d" strokeWidth="1.5" style={{ animation: A("evBounce 1.4s ease-in-out infinite"), transformOrigin: "470px 200px" }} />
        </>
      );

    case "water":
      return (
        <>
          {/* Sea waves */}
          {[["#2f9fc4", 232], ["#4fb6d6", 252], ["#7fd0e6", 272]].map(([fill, y], i) => (
            <path key={i} d={`M-40 ${y} q 100 -18 200 0 t 200 0 t 200 0 t 200 0 t 200 0 V320 H-40 Z`} fill={fill as string} opacity="0.92" style={{ animation: A(`evWave ${4 + i}s ease-in-out infinite`) }} />
          ))}
          {/* Sailboat out on the water */}
          <g transform="translate(560 206)" style={{ animation: A("evBob 3.4s ease-in-out infinite"), transformOrigin: "0px 0px" }}>
            <path d="M-30 18 L30 18 L20 36 L-20 36 Z" fill="#ffffff" stroke="#94a3b8" strokeWidth="1.5" />
            <line x1="0" y1="18" x2="0" y2="-36" stroke="#64748b" strokeWidth="3" />
            <path d="M2 -34 L30 10 L2 10 Z" fill={accent} />
          </g>
          {/* Sandy beach foreground */}
          <path d="M-40 296 q 130 -12 280 -4 t 320 0 t 280 -6 V320 H-40 Z" fill="#f2d9a0" />
          <path d="M-40 300 q 130 -8 280 -2 t 320 2 t 280 -2 V320 H-40 Z" fill="#e9c886" opacity="0.7" />
          {/* Beach parasol + ball */}
          <g transform="translate(170 252)">
            <line x1="0" y1="-2" x2="0" y2="50" stroke="#7a4a2b" strokeWidth="3" />
            <path d="M-42 0 Q0 -38 42 0 Z" fill={accent} />
            {[-28, -9, 10, 29].map((dx, k) => (<line key={k} x1="0" y1="0" x2={dx} y2="0" stroke="#ffffff" strokeWidth="0.8" opacity="0.5" />))}
          </g>
          <circle cx="250" cy="300" r="10" fill="#ffffff" stroke="#ef4444" strokeWidth="2" />
          <path d="M240 300 h20 M250 290 v20" stroke="#ef4444" strokeWidth="1.5" />
        </>
      );

    case "balloon":
      return (
        <>
          {/* Rolling countryside horizon */}
          <path d="M0 250 Q 200 226 400 246 T 800 240 V320 H0 Z" fill="#7fae5a" />
          <path d="M0 270 Q 260 252 520 266 T 800 262 V320 H0 Z" fill="#6b9a48" />
          {/* Far, small balloons */}
          {[["#f59e0b", 120, 88], ["#10b981", 705, 70], ["#8b5cf6", 470, 60]].map(([col, x, y], i) => (
            <g key={`f${i}`} transform={`translate(${x} ${y}) scale(0.5)`} style={{ animation: A(`evBob ${5 + i}s ease-in-out infinite`), animationDelay: `${-i * 1.4}s`, transformOrigin: "0px 0px" }} opacity="0.8">
              <path d="M0 0 a30 36 0 1 1 0.1 0 Z" fill={col as string} /><path d="M-11 30 L11 30 L6 40 L-6 40 Z" fill="#7a4a2b" />
            </g>
          ))}
          {/* Near balloons with stripes + basket */}
          {[["#ef4444", 190, 150], [accent, 380, 118], ["#60a5fa", 560, 168], ["#34d399", 668, 128]].map(([col, x, y], i) => (
            <g key={i} transform={`translate(${x} ${y})`} style={{ animation: A(`evBob ${4 + i}s ease-in-out infinite`), animationDelay: `${-i}s`, transformOrigin: `0px 0px` }}>
              <path d="M0 0 a34 40 0 1 1 0.1 0 Z" fill={col as string} />
              <path d="M0 -40 q -18 20 0 42 q 18 -22 0 -42 Z" fill="#ffffff" opacity="0.25" />
              <path d="M-14 34 L14 34 L8 46 L-8 46 Z" fill="#7a4a2b" />
              <line x1="-8" y1="34" x2="-6" y2="46" stroke="#475569" strokeWidth="1" /><line x1="8" y1="34" x2="6" y2="46" stroke="#475569" strokeWidth="1" />
            </g>
          ))}
        </>
      );

    case "lantern":
      return (
        <>
          {/* Still water with a soft reflection band, and people on the bank releasing lanterns */}
          <rect y="286" width="800" height="34" fill="#160c2e" opacity="0.6" />
          <Crowd reduce={reduce} fill="#160c2e" baseline={292} count={18} />
          <g>
            {[[180, 200], [300, 240], [430, 190], [560, 230], [650, 200], [240, 160], [500, 150], [370, 120], [700, 150], [120, 140]].map(([x, y], i) => (
              <g key={i} transform={`translate(${x} ${y})`} style={{ animation: A(`evFloatUp ${5 + (i % 4)}s ease-in-out infinite`), animationDelay: `${-i * 0.9}s` }}>
                <path d="M-12 0 q12 -18 24 0 q0 22 -12 30 q-12 -8 -12 -30 Z" fill={accent} opacity="0.92" />
                <ellipse cx="0" cy="4" rx="6" ry="8" fill="#fff7d6" />
              </g>
            ))}
          </g>
        </>
      );

    case "flower":
      return (
        <>
          {/* Grass path with strollers under the blossom */}
          <path d="M0 252 Q 200 240 400 250 T 800 246 V320 H0 Z" fill="#8bbf5e" />
          <Crowd reduce={reduce} fill="#4a6b3c" baseline={300} count={12} />
          {/* Two cherry trees with pink canopies */}
          {[[110, 248, 1], [640, 248, 0.85]].map(([tx, ty, s], t) => (
            <g key={t} transform={`translate(${tx} ${ty}) scale(${s})`}>
              <path d="M0 0 V-70 M0 -46 L-22 -64 M0 -40 L26 -60" stroke="#6b4423" strokeWidth="6" strokeLinecap="round" fill="none" />
              {[[0, -84, 30], [-26, -68, 22], [28, -70, 22], [-14, -58, 18], [16, -56, 18]].map(([bx, by, r], i) => (
                <circle key={i} cx={bx} cy={by} r={r} fill={i % 2 ? "#fbcfe0" : accent} opacity="0.92" style={{ animation: A(`evBob ${3 + i}s ease-in-out infinite`), animationDelay: `${-i}s`, transformOrigin: `${bx}px ${by}px` }} />
              ))}
            </g>
          ))}
          <Fallers kind="petal" accent={accent} reduce={reduce} />
        </>
      );

    case "fire":
      return (
        <>
          {/* Onlookers gathered in the dark */}
          <Crowd reduce={reduce} fill="#241019" baseline={300} count={20} />
          {/* Bonfire */}
          <g transform="translate(400 236)">
            <path d="M0 -40 C 20 -18 18 -4 8 8 C 22 2 22 -14 30 -22 C 34 -4 24 12 6 24 L-6 24 C -22 12 -30 -8 -22 -26 C -16 -12 -18 2 -2 8 C -14 -6 -16 -22 0 -40 Z" fill={accent} style={{ animation: A("evSway 1.6s ease-in-out infinite"), transformOrigin: "0px 20px" }} />
            <path d="M-32 24 L32 24 L20 40 L-20 40 Z" fill="#5a3a22" />
            <line x1="-24" y1="40" x2="24" y2="24" stroke="#3a2415" strokeWidth="5" strokeLinecap="round" /><line x1="24" y1="40" x2="-24" y2="24" stroke="#3a2415" strokeWidth="5" strokeLinecap="round" />
          </g>
          {/* Rising embers */}
          {Array.from({ length: 14 }).map((_, i) => { const x = 360 + (i * 37) % 90; return <circle key={i} cx={x} cy="230" r={1.5 + (i % 2)} fill="#fbbf24" style={{ animation: A(`evEmber ${2 + (i % 4)}s ease-out infinite`), animationDelay: `${-(i % 5) * 0.7}s`, transformOrigin: `${x}px 230px` }} />; })}
        </>
      );

    case "stadium":
      return (
        <>
          {/* Stand tiers + roaring crowd */}
          <rect y="138" width="800" height="84" fill="#243a2c" opacity="0.5" />
          <Crowd reduce={reduce} fill="#1d3a29" baseline={206} count={34} />
          {/* Pitch with mowing stripes, halfway line and centre circle */}
          <rect y="248" width="800" height="72" fill="#2f8f4e" />
          {Array.from({ length: 8 }).map((_, i) => (<rect key={`ms${i}`} x={i * 100} y="248" width="50" height="72" fill="#37a05a" opacity="0.55" />))}
          <line x1="400" y1="248" x2="400" y2="320" stroke="#ffffff" strokeWidth="2" opacity="0.85" />
          <ellipse cx="400" cy="292" rx="48" ry="24" fill="none" stroke="#ffffff" strokeWidth="2" opacity="0.85" />
          <rect x="0" y="270" width="26" height="40" fill="none" stroke="#ffffff" strokeWidth="2" opacity="0.7" /><rect x="774" y="270" width="26" height="40" fill="none" stroke="#ffffff" strokeWidth="2" opacity="0.7" />
          {/* Floodlight towers with beams */}
          {[120, 680].map((x, i) => (
            <g key={i}>
              <polygon points={`${x - 24},124 ${x + 24},124 ${x + 96},250 ${x - 96},250`} fill="#fff7cf" opacity="0.07" />
              <line x1={x} y1="122" x2={x} y2="250" stroke="#94a3b8" strokeWidth="4" />
              <rect x={x - 22} y="104" width="44" height="18" rx="3" fill="#334155" />
              {[-15, -3, 9].map((dx, k) => (<circle key={k} cx={x + dx + 3} cy="112" r="4" fill="#fff7cf" style={{ animation: A(`evTwinkle ${2 + k}s ease-in-out infinite`), animationDelay: `${-k * 0.4}s` }} />))}
            </g>
          ))}
          {/* Match ball */}
          <g transform="translate(360 286)">
            <circle r="9" fill="#ffffff" stroke="#111827" strokeWidth="1" />
            <polygon points="0,-5 5,-1 3,5 -3,5 -5,-1" fill="#111827" />
          </g>
        </>
      );

    default:
      return (<><Bunting accent={accent} /><StageLights x={400} y={230} accent={accent} reduce={reduce} /><Marquee accent={accent} /><Crowd reduce={reduce} count={26} /><Fallers kind="confetti" accent={accent} reduce={reduce} /></>);
  }
}
