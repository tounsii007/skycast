"use client";

import { useEffect, useState } from "react";

/**
 * DIE MINUTENUHR — `Date.now()`, neu gesetzt GENAU dann, wenn die Minute wechselt.
 *
 * Warum nicht einfach `setInterval(…, 60_000)`: ein Intervall laeuft ab dem Einhaengen, nicht
 * ab der vollen Minute. Wer die Seite um 08:00:50 oeffnet, sieht "08:00" bis 08:01:50 — fast
 * eine Minute lang eine falsche Uhrzeit. Diese Uhr plant jeden Schritt auf die naechste
 * Minutengrenze (plus ein paar Millisekunden Sicherheit, damit sie nicht knapp DAVOR feuert).
 *
 * Und warum `visibilitychange`: Browser drosseln Zeitgeber in Hintergrund-Tabs, teils auf eine
 * Minute und mehr. Wer den Tab eine Stunde liegen laesst und zurueckkommt, soll nicht die Zeit
 * von vorhin sehen, bis der naechste gedrosselte Schritt kommt — die Uhr stellt sich beim
 * Sichtbarwerden sofort.
 *
 * Gibt `null` bis zum Einhaengen zurueck: der Server kennt die Uhr des Besuchers nicht, und ein
 * Wert schon im ersten Anstrich waere ein garantierter Hydrationsunterschied.
 */
export function useMinuteClock(): number | null {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;

    const schritt = () => {
      const t = Date.now();
      setNow(t);
      timer = setTimeout(schritt, 60_000 - (t % 60_000) + 50);
    };

    const beiSichtbarkeit = () => {
      if (document.visibilityState !== "visible") return;
      if (timer) clearTimeout(timer);
      schritt();
    };

    // Der erste Schritt asynchron, nicht im Effektkoerper: ein setState direkt im Effekt
    // loest einen zweiten Render im selben Durchlauf aus (react-hooks/set-state-in-effect).
    timer = setTimeout(schritt, 0);
    document.addEventListener("visibilitychange", beiSichtbarkeit);
    return () => {
      if (timer) clearTimeout(timer);
      document.removeEventListener("visibilitychange", beiSichtbarkeit);
    };
  }, []);

  return now;
}
