import { Skeleton } from "@/components/ui/Skeleton";

/**
 * Das Gerüst, das SOFORT beim Ansichtswechsel steht.
 *
 * Vorher gab es in der ganzen App keine einzige `loading.tsx` — gemessen am 31.08.2026 blieb
 * der Inhaltsbereich beim Wechsel sekundenlang leer (Bergwetter ~3,5 s, Wetterkarte ~5 s,
 * Copilot ~7 s), obwohl die URL nach 110 ms stand. Ohne Skelett und ohne Spinner ist das für
 * den Nutzer nicht von „kaputt“ zu unterscheiden. Die Navigationselemente laufen bewusst mit
 * `prefetch={false}` (die untere Leiste ist immer sichtbar und würde sonst beim Laden jeden
 * Ansichtsbaum mitziehen), also GIBT es eine Wartezeit — sie muss nur sichtbar sein.
 *
 * Die Form bildet nach, was praktisch jede Ansicht der App zeigt: Brotkrumen, eine breite
 * Kopfkarte, eine Kachelreihe und zwei Inhaltsblöcke. Das ist absichtlich kein Spinner: ein
 * Gerüst in der Form des kommenden Inhalts nimmt den Umbruch vorweg, statt ihn zu verstecken.
 *
 * KEIN Text darin, auch kein sr-only „Lädt …“: das Gerüst wird als Suspense-Fallback
 * vorgerendert und steht damit VOR dem Wörterbuch des Layouts — jede Beschriftung hier wäre
 * in genau einer Sprache richtig. Screenreader sind trotzdem versorgt: `aria-busy` markiert
 * den Wartezustand, und Next kündigt den fertigen Seitentitel über seinen Route-Announcer an.
 *
 * Reines Server-Component ohne Zustand, damit es Teil der statischen Hülle bleibt und
 * wirklich sofort da ist.
 */
export function ViewSkeleton() {
  return (
    <div className="pb-6" aria-busy="true">
      {/* Brotkrumen */}
      <Skeleton className="mb-3 h-3 w-48 rounded-full" />

      {/* Kopfkarte mit Titel + Untertitel */}
      <Skeleton className="h-40 w-full rounded-3xl sm:h-44" />

      {/* Kachelreihe */}
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-24 rounded-2xl" />
        ))}
      </div>

      {/* Zwei Inhaltsblöcke */}
      <Skeleton className="mt-4 h-56 w-full rounded-3xl" />
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Skeleton className="h-44 rounded-3xl" />
        <Skeleton className="h-44 rounded-3xl" />
      </div>
    </div>
  );
}
