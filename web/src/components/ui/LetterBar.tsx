"use client";

/**
 * Die A–Z-Leiste der Verzeichnisseiten — einmal, statt dreimal abgeschrieben.
 *
 * Strand-Hub, Ski-Hub und Laenderatlas fuehrten dieselbe Leiste, bis auf zwei Stellen Zeichen
 * fuer Zeichen gleich. Die eine Abweichung war ein Fehler: auf zwei der drei Hubs lautete die
 * Hover-Regel `bg-veil … hover:bg-veil` — die Flaeche ist bereits `bg-veil`, die Taste aenderte
 * beim Ueberfahren also ihren Hintergrund NICHT. Der Laenderatlas hatte `hover:bg-veil-strong`
 * und damit recht; die Leiste traegt es jetzt ueberall (24.09.2026).
 *
 * Die Buchstaben selbst kommen aus lib/letter-index und stehen im ALPHABET DES LESERS — fuer
 * Chinesisch gar keine, denn ein A–Z-Register ist dort keine Hilfe. Ein Buchstabe ohne Eintrag
 * bleibt sichtbar, aber abgeschaltet: eine Luecke im Register sagt etwas, ein fehlender
 * Buchstabe sieht nur nach einem Fehler aus.
 */
export function LetterBar({
  letters,
  available,
  value,
  onSelect,
  allLabel,
  allActive,
  groupLabel,
}: {
  /** Die Leiste im Alphabet des Lesers (lib/letter-index). Leer -> nichts wird gezeichnet. */
  letters: readonly string[];
  /** Die Buchstaben, unter denen wirklich etwas steht. */
  available: ReadonlySet<string>;
  /** Der gewaehlte Buchstabe, oder null. */
  value: string | null;
  /** Bekommt den neuen Buchstaben, oder null fuer "alle". */
  onSelect: (letter: string | null) => void;
  allLabel: string;
  /** Ob "alle" als aktiv gilt — der Aufrufer weiss, ob nebenbei eine Suche laeuft. */
  allActive: boolean;
  groupLabel: string;
}) {
  if (letters.length === 0) return null;
  // Ohne die Polsterung: sie unterscheidet sich zwischen "Alle" und einem Buchstaben, und zwei
  // px-Klassen an EINEM Element liessen die Reihenfolge im Stylesheet entscheiden, welche gilt.
  const base = "rounded-lg py-1 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50";
  const on = "bg-brand/20 text-brand ring-1 ring-brand/40";
  const off = "bg-veil text-ink-soft hover:bg-veil-strong hover:text-ink";
  return (
    <div className="flex flex-wrap gap-1" role="group" aria-label={groupLabel}>
      <button type="button" onClick={() => onSelect(null)} aria-pressed={allActive} className={`${base} px-2.5 ${allActive ? on : off}`}>
        {allLabel}
      </button>
      {letters.map((L) => {
        const has = available.has(L);
        const sel = value === L;
        return (
          <button
            key={L}
            type="button"
            disabled={!has}
            onClick={() => onSelect(sel ? null : L)}
            aria-pressed={sel}
            className={`${base} min-w-[1.9rem] px-2 tabular-nums ${sel ? on : has ? off : "cursor-default text-ink-dim/30"}`}
          >
            {L}
          </button>
        );
      })}
    </div>
  );
}
