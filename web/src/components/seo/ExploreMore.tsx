// EINE Karte fuer den Navigationsschwanz der Nebenansichten statt zwei bis drei.
//
// Am Fuss jeder dieser Ansichten standen drei eigenstaendige Glaskarten hintereinander:
// "Mehr fuer <Stadt>" (Chips in andere Ansichten), "<Ansicht> · <Land>" (dieselbe Ansicht in
// anderen Staedten des Landes) und "Weltweit". Auf /de/uv-index/germany/berlin trugen zwei
// davon je EINE Chipzeile — gemessen 7 bzw. 2 Chips in einem 5er-Polster mit 24-px-Radius.
// Drei Rahmen, drei Ueberschriften der gleichen Rangstufe, ein Gedanke: wohin als Naechstes.
//
// Die Proben des UX-Audits sahen beides: `proximity` meldete die elf bis zwoelf Karten des
// Hauptstrangs mit durchweg 16 px Abstand ("identical spacing throughout — no visual grouping
// is expressed"), `chunking` die flachen Zehnerreihen. Eine Karte mit benannten Untergruppen
// druckt die Gruppierung aus, die vorher nur gedacht war, und nimmt zwei Rahmen samt Polster
// aus der Seite.
//
// Fuer die Gliederung ist es zusaetzlich die richtige Form: aus drei h2 gleichen Ranges wird
// ein h2 mit h3-Untertiteln (vgl. die Iteration, die 180 gleichrangige Ueberschriften auf den
// Hubs zusammenfasste).
import type { ReactNode } from "react";

/** Eine benannte Zeile innerhalb der Karte — der Trennstrich kommt von der Karte.
 *  `raw`: die Zeile bringt ihren eigenen Umbruchbehaelter mit (z. B. eine `<ul>`). */
export function ExploreGroup({ label, children, raw = false }: { label: ReactNode; children: ReactNode; raw?: boolean }) {
  return (
    <div className="py-3 first:pt-0 last:pb-0">
      {/* Keine Versalien-Eyebrow (Hausregel der Nebenansichten): dieselbe Schriftgroesse wie die
          Kartenbeschriftungen, nur leiser als die Karten-Ueberschrift darueber. */}
      <h3 className="text-xs font-medium text-ink-soft">{label}</h3>
      {raw ? <div className="mt-2">{children}</div> : <div className="mt-2 flex flex-wrap gap-2 suggest-row">{children}</div>}
    </div>
  );
}

export function ExploreMore({ heading, children }: { heading: string; children: ReactNode }) {
  return (
    <section className="rounded-3xl glass p-5" aria-labelledby="explore-more-heading">
      {/* Ohne Symbol vor der Ueberschrift, wie jede Karte auf Uebersicht und Wetterseite. */}
      <h2 id="explore-more-heading" className="text-sm font-semibold text-ink">{heading}</h2>
      <div className="mt-3 divide-y divide-white/5">{children}</div>
    </section>
  );
}
