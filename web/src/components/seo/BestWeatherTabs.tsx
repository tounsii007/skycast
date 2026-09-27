"use client";

import { useState, type ReactNode } from "react";
import { Segmented } from "@/components/ui/Segmented";
import type { BestPool } from "@/components/seo/BestWeatherRanking";

/**
 * Die drei "Bestes Wetter heute"-Ranglisten (weltweit / Europa / in der Nähe).
 *
 * Ab xl stehen sie nebeneinander in einer Dreierreihe — so waren sie gedacht, und so sind sie
 * richtig. DARUNTER stapelten sie sich: an der Live-Seite am 27.09.2026 auf einem 390-px-Gerät
 * gemessen 3 x 491 px, zusammen 1.473 px oder 20 % der ganzen Seite, drei baugleiche Karten
 * hintereinander. Das betrifft nicht nur Telefone: die Dreierspalte beginnt erst bei xl.
 *
 * Deshalb unterhalb von xl EINE Karte mit Umschalter. Zwei Dinge daran sind Absicht:
 *
 *  1. Alle drei Ranglisten bleiben im DOM, die inaktiven nur per `max-xl:hidden` verborgen.
 *     Das sind 15 Ortslinks, die sonst aus dem ausgelieferten HTML verschwaenden — die
 *     interne Verlinkung dieser Seite haengt daran.
 *  2. Der Umschalter selbst traegt `xl:hidden`: ab xl gibt es keine Reitergruppe, sondern
 *     drei gleichberechtigte Abschnitte nebeneinander. Eine Reiterliste, in der alle Tafeln
 *     gleichzeitig sichtbar sind, waere die falsche Auskunft an einen Screenreader.
 *
 * `Segmented` bringt die ARIA-Reiterrolle samt Pfeiltasten mit; die Tafeln bekommen bewusst
 * KEINE `tabpanel`-Rolle, weil sie ab xl ohne Reiter dastuenden. Jede Rangliste ist ohnehin
 * ein `<section>` mit eigenem `aria-label`.
 */
export function BestWeatherTabs({
  pools,
  labels,
  ariaLabel,
  world,
  europe,
  nearby,
}: {
  /** Nur die Bereiche, die wirklich etwas anzeigen — der Aufrufer prueft das mit `hasRanking`. */
  pools: BestPool[];
  labels: Record<BestPool, string>;
  ariaLabel: string;
  world: ReactNode;
  europe: ReactNode;
  nearby: ReactNode;
}) {
  const [aktiv, setAktiv] = useState<BestPool>(pools[0] ?? "world");
  if (!pools.length) return null;
  const tafeln: Record<BestPool, ReactNode> = { world, europe, nearby };
  // Faellt ein Bereich zwischen zwei Renderings weg, zeigte `aktiv` ins Leere.
  const gewaehlt = pools.includes(aktiv) ? aktiv : pools[0];

  return (
    // Kein `empty:hidden` wie am alten Raster: leer werden kann dieser Baum nicht mehr, denn
    // ohne Bereiche kommt oben schon `null` zurueck — und ein Rhythmus-Abstand fuer eine Karte,
    // die es gar nicht gibt, war genau der Fehler, den jene Klasse abfing.
    <div className="space-y-3">
      {pools.length > 1 && (
        <div className="xl:hidden">
          <Segmented
            items={pools.map((p) => ({ key: p, label: labels[p] }))}
            value={gewaehlt}
            onChange={setAktiv}
            ariaLabel={ariaLabel}
            stretch
          />
        </div>
      )}
      {/* grid-cols-1 (minmax(0,1fr)), nicht die implizite auto-Spalte: ein abgeschnittener
          Stadtname zaehlt sonst seine volle Breite als Spaltenminimum. Drei Spalten erst ab xl
          — bei 1024 px neben der Seitenleiste war jede Karte ~300 px breit und die Wertung
          rutschte in die Temperaturzeile (Live-Sonde 17.09.2026). */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        {pools.map((p) => (
          <div key={p} className={p === gewaehlt ? "min-w-0" : "min-w-0 max-xl:hidden"}>
            {tafeln[p]}
          </div>
        ))}
      </div>
    </div>
  );
}
