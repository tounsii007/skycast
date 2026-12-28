"use client";

/**
 * Decorative animated beach scene used as the hero backdrop of /beach/<place>.
 * Pure inline SVG + CSS keyframes (no JS loop) so it is cheap and never blocks —
 * the sun glows, clouds drift, the sea shimmers, palm fronds sway and the parasol
 * gently tilts. `night` swaps the sunny palette for a moonlit one. Respects
 * prefers-reduced-motion. Purely presentational → aria-hidden.
 *
 * ── DER SICHTBARE STREIFEN AUF DEM TELEFON ────────────────────────────────────────────────
 * Die Szene steht in einem Kopf, der auf dem Telefon 358x224 misst und auf dem Schreibtisch
 * 1168x256 — Seitenverhaeltnis 1,6 gegen 4,6. `slice` beschneidet deshalb unten die SEITEN und
 * oben den Rand. Am 03.10.2026 gemessen: bei 390 px bleibt von den 800 viewBox-Einheiten nur
 * x = 144 bis 656 stehen (Faktor 0,7).
 *
 * Und genau dort standen BEIDE Palmen ausserhalb: bei x = 4 bis 142 und 131 bis 230. Auf rund
 * drei Vierteln des Verkehrs zeigte der Kopf also Himmel, einen Streifen Meer, Sand, einen
 * Sonnenschirm und einen Ball — und kein einziges Element, das diese Szene von jeder anderen
 * unterscheidet. Die Sonne lag mit cx = 646 zur Haelfte ausserhalb UND hinter der Wertplatte.
 *
 * Alles Kennzeichnende liegt deshalb jetzt innerhalb von x = 150 bis 650. Auf dem Schreibtisch
 * steht die Palme damit ein Stueck vom Rand weg statt daran zu kleben — die Komposition
 * gewinnt dort ebenfalls.
 */
export function BeachScene({ night = false, className = "" }: { night?: boolean; className?: string }) {
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      <style>{`
        @keyframes bwave { 0%,100% { transform: translateX(0); } 50% { transform: translateX(-14px); } }
        @keyframes bwave2 { 0%,100% { transform: translateX(0); } 50% { transform: translateX(12px); } }
        @keyframes bglow { 0%,100% { opacity: .55; transform: scale(1); } 50% { opacity: .8; transform: scale(1.06); } }
        @keyframes bdrift { 0% { transform: translateX(-40px); } 100% { transform: translateX(840px); } }
        @keyframes bdrift2 { 0% { transform: translateX(-120px); } 100% { transform: translateX(880px); } }
        @keyframes bsway { 0%,100% { transform: rotate(-2.5deg); } 50% { transform: rotate(2.5deg); } }
        @keyframes bsway2 { 0%,100% { transform: rotate(1.5deg); } 50% { transform: rotate(-2deg); } }
        @keyframes bsparkle { 0%,100% { opacity: 0; } 50% { opacity: .9; } }
        @keyframes btwinkle { 0%,100% { opacity: .3; } 50% { opacity: 1; } }
        .bwave { animation: bwave 6s ease-in-out infinite; }
        .bwave-b { animation: bwave2 7.5s ease-in-out infinite; }
        .bsun { animation: bglow 6s ease-in-out infinite; transform-origin: center; }
        .bcloud { animation: bdrift 46s linear infinite; }
        .bcloud-b { animation: bdrift2 64s linear infinite; }
        .bpalm { animation: bsway 5.5s ease-in-out infinite; transform-origin: bottom center; }
        .bpalm-b { animation: bsway2 6.5s ease-in-out infinite; transform-origin: bottom center; }
        .bparasol { animation: bsway2 8s ease-in-out infinite; transform-origin: bottom center; }
        .bspark { animation: bsparkle 3.2s ease-in-out infinite; }
        .btwinkle { animation: btwinkle 4s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) {
          .bwave,.bwave-b,.bsun,.bcloud,.bcloud-b,.bpalm,.bpalm-b,.bparasol,.bspark,.btwinkle { animation: none; }
        }
      `}</style>
      <svg viewBox="0 0 800 320" preserveAspectRatio="xMidYMid slice" className="size-full">
        <defs>
          <linearGradient id="bsky" x1="0" y1="0" x2="0" y2="1">
            {night ? (
              <>
                <stop offset="0" stopColor="#0b1e3a" />
                <stop offset="0.6" stopColor="#123a5e" />
                <stop offset="1" stopColor="#1f5f7a" />
              </>
            ) : (
              <>
                <stop offset="0" stopColor="#4db6e6" />
                <stop offset="0.55" stopColor="#8fd6ef" />
                <stop offset="1" stopColor="#cdeaf6" />
              </>
            )}
          </linearGradient>
          <linearGradient id="bsea" x1="0" y1="0" x2="0" y2="1">
            {night ? (
              <>
                <stop offset="0" stopColor="#0e5b74" />
                <stop offset="1" stopColor="#0a3f56" />
              </>
            ) : (
              <>
                <stop offset="0" stopColor="#1aa6c8" />
                <stop offset="1" stopColor="#0f7fa8" />
              </>
            )}
          </linearGradient>
          <linearGradient id="bsand" x1="0" y1="0" x2="0" y2="1">
            {night ? (
              <>
                <stop offset="0" stopColor="#c9b487" />
                <stop offset="1" stopColor="#a58f66" />
              </>
            ) : (
              <>
                <stop offset="0" stopColor="#f4e0a8" />
                <stop offset="1" stopColor="#e6c884" />
              </>
            )}
          </linearGradient>
          <radialGradient id="bsunglow" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor={night ? "#eaf2ff" : "#fff4c2"} stopOpacity="0.95" />
            <stop offset="0.5" stopColor={night ? "#cfe0ff" : "#ffe27a"} stopOpacity="0.5" />
            <stop offset="1" stopColor={night ? "#cfe0ff" : "#ffe27a"} stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* sky + sea + sand */}
        <rect x="0" y="0" width="800" height="196" fill="url(#bsky)" />
        <rect x="0" y="188" width="800" height="70" fill="url(#bsea)" />
        <path d="M0 236 Q 220 214 440 232 T 800 226 V 320 H 0 Z" fill="url(#bsand)" />

        {/* sun / moon with pulsing glow, upper-right */}
        <g>
          <circle className="bsun" cx="596" cy="86" r="74" fill="url(#bsunglow)" />
          <circle cx="596" cy="86" r="30" fill={night ? "#eef3ff" : "#ffdf6b"} />
          {night && <circle cx="582" cy="78" r="30" fill="#123a5e" />}
        </g>

        {/* stars (night only) */}
        {night && (
          <g fill="#eaf2ff">
            {[[120, 44], [210, 78], [320, 40], [400, 90], [90, 110], [500, 60], [260, 120], [710, 150]].map(([x, y], i) => (
              <circle key={i} className="btwinkle" style={{ animationDelay: `${i * 0.5}s` }} cx={x} cy={y} r={i % 3 === 0 ? 1.8 : 1.2} />
            ))}
          </g>
        )}

        {/* drifting clouds */}
        <g fill={night ? "#9fb8d6" : "#ffffff"} opacity={night ? 0.35 : 0.85}>
          <g className="bcloud">
            <ellipse cx="120" cy="66" rx="42" ry="16" />
            <ellipse cx="154" cy="60" rx="30" ry="14" />
            <ellipse cx="92" cy="60" rx="26" ry="12" />
          </g>
          <g className="bcloud-b" opacity="0.7">
            <ellipse cx="360" cy="44" rx="34" ry="13" />
            <ellipse cx="388" cy="40" rx="24" ry="11" />
          </g>
        </g>

        {/* shimmering sea highlights + sparkles */}
        <g stroke={night ? "#7fd4e8" : "#bfeefc"} strokeWidth="3" strokeLinecap="round" opacity="0.7">
          <line className="bwave" x1="40" y1="206" x2="150" y2="206" />
          <line className="bwave-b" x1="300" y1="214" x2="430" y2="214" />
          <line className="bwave" x1="560" y1="204" x2="680" y2="204" style={{ animationDelay: "1.4s" }} />
          <line className="bwave-b" x1="470" y1="222" x2="560" y2="222" style={{ animationDelay: "0.8s" }} />
        </g>
        <g fill={night ? "#dff6ff" : "#ffffff"}>
          {[[180, 200], [520, 210], [650, 218], [380, 200]].map(([x, y], i) => (
            <circle key={i} className="bspark" style={{ animationDelay: `${i * 0.9}s` }} cx={x} cy={y} r="1.8" />
          ))}
        </g>

        {/* palm trees leaning in from the left */}
        {/* EIN AEUSSERER TRAEGER FUER DIE VERSCHIEBUNG, ein innerer fuer die Animation.
            Die Klasse `.bpalm` setzt per Keyframe `transform: rotate(...)` — und eine
            CSS-Transformation ERSETZT das SVG-Attribut `transform` vollstaendig. Ein
            `transform="translate(150 0)"` an derselben Gruppe waere also wirkungslos; genau
            das war der Grund, warum die zweite Palme (siehe unten) ihre eigene Verschiebung
            seit jeher verloren hat und deckungsgleich auf der ersten lag. */}
        <g transform="translate(150 0)">
        <g className="bpalm">
          <path d="M64 300 C 58 250 66 214 72 190 C 74 214 74 250 78 300 Z" fill={night ? "#5a4327" : "#7a5a2e"} />
          <g fill={night ? "#1f7a4d" : "#2fae63"}>
            <path d="M72 190 C 40 176 22 176 4 186 C 26 182 48 186 72 196 Z" />
            <path d="M72 190 C 104 176 124 176 142 188 C 118 182 96 186 72 196 Z" />
            <path d="M72 190 C 52 160 40 142 34 120 C 52 142 66 164 76 190 Z" />
            <path d="M72 190 C 92 160 104 144 112 122 C 96 144 82 166 74 190 Z" />
            <path d="M72 189 C 70 160 72 140 74 120 C 78 142 78 166 78 190 Z" />
          </g>
        </g>
        </g>
        {/* DIE ZWEITE PALME HAT ES NIE GEGEBEN. Sie trug `className="bpalm-b"` UND
            `transform="translate(128 24) scale(0.72)"` an derselben Gruppe — die Sway-Animation
            hat das Attribut ueberschrieben, also lag sie unverschoben und unverkleinert exakt
            auf der ersten. Im Bild war immer nur EINE Palme zu sehen, in jeder Breite und seit
            die Szene existiert. Jetzt traegt der aeussere Traeger die Verschiebung. */}
        <g transform="translate(262 24) scale(0.72)">
        <g className="bpalm-b">
          <path d="M64 300 C 58 250 66 214 72 190 C 74 214 74 250 78 300 Z" fill={night ? "#4d3a22" : "#6b4e28"} />
          <g fill={night ? "#1a6b43" : "#279a55"}>
            <path d="M72 190 C 40 176 22 176 4 186 C 26 182 48 186 72 196 Z" />
            <path d="M72 190 C 104 176 124 176 142 188 C 118 182 96 186 72 196 Z" />
            <path d="M72 190 C 52 160 40 142 34 120 C 52 142 66 164 76 190 Z" />
            <path d="M72 190 C 92 160 104 144 112 122 C 96 144 82 166 74 190 Z" />
          </g>
        </g>

        </g>

        {/* beach parasol on the sand, centre-right */}
        <g className="bparasol">
          <line x1="470" y1="300" x2="470" y2="214" stroke={night ? "#caa" : "#b9722e"} strokeWidth="4" strokeLinecap="round" />
          <path d="M470 214 C 424 214 402 232 396 246 C 430 236 510 236 544 246 C 538 232 516 214 470 214 Z" fill={night ? "#d98a8a" : "#ff6b6b"} />
          <path d="M470 214 C 452 214 440 230 434 246 L 470 246 Z" fill={night ? "#f0d2d2" : "#ffe3e3"} opacity="0.8" />
          <path d="M470 214 C 488 214 500 230 506 246 L 470 246 Z" fill={night ? "#c97a7a" : "#ff5252"} opacity="0.6" />
        </g>

        {/* a beach ball on the sand */}
        <g transform="translate(360 286)">
          <circle r="13" fill="#ffffff" />
          <path d="M-13 0 A13 13 0 0 1 13 0 Z" fill={night ? "#e0b34d" : "#ffd24c"} />
          <path d="M0 -13 A13 13 0 0 1 11 6 L0 0 Z" fill={night ? "#d97a7a" : "#ff6b6b"} />
          <path d="M0 -13 A13 13 0 0 0 -11 6 L0 0 Z" fill={night ? "#5aa9c9" : "#4cc9ff"} />
        </g>
      </svg>
    </div>
  );
}
