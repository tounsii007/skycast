"use client";

import { Children, useState, type ReactNode } from "react";
import { DisclosureButton } from "@/components/ui/DisclosureButton";
import { fmtNum } from "@/lib/units";

/**
 * Ein Kartenraster, das sechs Karten zeigt und den Rest hinter einen Umschalter legt.
 *
 * Das Gegenstueck zu `suggest-row` in globals.css: dort sind es Chips in einer Zeile, hier
 * ganze Karten. Der Strand-Hub fuehrte 179 Laenderkarten untereinander — 82 Telefonbildschirme,
 * gemessen am 05.09.2026. Die Karten pro Land waren da schon auf drei Chips gedeckelt; was die
 * Seite lang machte, war ihre ANZAHL.
 *
 * SECHS auf allen Breiten, nicht drei/vier/fuenf wie bei den Chipreihen. Der Grund ist der
 * Unterschied zwischen einer Zeile und einer Flaeche: eine Chipreihe soll in EINE Zeile passen,
 * also haengt ihre Zahl an der Breite. Ein Kartenraster hat keine solche Kante — es ist auf dem
 * Telefon eine Spalte und ab `lg` zwei, und sechs Karten sind in beiden Faellen ein ueberschau-
 * barer Block (drei Bildschirme bzw. drei Reihen). Eine feste Zahl hat ausserdem den Vorzug,
 * dass der Knopf sagen kann, wie viele noch kommen: eine breitenabhaengige Zahl waere auf dem
 * Server eine andere als nach der Hydration, und der Knopf haette beim Laden gezuckt.
 *
 * Alles bleibt im HTML — genau wie bei den Chipreihen. Ein Hub IST sein Verteiler; verstecken
 * darf man ihn, wegwerfen nicht.
 */
export function CardGrid({
  className,
  children,
  labelMore,
  labelLess,
  tag,
}: {
  /** Die Rasterklassen des Aufrufers (`grid gap-3 lg:grid-cols-2`, `space-y-3`, …). */
  className?: string;
  children: ReactNode;
  labelMore: string;
  labelLess: string;
  /** BCP47-Tag fuer die Zahl am Knopf — fmtNum gehoert dem Aufrufer, der seine Locale kennt. */
  tag: string;
}) {
  const [offen, setOffen] = useState(false);
  const gesamt = Children.count(children);
  const versteckt = Math.max(0, gesamt - 6);
  return (
    <>
      <div className={`${className ?? ""} hub-grid${offen ? " hub-grid-open" : ""}`}>{children}</div>
      {versteckt > 0 && (
        <DisclosureButton
          open={offen}
          onToggle={() => setOffen((o) => !o)}
          labelMore={labelMore}
          labelLess={labelLess}
          count={offen ? undefined : fmtNum(versteckt, tag)}
          className="mt-3"
        />
      )}
    </>
  );
}
