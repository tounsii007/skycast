"use client";

import { Children, useState, type ReactNode } from "react";
import { DisclosureButton } from "@/components/ui/DisclosureButton";
import { useLargeViewport, useSmallViewport } from "@/lib/use-small-viewport";
import { useLocaleOptional } from "@/lib/i18n";
import { showLessLabel } from "@/lib/disclosure-labels";
import { fmtNum } from "@/lib/units";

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
  const klein = useSmallViewport();
  const gross = useLargeViewport();
  const offen = offenState || forceOpen;
  const deckel = tight ? 3 : klein ? 3 : gross ? 5 : 4;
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
