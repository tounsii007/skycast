"use client";

import { Children, useState, type ReactNode } from "react";
import { DisclosureButton } from "@/components/ui/DisclosureButton";
import { useLargeViewport, useSmallViewport } from "@/lib/use-small-viewport";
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
 */
export function SuggestRow({
  className,
  children,
  labelMore,
  labelLess,
  tag,
  tight = false,
}: {
  /** Die Zeilenklassen des Aufrufers — `suggest-row` haengt dieser Baustein selbst an. */
  className?: string;
  children: ReactNode;
  labelMore: string;
  labelLess: string;
  /** BCP47-Tag fuer die Zahl am Knopf. */
  tag: string;
  /** Reihe steht in einer halbbreiten Karte: dann immer drei, siehe `.suggest-row-tight`. */
  tight?: boolean;
}) {
  const [offen, setOffen] = useState(false);
  const klein = useSmallViewport();
  const gross = useLargeViewport();
  const deckel = tight ? 3 : klein ? 3 : gross ? 5 : 4;
  const gesamt = Children.count(children);
  const versteckt = Math.max(0, gesamt - deckel);
  return (
    <>
      <div className={`${className ?? ""} suggest-row${tight ? " suggest-row-tight" : ""}${offen ? " suggest-row-open" : ""}`}>{children}</div>
      {(versteckt > 0 || offen) && (
        <DisclosureButton
          open={offen}
          onToggle={() => setOffen((o) => !o)}
          labelMore={labelMore}
          labelLess={labelLess}
          count={offen ? undefined : fmtNum(versteckt, tag)}
          className="mt-2.5"
        />
      )}
    </>
  );
}
