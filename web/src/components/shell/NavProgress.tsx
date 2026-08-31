"use client";

import { useSyncExternalStore } from "react";
import { navPendingStore } from "@/lib/nav-pending";

/**
 * Die dünne Fortschrittsleiste am oberen Rand, solange eine Navigation läuft.
 *
 * Das Gegenstück zu <NavPending>: dort meldet sich das angetippte Element an, hier wird der
 * Zustand fürs ganze Fenster sichtbar. Zwei Anzeigen für eine Wartezeit sind kein Zufall —
 * die eine sagt „DIESER Punkt wurde getroffen“, die andere „die App arbeitet“. Auf dem
 * Handy verdeckt der Daumen genau die untere Leiste, also die erste Anzeige.
 *
 * Rein visuell und `aria-hidden`: der Wartezustand steht schon über `aria-busy` am Gerüst
 * (ViewSkeleton), und eine zweite Ansage dazu wäre Doppelung. Die Leiste läuft nicht als
 * echter Fortschritt (den kennt niemand), sondern als gleichmäßige Bewegung — bei
 * reduzierter Bewegung bleibt ein ruhiger Balken stehen.
 *
 * `pointer-events-none` + `fixed`: sie darf nichts überdecken und keine Berührung abfangen.
 */
export function NavProgress() {
  const pending = useSyncExternalStore(
    navPendingStore.subscribe,
    navPendingStore.get,
    navPendingStore.getServerSnapshot,
  );
  if (!pending) return null;
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-0.5 overflow-hidden bg-brand/15"
    >
      <div className="nav-progress h-full w-1/3 rounded-full bg-brand" />
    </div>
  );
}
