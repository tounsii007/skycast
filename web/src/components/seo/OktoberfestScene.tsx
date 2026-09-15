"use client";

// Animated Bavarian hero scene for the Oktoberfest page — a self-contained, decorative
// SVG (blue-white Wiesn sky, a striped festival tent, bunting, a foaming Maß beer, a
// pretzel and drifting clouds). Purely presentational; it carries no data. All motion is
// CSS keyframes so it costs nothing on the JS main thread, and it fully stills under
// prefers-reduced-motion. `night` swaps the palette for the evening/dark variant.
import { useReducedMotion } from "framer-motion";
import { svgCoord } from "@/lib/svg-coord";

export function OktoberfestScene({ night = false }: { night?: boolean }) {
  const reduce = useReducedMotion() ?? false;
  const anim = reduce ? "okt-still" : "";

  return (
    <div className="relative aspect-[16/7] max-h-[360px] w-full overflow-hidden rounded-3xl lg:aspect-[24/7]" aria-hidden="true">
      <svg viewBox="0 0 800 320" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" role="presentation">
        <defs>
          <linearGradient id="oktSky" x1="0" y1="0" x2="0" y2="1">
            {night ? (
              <>
                <stop offset="0" stopColor="#0b1836" />
                <stop offset="1" stopColor="#1b2f5e" />
              </>
            ) : (
              <>
                <stop offset="0" stopColor="#3b82f6" />
                <stop offset="1" stopColor="#8fc7ff" />
              </>
            )}
          </linearGradient>
          <linearGradient id="oktBeer" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffd24a" />
            <stop offset="1" stopColor="#f0a415" />
          </linearGradient>
          <radialGradient id="oktSun" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor={night ? "#f4f1ff" : "#fff4c2"} stopOpacity="0.95" />
            <stop offset="1" stopColor={night ? "#f4f1ff" : "#fff4c2"} stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Sky */}
        <rect width="800" height="320" fill="url(#oktSky)" />

        {/* Sun / moon glow */}
        <g className={anim} style={{ animation: reduce ? undefined : "oktGlow 6s ease-in-out infinite" }}>
          <circle cx="660" cy="80" r="90" fill="url(#oktSun)" />
          <circle cx="660" cy="80" r="34" fill={night ? "#eae6ff" : "#fff2b0"} />
        </g>

        {/* Drifting clouds */}
        <g fill={night ? "#2c3e6e" : "#ffffff"} opacity={night ? 0.5 : 0.85}>
          <g style={{ animation: reduce ? undefined : "oktDrift 26s linear infinite" }}>
            <ellipse cx="140" cy="70" rx="46" ry="18" />
            <ellipse cx="180" cy="60" rx="34" ry="16" />
            <ellipse cx="100" cy="62" rx="30" ry="14" />
          </g>
          <g style={{ animation: reduce ? undefined : "oktDrift 40s linear infinite", animationDelay: "-12s" }}>
            <ellipse cx="420" cy="46" rx="40" ry="15" />
            <ellipse cx="460" cy="40" rx="28" ry="12" />
          </g>
        </g>

        {/* Bunting (blue-white pennants) */}
        <g>
          <path d="M0 26 Q 400 66 800 26" stroke={night ? "#4a5f95" : "#ffffff"} strokeWidth="2" fill="none" opacity="0.7" />
          {Array.from({ length: 20 }).map((_, i) => {
            const x = i * 42 + 8;
            const y = svgCoord(30 + Math.sin(i / 3) * 6);
            return (
              <polygon
                key={i}
                points={`${x},${y} ${x + 24},${y} ${x + 12},${y + 20}`}
                fill={i % 2 === 0 ? "#2f6fd6" : "#ffffff"}
                opacity="0.92"
              />
            );
          })}
        </g>

        {/* Ground */}
        <rect y="250" width="800" height="70" fill={night ? "#14351f" : "#3f9d4e"} />
        <rect y="250" width="800" height="10" fill={night ? "#1b4029" : "#4fb35f"} opacity="0.5" />

        {/* Festival tent */}
        <g transform="translate(70 132)">
          <rect x="0" y="40" width="240" height="90" rx="6" fill={night ? "#20325c" : "#f4f7ff"} stroke="#2f6fd6" strokeWidth="2" />
          {/* Striped roof */}
          {Array.from({ length: 8 }).map((_, i) => (
            <polygon
              key={i}
              points={`${i * 30},40 ${i * 30 + 30},40 ${i * 30 + 15},4`}
              fill={i % 2 === 0 ? "#2f6fd6" : "#ffffff"}
            />
          ))}
          <polygon points="0,40 240,40 120,-16 " fill="none" />
          {/* Door + windows */}
          <rect x="100" y="78" width="40" height="52" rx="4" fill="#2f6fd6" opacity="0.85" />
          <circle cx="52" cy="70" r="9" fill="#ffd24a" />
          <circle cx="188" cy="70" r="9" fill="#ffd24a" />
          {/* Flag — pole rises straight from the roof ridge; blue-white Bavarian pennant waving */}
          <line x1="120" y1="6" x2="120" y2="-34" stroke="#8a5a2b" strokeWidth="3" strokeLinecap="round" />
          <circle cx="120" cy="-35" r="2.6" fill="#ffd24a" />
          <g style={{ animation: reduce ? undefined : "oktFlag 3s ease-in-out infinite", transformOrigin: "120px -30px" }}>
            <path d="M120 -32 L156 -27 L120 -22 Z" fill="#2f6fd6" />
            <path d="M120 -22 L156 -27 L120 -12 Z" fill="#ffffff" stroke="#2f6fd6" strokeWidth="0.6" />
          </g>
        </g>

        {/* Foaming Maß (beer stein) */}
        <g transform="translate(560 150)">
          <g style={{ animation: reduce ? undefined : "oktRaise 4.5s ease-in-out infinite", transformOrigin: "60px 120px" }}>
            {/* Foam */}
            <g style={{ animation: reduce ? undefined : "oktFoam 3s ease-in-out infinite" }}>
              <ellipse cx="40" cy="20" rx="30" ry="16" fill="#fffdf5" />
              <circle cx="24" cy="16" r="12" fill="#fffdf5" />
              <circle cx="52" cy="14" r="14" fill="#fffdf5" />
              <circle cx="40" cy="8" r="11" fill="#ffffff" />
            </g>
            {/* Glass + beer */}
            <path d="M12 24 H68 L64 118 H16 Z" fill="url(#oktBeer)" stroke="#c9820b" strokeWidth="2" />
            {/* Handle */}
            <path d="M68 44 q28 4 24 34 q-3 22 -26 20" fill="none" stroke="#c9820b" strokeWidth="7" opacity="0.85" />
            {/* Bubbles rising */}
            <circle cx="30" cy="90" r="3" fill="#fff3cf" style={{ animation: reduce ? undefined : "oktBubble 2.4s ease-in infinite" }} />
            <circle cx="48" cy="100" r="2.5" fill="#fff3cf" style={{ animation: reduce ? undefined : "oktBubble 3s ease-in infinite", animationDelay: "-1s" }} />
          </g>
        </g>

        {/* Pretzel — beside the Maß. Static transform on the OUTER g; the bob animation on
            the INNER g, so the keyframe transform never clobbers the position. */}
        <g transform="translate(486 214) scale(0.72)">
          <g style={{ animation: reduce ? undefined : "oktBob 5s ease-in-out infinite" }}>
            <path
              d="M0 18 C -18 -14 34 -34 28 2 C 26 20 -4 24 6 40 C 14 52 46 44 44 24 C 42 -12 92 6 74 34 C 66 46 34 48 24 40"
              fill="none"
              stroke="#b5651d"
              strokeWidth="11"
              strokeLinecap="round"
            />
            <circle cx="10" cy="10" r="1.6" fill="#fff" />
            <circle cx="60" cy="12" r="1.6" fill="#fff" />
            <circle cx="34" cy="42" r="1.6" fill="#fff" />
          </g>
        </g>
      </svg>

      <style>{`
        @keyframes oktDrift { from { transform: translateX(-60px); } to { transform: translateX(820px); } }
        @keyframes oktGlow { 0%,100% { opacity: .85; } 50% { opacity: 1; } }
        @keyframes oktFlag { 0%,100% { transform: rotate(-6deg); } 50% { transform: rotate(8deg); } }
        @keyframes oktRaise { 0%,100% { transform: translateY(0) rotate(0deg); } 50% { transform: translateY(-8px) rotate(-4deg); } }
        @keyframes oktFoam { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-2px); } }
        @keyframes oktBubble { 0% { transform: translateY(0); opacity: .9; } 100% { transform: translateY(-52px); opacity: 0; } }
        @keyframes oktBob { 0%,100% { transform: translateY(0) rotate(-2deg); } 50% { transform: translateY(-6px) rotate(2deg); } }
        .okt-still { animation: none !important; }
      `}</style>
    </div>
  );
}
