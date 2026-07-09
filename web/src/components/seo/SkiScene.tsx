"use client";

/**
 * Decorative animated alpine scene for the /ski/<resort> hero. Layered snow peaks,
 * pine trees, a glowing sun (or moon + stars at night) and gently falling snow —
 * pure inline SVG + CSS keyframes, no JS loop. Respects prefers-reduced-motion.
 * Purely presentational → aria-hidden.
 */
const FLAKES = [
  { x: 60, r: 2.4, d: 7, delay: 0 }, { x: 140, r: 1.6, d: 9, delay: 1.2 }, { x: 220, r: 2.0, d: 8, delay: 2.4 },
  { x: 300, r: 1.4, d: 10, delay: 0.6 }, { x: 380, r: 2.6, d: 6.5, delay: 1.8 }, { x: 460, r: 1.8, d: 8.5, delay: 3 },
  { x: 540, r: 2.2, d: 7.5, delay: 0.3 }, { x: 620, r: 1.5, d: 9.5, delay: 2 }, { x: 700, r: 2.4, d: 7, delay: 1.4 },
  { x: 760, r: 1.7, d: 8, delay: 2.7 }, { x: 100, r: 1.9, d: 9, delay: 3.4 }, { x: 500, r: 1.6, d: 10, delay: 4 },
  { x: 340, r: 2.1, d: 8, delay: 4.6 }, { x: 660, r: 1.8, d: 9, delay: 0.9 },
];

export function SkiScene({ night = false, className = "" }: { night?: boolean; className?: string }) {
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      <style>{`
        @keyframes sfall { 0% { transform: translateY(-20px) translateX(0); opacity: 0; } 10% { opacity: .9; } 90% { opacity: .9; } 100% { transform: translateY(340px) translateX(18px); opacity: 0; } }
        @keyframes sglow { 0%,100% { opacity: .5; transform: scale(1); } 50% { opacity: .8; transform: scale(1.07); } }
        @keyframes sdrift { 0% { transform: translateX(-60px); } 100% { transform: translateX(860px); } }
        @keyframes stwinkle { 0%,100% { opacity: .3; } 50% { opacity: 1; } }
        .sflake { animation: sfall linear infinite; }
        .ssun { animation: sglow 6s ease-in-out infinite; transform-origin: center; }
        .scloud { animation: sdrift 60s linear infinite; }
        .stw { animation: stwinkle 4s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) { .sflake,.ssun,.scloud,.stw { animation: none; } .sflake { opacity: .8; } }
      `}</style>
      <svg viewBox="0 0 800 320" preserveAspectRatio="xMidYMid slice" className="size-full">
        <defs>
          <linearGradient id="ssky" x1="0" y1="0" x2="0" y2="1">
            {night ? (
              <><stop offset="0" stopColor="#0a1730" /><stop offset="0.7" stopColor="#16294a" /><stop offset="1" stopColor="#2b4a6e" /></>
            ) : (
              <><stop offset="0" stopColor="#8fc4e8" /><stop offset="0.55" stopColor="#c3e0f2" /><stop offset="1" stopColor="#e8f4fb" /></>
            )}
          </linearGradient>
          <linearGradient id="speakBack" x1="0" y1="0" x2="0" y2="1">
            {night ? (<><stop offset="0" stopColor="#3a527a" /><stop offset="1" stopColor="#2a3e5e" /></>) : (<><stop offset="0" stopColor="#ccdcee" /><stop offset="1" stopColor="#aec4dc" /></>)}
          </linearGradient>
          <linearGradient id="speakFront" x1="0" y1="0" x2="0" y2="1">
            {night ? (<><stop offset="0" stopColor="#e7eefb" /><stop offset="1" stopColor="#9fb2d0" /></>) : (<><stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#dbe7f4" /></>)}
          </linearGradient>
          <linearGradient id="sground" x1="0" y1="0" x2="0" y2="1">
            {night ? (<><stop offset="0" stopColor="#dbe6f6" /><stop offset="1" stopColor="#aebdd6" /></>) : (<><stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#e4eef8" /></>)}
          </linearGradient>
          <radialGradient id="ssunglow" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor={night ? "#eef3ff" : "#fff6d8"} stopOpacity="0.9" />
            <stop offset="0.5" stopColor={night ? "#cfe0ff" : "#ffe9a6"} stopOpacity="0.45" />
            <stop offset="1" stopColor={night ? "#cfe0ff" : "#ffe9a6"} stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect x="0" y="0" width="800" height="320" fill="url(#ssky)" />

        {/* sun / moon */}
        <g>
          <circle className="ssun" cx="150" cy="80" r="70" fill="url(#ssunglow)" />
          <circle cx="150" cy="80" r="26" fill={night ? "#eef3ff" : "#ffe27a"} />
          {night && <circle cx="138" cy="72" r="26" fill="#16294a" />}
        </g>

        {/* stars (night) */}
        {night && (
          <g fill="#eaf2ff">
            {[[300, 40], [420, 70], [520, 36], [620, 88], [700, 50], [380, 110], [560, 120], [660, 150]].map(([x, y], i) => (
              <circle key={i} className="stw" style={{ animationDelay: `${i * 0.5}s` }} cx={x} cy={y} r={i % 3 === 0 ? 1.8 : 1.2} />
            ))}
          </g>
        )}

        {/* drifting cloud */}
        <g className="scloud" fill={night ? "#8ea6c8" : "#ffffff"} opacity={night ? 0.3 : 0.75}>
          <ellipse cx="440" cy="60" rx="40" ry="14" />
          <ellipse cx="472" cy="54" rx="28" ry="12" />
        </g>

        {/* back mountain range */}
        <path d="M0 210 L 120 120 L 230 200 L 340 110 L 470 205 L 600 130 L 720 200 L 800 150 L 800 320 L 0 320 Z" fill="url(#speakBack)" opacity="0.85" />

        {/* front mountain range with snow caps */}
        <path d="M-20 320 L 130 150 L 250 250 L 400 130 L 560 250 L 690 165 L 820 300 L 820 320 Z" fill="url(#speakFront)" />
        {/* snow-cap shadows (right faces) */}
        <g fill={night ? "#93a7c6" : "#c6d6e8"} opacity="0.7">
          <path d="M130 150 L 200 218 L 250 250 L 130 150 Z" />
          <path d="M400 130 L 480 195 L 560 250 L 400 130 Z" />
          <path d="M690 165 L 760 235 L 820 300 L 690 165 Z" />
        </g>
        {/* peak glints */}
        <g fill="#ffffff">
          <path d="M400 130 L 384 152 L 416 152 Z" />
          <path d="M130 150 L 116 170 L 146 170 Z" />
          <path d="M690 165 L 676 184 L 706 184 Z" />
        </g>

        {/* pine trees on the slope */}
        <g>
          {[[70, 280, 1], [110, 292, 0.8], [300, 286, 0.9], [620, 288, 0.85], [660, 296, 0.7], [740, 284, 1]].map(([x, y, s], i) => (
            <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
              <rect x="-2.5" y="0" width="5" height="12" fill={night ? "#3a4a36" : "#5a4a34"} />
              <path d="M0 -34 L 14 -6 L -14 -6 Z" fill={night ? "#1f4033" : "#2c6b46"} />
              <path d="M0 -22 L 11 2 L -11 2 Z" fill={night ? "#245038" : "#347c50"} />
              {/* snow on branches */}
              <path d="M0 -34 L 6 -20 L -6 -20 Z" fill="#ffffff" opacity="0.85" />
            </g>
          ))}
        </g>

        {/* snowy foreground ground */}
        <path d="M0 300 Q 200 282 400 296 T 800 292 V 320 H 0 Z" fill="url(#sground)" />

        {/* falling snow (foreground) */}
        <g fill="#ffffff">
          {FLAKES.map((f, i) => (
            <circle key={i} className="sflake" style={{ animationDuration: `${f.d}s`, animationDelay: `${f.delay}s` }} cx={f.x} cy={0} r={f.r} />
          ))}
        </g>
      </svg>
    </div>
  );
}
