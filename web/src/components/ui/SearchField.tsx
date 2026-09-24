"use client";

import { Search } from "lucide-react";

/**
 * Das Suchfeld der Verzeichnisseiten — einmal, statt zehnmal abgeschrieben.
 *
 * Zehn Ansichten fuehrten dasselbe Feld: Strand-, Ski-, Veranstaltungs-, Laender- und
 * Staedte-Hub, die vier Regional-Hubs und die Surf-Suche. Neun davon Zeichen fuer Zeichen
 * gleich, und genau daran sieht man, was diese Art von Wiederholung kostet:
 *
 *   · Bis v1.34.77 stand EINES der zehn auf `text-sm`. Ein iPhone zoomt bei weniger als 16 px
 *     die ganze Seite heran — auf neun Hubs nicht, auf dem Laenderatlas schon.
 *   · Bis v1.34.78 war KEINES ein `type="search"`: keine Suchtastatur, keine abgeschaltete
 *     Autokorrektur, kein Loeschkreuz.
 *   · Der Lupe im Staedteverzeichnis fehlte `pointer-events-none`. Wer auf einem Telefon auf
 *     das Symbol tippt — und man tippt auf das Symbol —, traf dort nicht das Eingabefeld.
 *
 * Jede dieser drei Korrekturen musste zehnmal gemacht werden. Die naechste muss es einmal.
 *
 * Zwei der zehn wichen ab (der Laenderatlas mit einer flacheren Pille, das Staedteverzeichnis
 * mit etwas mehr Hoehe). Beide tragen jetzt die Form der uebrigen acht: ein Suchfeld, das auf
 * jeder Verzeichnisseite gleich aussieht, ist keine Einbusse, sondern der Punkt.
 */
export function SearchField({
  value,
  onChange,
  label,
  placeholder,
}: {
  value: string;
  /** Bekommt den reinen Text — der Aufrufer entscheidet, was er sonst noch zuruecksetzt. */
  onChange: (value: string) => void;
  /** Beschriftung fuer Screenreader; ohne eigenen Platzhalter zugleich der Platzhalter. */
  label: string;
  placeholder?: string;
}) {
  return (
    <div className="relative">
      {/* z-10 und pointer-events-none: das Eingabefeld dahinter ist Glas (eigener Stapelkontext)
          und uebermalte die Lupe sonst (v1.26.1); und ein Symbol, das Klicks abfaengt, ist auf
          einem Telefon eine tote Flaeche mitten im Suchfeld. */}
      <Search className="pointer-events-none absolute start-4 top-1/2 z-10 size-5 -translate-y-1/2 text-ink-dim" aria-hidden="true" />
      <input
        suppressHydrationWarning
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder ?? label}
        aria-label={label}
        // Ein Suchfeld, das sich als Suchfeld zu erkennen gibt: Suchtastatur statt Eingabetaste,
        // keine Autokorrektur, die "Fuerteventura" in "Fuerte Ventura" umschreibt, und das
        // Loeschkreuz, das auf einem Telefon der einzige bequeme Weg aus einer Suche ist
        // (globals.css gibt ihm die Farben des Themas).
        type="search"
        enterKeyHint="search"
        autoCapitalize="off"
        autoCorrect="off"
        spellCheck={false}
        // 16 px (text-base), NICHT 14: ein iPhone zoomt die ganze Seite heran, sobald ein
        // Eingabefeld mit weniger als 16 px den Fokus bekommt, und der Viewport dieser App
        // setzt bewusst kein maximum-scale.
        className="w-full rounded-2xl glass py-3.5 ps-12 pe-4 text-base text-ink outline-none placeholder:text-ink-dim focus:ring-1 focus:ring-brand/50"
      />
    </div>
  );
}
