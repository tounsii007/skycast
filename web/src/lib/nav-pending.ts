// Ein winziger Zähler: „wie viele Navigationselemente warten gerade auf ihre Seite?“
//
// `useLinkStatus()` ist per Definition an EIN <Link> gebunden — es gibt in Next keinen
// globalen „eine Navigation läuft“-Zustand. Die Fortschrittsleiste oben braucht aber genau
// den. Also melden die Navigationselemente ihren Wartezustand hier an, und die Leiste
// abonniert diesen Speicher.
//
// Bewusst ein `useSyncExternalStore`-Speicher und kein Context: der Zähler ändert sich
// mitten in einer React-Transition, und ein Context-Provider um die ganze Hülle würde bei
// jeder Änderung den kompletten Baum neu rendern. So rendert nur die Leiste neu.
//
// Der Serverwert ist immer 0 — auf dem Server läuft keine Navigation, und ein abweichender
// Startwert wäre ein Hydrationsunterschied.

let pending = 0;
const listeners = new Set<() => void>();

function emit() {
  for (const l of listeners) l();
}

/** Ein Navigationselement wartet. Gibt die Abmeldung zurück (idempotent). */
export function markNavPending(): () => void {
  pending++;
  emit();
  let released = false;
  return () => {
    if (released) return;
    released = true;
    pending = Math.max(0, pending - 1);
    emit();
  };
}

export const navPendingStore = {
  subscribe(cb: () => void): () => void {
    listeners.add(cb);
    return () => listeners.delete(cb);
  },
  get: () => pending,
  getServerSnapshot: () => 0,
};
