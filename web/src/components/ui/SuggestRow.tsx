"use client";

import { Children, useCallback, useState, useSyncExternalStore, type ReactNode } from "react";
import { DisclosureButton } from "@/components/ui/DisclosureButton";

import { useLocaleOptional } from "@/lib/i18n";
import { showLessLabel } from "@/lib/disclosure-labels";
import { fmtNum } from "@/lib/units";

/**
 * Wie viele Chips die CSS-Regel bei welcher Breite stehen laesst — die GENAUE Gegenseite der
 * `.suggest-row`-Leiter in globals.css, von der breitesten Stufe abwaerts.
 *
 * DIE ZWEI HAELFTEN WAREN AUSEINANDERGELAUFEN. Am 26.09.2026 bekam die CSS-Leiter zwei Stufen
 * dazu (3 / 4 / 5 / 7 / 9 statt 3 / 4 / 5), die Zaehlung am Knopf nicht — sie rechnete weiter
 * mit `klein ? 3 : gross ? 5 : 4`. Ab 1280 px zeigte das CSS also sieben Chips und der Knopf bot
 * zwei weitere an, ab 1536 px neun und vier weitere; gemessen am 04.10.2026 auf
 * /best-time-to-visit/country/spain bei genau 1280 px: sechs Ziele, alle sechs sichtbar, darunter
 * „Mehr · 1". Ein Knopf, der nichts aufdeckt, ist schlimmer als keiner — er behauptet, die Seite
 * halte etwas zurueck.
 *
 * `suggest-row.guard.test.ts` liest die Leiter aus globals.css und vergleicht sie mit dieser.
 */
export const SUGGEST_CAP_STEPS: ReadonlyArray<{ minPx: number; cap: number }> = [
  { minPx: 1536, cap: 9 },
  { minPx: 1280, cap: 7 },
  { minPx: 1024, cap: 5 },
  { minPx: 640, cap: 4 },
  { minPx: 0, cap: 3 },
];

/** Die Deckelung dieser Breite. Server: die 640er-Stufe, wie bisher — der Server kennt die
 *  Breite nicht, und die Zahl am Knopf korrigiert sich nach der Hydration. */
function useSuggestCap(): number {
  const subscribe = useCallback((onChange: () => void) => {
    if (typeof window === "undefined" || !window.matchMedia) return () => {};
    const mqls = SUGGEST_CAP_STEPS.filter((s) => s.minPx > 0).map((s) => window.matchMedia(`(min-width: ${s.minPx}px)`));
    for (const m of mqls) m.addEventListener("change", onChange);
    return () => { for (const m of mqls) m.removeEventListener("change", onChange); };
  }, []);
  return useSyncExternalStore(
    subscribe,
    () => {
      if (typeof window === "undefined" || !window.matchMedia) return 4;
      return (SUGGEST_CAP_STEPS.find((s) => s.minPx === 0 || window.matchMedia(`(min-width: ${s.minPx}px)`).matches) ?? SUGGEST_CAP_STEPS[SUGGEST_CAP_STEPS.length - 1]).cap;
    },
    () => 4,
  );
}

/**
 * Eine Vorschlagsreihe mit eigenem Umschalter — drei bis fuenf Chips, und auf Wunsch alle.
 *
 * `suggest-row` in globals.css deckelt die Reihe per CSS (3 / 4 / 5 nach Breite) und liest
 * dabei `:not(.suggest-row-open)`. Genau diese Klasse setzt dieser Baustein: die Regel bleibt,
 * wo sie ist, und bekommt einen Schalter.
 *
 * Gedacht fuer Reihen, die EINE Sache vollstaendig fuehren und deren Rest man deshalb sehen
 * koennen muss: die Straende eines Landes, die Skigebiete eines Landes, die Themen eines
 * Landes. Nicht fuer die Streu-Reihen („Weltweit", „Mehr fuer <Ort>"), die ohnehin nur eine
 * Auswahl zeigen — dort waere ein Knopf ein Versprechen auf Vollstaendigkeit, das die Reihe
 * gar nicht einloest.
 *
 * Die Zahl am Knopf haengt an der Breite, weil der Deckel es tut. Das darf sie: die beiden
 * Haken sind useSyncExternalStore-Haken mit eigenem Server-Schnappschuss — React hydriert mit
 * dem Server-Wert und rendert danach mit dem echten, ohne Warnung und ohne Sprung im Aufbau.
 *
 * Die Beschriftungen sind optional: ohne sie liest die Reihe „Mehr" / „Weniger anzeigen" und die
 * Zahlenschrift aus dem Locale-Kontext. So kann auch eine Server-Komponente eine Verzeichnisreihe
 * mit Knopf setzen, ohne drei Werte durchzureichen — die Luecke, durch die bis v1.26.38 ueber
 * 4.000 Eintraege (alle Gipfel je Kontinent, 235 Flughafen-Laender, 626 Straende Amerikas) auf dem
 * Telefon hinter einem Deckel ohne Knopf verschwanden (Pruefung vom 12.09.2026).
 *
 * `forceOpen` klappt die Reihe auf und nimmt den Knopf weg — fuer Listen unter einem Suchfeld:
 * wer sucht, will alle Treffer sehen, nicht drei davon.
 */
export function SuggestRow({
  className,
  children,
  labelMore,
  labelLess,
  tag,
  tight = false,
  forceOpen = false,
}: {
  /** Die Zeilenklassen des Aufrufers — `suggest-row` haengt dieser Baustein selbst an. */
  className?: string;
  children: ReactNode;
  labelMore?: string;
  labelLess?: string;
  /** BCP47-Tag fuer die Zahl am Knopf. */
  tag?: string;
  /** Reihe steht in einer halbbreiten Karte: dann immer drei, siehe `.suggest-row-tight`. */
  tight?: boolean;
  /** Alles zeigen, kein Knopf (z. B. waehrend einer Suche). */
  forceOpen?: boolean;
}) {
  const [offenState, setOffen] = useState(false);
  const loc = useLocaleOptional();
  const breit = useSuggestCap();
  const offen = offenState || forceOpen;
  // `.suggest-row-tight` deckelt in globals.css fest bei drei, unabhaengig von der Breite.
  const deckel = tight ? 3 : breit;
  const gesamt = Children.count(children);
  const versteckt = Math.max(0, gesamt - deckel);
  const more = labelMore ?? loc?.t("nav.more") ?? "More";
  const less = labelLess ?? showLessLabel(loc?.code ?? "en");
  const numTag = tag ?? loc?.tag ?? "en";
  return (
    <>
      <div className={`${className ?? ""} suggest-row${tight ? " suggest-row-tight" : ""}${offen ? " suggest-row-open" : ""}`}>{children}</div>
      {!forceOpen && (versteckt > 0 || offen) && (
        <DisclosureButton
          open={offen}
          onToggle={() => setOffen((o) => !o)}
          labelMore={more}
          labelLess={less}
          count={offen ? undefined : fmtNum(versteckt, numTag)}
          className="mt-2.5"
        />
      )}
    </>
  );
}
