"use client";

import { cn } from "@/lib/cn";
import { CHEVRON_DOWN_ID, SpriteIcon } from "@/components/ui/SpriteIcon";

/**
 * Der eine Auf-/Zuklapper der App.
 *
 * Er stand bis v1.25.29 fuenfmal handgeschrieben da — im Kopfbereich der Uebersicht, unter der
 * Tagesliste der Stadtseite, zweimal im Reise-Explorer und unter der Stundentabelle. Vier davon
 * waren fast gleich und eine ganz anders, und "fast gleich" heisst hier: andere Hoehe, andere
 * Schriftgroesse, mal ein Fokusring und mal keiner, mal `aria-expanded` und mal nicht. Nebeneinander
 * faellt das nicht auf, hintereinander auf einer Seite schon.
 *
 * ZWEI BAUARTEN, weil es zwei Orte gibt:
 *   - `pill` steht NEBEN dem, was es aufklappt (unter einem Kachelraster, unter einer Leiste).
 *   - `bar`  steht UNTER einer Tabelle und nimmt ihre volle Breite auf, wie ein Tabellenfuss.
 *
 * Gemeinsam ist beiden, was vorher zufaellig verteilt war:
 *   - `aria-expanded` IMMER. Ohne es ist der Knopf fuer eine Sprachausgabe ein Knopf ohne
 *     Zustand — man hoert "Mehr" und erfaehrt nie, dass etwas aufgegangen ist.
 *   - Ein sichtbarer Fokusring, und auf groben Zeigern 44 px Hoehe (WCAG 2.5.5).
 *   - Das Chevron in derselben runden Flaeche wie in der FAQ, das sich beim Oeffnen dreht.
 *     Es ist die einzige Stelle, an der die App zeigt, dass hier etwas auf- und zugeht — und
 *     sie zeigt es jetzt ueberall gleich.
 *   - Die Zahl dahinter ist optional und sagt, wie viele der naechste Klick BRINGT. Als Ziffer
 *     hinter einem Mittelpunkt braucht sie keine Uebersetzung und keine Grammatik; das Wort
 *     davor kommt aus dem Wortschatz der App (nav.more / act.close und ihre Geschwister).
 *
 *     Sie kommt als ZEICHENKETTE herein, nicht als Zahl: fmtNum() gehoert dem Aufrufer, der
 *     seine Locale kennt. Ein `{count}` hier haette in ar/fa lateinische Ziffern gerendert,
 *     mitten in einer Oberflaeche mit arabisch-indischen — der Fehler waere klein, still und
 *     nur einem Muttersprachler aufgefallen.
 */
export function DisclosureButton({
  open,
  onToggle,
  labelMore,
  labelLess,
  count,
  variant = "pill",
  className,
}: {
  open: boolean;
  onToggle: () => void;
  /** Beschriftung im zugeklappten Zustand ("Mehr", "Mehr anzeigen"). */
  labelMore: string;
  /** Beschriftung im aufgeklappten ("Schliessen", "Weniger anzeigen"). */
  labelLess: string;
  /** Wie viele der naechste Klick nachlegt — bereits mit fmtNum formatiert. */
  count?: string;
  variant?: "pill" | "bar";
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={open}
      // `disclosure-btn` / `disclosure-knob` (globals.css) instead of the long class strings: every
      // chip row and card grid carries one of these, 178 on /beach-weather alone.
      className={cn(
        "group disclosure-btn",
        variant === "pill"
          ? "min-h-9 rounded-xl bg-veil px-3 text-xs hover:bg-veil-strong"
          : "w-full justify-center rounded-2xl glass py-2.5 text-sm hover:bg-veil active:scale-[0.99]",
        className,
      )}
    >
      <span
        className="disclosure-knob"
        style={open ? { transform: "rotate(180deg)" } : undefined}
        aria-hidden="true"
      >
        <SpriteIcon id={CHEVRON_DOWN_ID} className="size-3.5" />
      </span>
      {open ? labelLess : labelMore}
      {!open && count && <span className="tnum text-ink-dim">· {count}</span>}
    </button>
  );
}
