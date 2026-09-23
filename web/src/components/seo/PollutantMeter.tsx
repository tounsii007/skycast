import { tint } from "@/lib/colors";

/**
 * Der Messbalken einer Schadstoffkachel — Nachfolger der Vier-Segment-Leiste (LevelBar) auf der
 * Luftqualitaetsseite.
 *
 * Die Segmentleiste sagte "drittes Band". Sie sagte nicht, ob der Wert gerade hineingerutscht
 * ist oder am oberen Rand steht, und sie sah bei 26 µg/m³ PM2.5 genauso aus wie bei 49. Hier
 * steht der Wert auf einer bandnormalisierten Achse (siehe lib/seo/air-load): die drei
 * Bandgrenzen sind als Teiler sichtbar, der Fuellstand endet dort, wo der Wert steht.
 *
 * Reine Serverkomponente, kein Zustand: die Kacheln liegen im SSR-HTML, die Animation der
 * Segmentleiste war das einzige, was einen Client-Bundle verlangte.
 */
export function PollutantMeter({ pos, color, level }: { pos: number; color: string; level: 0 | 1 | 2 | 3 }) {
  const pct = Math.max(2, Math.min(100, pos * 100));
  return (
    <div className="relative mt-2 h-1.5 overflow-hidden rounded-full bg-black/10 dark:bg-white/8" aria-hidden="true" dir="ltr">
      <span
        className="absolute inset-y-0 left-0 rounded-full"
        style={{
          width: `${pct}%`,
          background: color,
          // Nur die oberen beiden Baender leuchten. Ein gruener Wert soll die Kachel nicht
          // anstrahlen — sonst sieht saubere Luft aus wie ein Alarm.
          boxShadow: level >= 2 ? `0 0 8px ${tint(color, 60)}` : undefined,
        }}
      />
      {/* Die drei Bandgrenzen als feine Teiler — sie sind die Aussage der Skala. */}
      {[25, 50, 75].map((x) => (
        <span key={x} className="absolute inset-y-0 w-px bg-black/25 dark:bg-white/25" style={{ left: `${x}%` }} />
      ))}
    </div>
  );
}
