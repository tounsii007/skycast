"use client";

import type { MouseEvent } from "react";
import { Flag } from "@/components/ui/Flag";
import { WeatherIcon } from "@/components/ui/WeatherIcon";
import { Tip } from "@/components/ui/chart-tooltip";
import { fmtTemp, tempInk } from "@/lib/units";

/**
 * DER ORTS-CHIP der Uebersicht — eine Stelle fuer alle drei Reihen.
 *
 * "Umgebung", "Staedte in der Naehe" und "Weltweit" trugen bis v1.35.51 denselben Chip in
 * drei byte-gleichen Abschriften. Das ist der erste Grund fuer dieses Bauteil.
 *
 * Der zweite ist, was der Chip ZEIGTE. Er sagte Flagge, Name, Grad — und warf weg, was
 * dieselbe Antwort ohnehin mitbringt: `weatherCode` und `isDay` stehen in jedem Brief
 * (lib/open-meteo, CurrentBrief). Eine Reihe aus zwoelf Orten las sich dadurch als zwoelf
 * gleich aussehende Zahlen; ob einer davon in der Sonne oder im Regen liegt, stand nirgends.
 *
 * Zwei Zusaetze, beide aus Daten, die schon da waren:
 *   • das ZUSTANDSSYMBOL zwischen Name und Grad (dieselbe Rampe an Symbolen wie ueberall),
 *   • die Temperatur in IHRER FARBE (`tempInk`, dieselbe Rampe wie Kacheln, Balken und die
 *     48-Stunden-Kurve). Aus zwoelf gleichen Zahlen wird damit ein Bild: warme Orte treten
 *     hervor, kuehle treten zurueck, ohne dass man eine einzige Zahl lesen muss.
 *
 * `tempInk` und nicht `tempColor`: die Zahl ist TEXT auf einer hellen Flaeche, und die rohe
 * Rampe ist dafuer bei milden Graden zu hell. inkSafe liefert `light-dark(...)`, also je
 * Farbmodus den passenden Wert ohne JavaScript — und damit ohne Hydrationsunterschied.
 */
export function CityChip({
  href,
  cityName,
  countryCode,
  countryLabel,
  temp,
  weatherCode,
  isDay,
  units,
  tag,
  tip,
  onPick,
}: {
  href?: string;
  cityName: string;
  countryCode: string;
  /** Ausgeschriebener Landesname — auf einem Chip ohne Land traegt ihn sonst nur die Flagge. */
  countryLabel: string;
  temp?: number;
  weatherCode?: number;
  isDay?: boolean;
  units: "metric" | "imperial";
  tag: string;
  /** Fertige Hover-/Vorlese-Beschriftung des Aufrufers. */
  tip: string;
  onPick: (e: MouseEvent<HTMLAnchorElement>) => void;
}) {
  return (
    <Tip wide label={tip}>
      <a
        href={href || undefined}
        aria-label={tip}
        onClick={onPick}
        className="inset-surface inline-flex items-center gap-1.5 rounded-full pointer-coarse:min-h-11 py-1.5 pe-2.5 ps-3 text-xs text-ink-soft transition hover:scale-[1.04] hover:text-ink active:scale-95"
      >
        {/* label: Auf einem Chip, der nur einen Ortsnamen zeigt, traegt die Flagge das Land als
            einziges — ein sehender Leser bekommt es, ein Vorleseprogramm bekam nichts. (Wo ein
            Landesname neben der Flagge steht, bleibt sie dekorativ; siehe Flag-Docblock.) */}
        <Flag code={countryCode} label={countryLabel} className="-ms-0.5" />
        {cityName}
        {weatherCode != null && (
          <WeatherIcon code={weatherCode} isDay={isDay ?? true} className="size-3.5 shrink-0 text-ink-dim" aria-hidden="true" />
        )}
        {temp != null && (
          // OHNE Pillenflaeche. Sie stammt aus der Zeit, als die Zahl neutral war und
          // hervorgehoben werden musste — das tut jetzt die Farbe. Zwei Mittel fuer eine
          // Aufgabe, und die Flaeche kostet dabei Kontrast: `inkSafe` rechnet gegen den
          // Seitengrund, der Veil legt sich darueber, und gemessen am 27.09.2026 blieben
          // 4,64:1 statt der vollen Reserve — bestanden, aber ohne Luft.
          <span className="ms-0.5 font-semibold tabular-nums" style={{ color: tempInk(temp) }}>
            {fmtTemp(temp, units, true, tag)}
          </span>
        )}
      </a>
    </Tip>
  );
}
