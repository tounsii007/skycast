import type { WeatherKind } from "@/lib/types";

// Deterministic ambient particle layer for a weather kind. Positions/delays are derived
// from the index (no Math.random) so server and client markup match — no hydration drift.
export function WeatherAmbience({ kind, density = 1 }: { kind: WeatherKind; density?: number }) {
  if (kind === "rain" || kind === "storm") {
    const drops = Math.round(28 * density);
    return (
      <div className="wx-overlay wx-rain" aria-hidden>
        {kind === "storm" && <span className="wx-lightning" />}
        {Array.from({ length: drops }).map((_, i) => (
          <span
            key={i}
            style={{
              left: `${(i * 37) % 100}%`,
              animationDelay: `${(i % 10) * 0.12}s`,
              animationDuration: `${0.7 + ((i * 13) % 7) * 0.06}s`,
              opacity: 0.5 + ((i * 7) % 5) * 0.1,
            }}
          />
        ))}
      </div>
    );
  }
  if (kind === "snow") {
    const flakes = Math.round(24 * density);
    return (
      <div className="wx-overlay wx-snow" aria-hidden>
        {Array.from({ length: flakes }).map((_, i) => (
          <span
            key={i}
            style={{
              left: `${(i * 41) % 100}%`,
              animationDelay: `${(i % 12) * 0.35}s`,
              animationDuration: `${4 + ((i * 11) % 6)}s`,
              transform: `scale(${0.6 + ((i * 5) % 5) * 0.14})`,
            }}
          />
        ))}
      </div>
    );
  }
  if (kind === "fog") {
    return <div className="wx-overlay" aria-hidden><span className="wx-fog animate-drift" /></div>;
  }
  return null;
}
