/**
 * DIE GEMEINSAMEN TEILE DER TAGESLISTEN (§43).
 *
 * Die Uebersicht (`TenDay`, drei Tage, aus dem Client-Kontext) und die Ortsseite
 * (`CityForecastDays`, sechzehn Tage, serverseitig vorberechnet und crawlbar) bleiben zwei
 * Listen — sie teilen die Form, nicht das Verhalten (siehe ADR 0008, "Die Tagesliste").
 * Was sie teilen, steht HIER, einmal: die Temperaturspanne als Balken und die Detailkachel
 * der aufgeklappten Zeile. Bis v1.33.35 stand beides zweimal da, mit kleinen Abweichungen
 * (ein Symbol ohne `aria-hidden`, zwei Balkenhoehen, eine eigene 33-°C-Schwelle neben
 * lib/hot) — genau die Art Unterschied, an der zwei Flaechen wie zwei Apps aussehen.
 *
 * Keine Client-Insel: reine Darstellung, von beiden Listen aus aufrufbar.
 */
import type { CSSProperties } from "react";
import type { LucideIcon } from "lucide-react";
import { tempColor } from "@/lib/units";

/**
 * Die Tagesspanne auf der Skala der gezeigten Tage.
 *
 * `left` und `width` in Prozent der Skala; eine Mindestbreite von 6 % haelt einen Tag mit
 * fast gleichem Tief und Hoch als Strich sichtbar statt als Punkt.
 */
export function DayRangeBar({
  min,
  max,
  left,
  width,
  glow = false,
  className = "relative block h-2 flex-1 rounded-full bg-veil",
}: {
  /** Tief und Hoch in °C — sie bestimmen die Farben des Verlaufs. */
  min: number;
  max: number;
  left: number;
  width: number;
  /** Ein weicher Schein in der Farbe des Hochs — hebt eine Zeile heraus. */
  glow?: boolean;
  /** Die Huelle; die Ortsseite blendet den Balken in der Zeile erst ab `sm` ein. */
  className?: string;
}) {
  const style: CSSProperties = {
    insetInlineStart: `${left}%`,
    width: `${Math.max(width, 6)}%`,
    background: `linear-gradient(var(--range-angle, 90deg), ${tempColor(min)}, ${tempColor(max)})`,
    boxShadow: glow ? `0 0 10px ${tempColor(max)}66` : undefined,
  };
  return (
    <span className={className} aria-hidden="true">
      <span className="absolute inset-y-0 rounded-full rtl:[--range-angle:270deg]" style={style} />
    </span>
  );
}

/** Eine Kachel im aufgeklappten Tag: Symbol, Wert, Beschriftung. */
export function DayStat({ icon: Icon, value, caption }: { icon: LucideIcon; value: string; caption: string }) {
  return (
    <div className="flex items-center gap-2">
      <Icon className="size-4 shrink-0 text-brand/80" aria-hidden="true" />
      <div className="min-w-0">
        <div className="tnum font-semibold leading-tight text-ink"><bdi>{value}</bdi></div>
        <div className="tnum text-xs leading-snug text-ink-soft [overflow-wrap:anywhere]"><bdi>{caption}</bdi></div>
      </div>
    </div>
  );
}
