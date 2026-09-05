// Die gemeinsame Bauart fuer <details>/<summary> — das serverseitige Gegenstueck zu
// DisclosureButton (der ist ein Knopf mit Zustand und braucht "use client").
//
// Warum getrennt: die aufklappbaren Bloecke der SEO-Seiten sind bewusst JS-frei. Sie muessen
// aus der SSR-Nutzlast lesbar sein, weil die KI-Crawler, die robots.ts einlaedt, kein
// JavaScript ausfuehren und nie ein zweites Mal wiederkommen. Ein natives <details> kann das;
// ein Knopf mit useState kann es nicht.
//
// Was die beiden Exporte vereinheitlichen, war vorher fuenfmal anders geloest: eine Zeile ohne
// jede Ruecmeldung beim Ueberfahren, ein „→" als Aufklapp-Zeichen, zwei Bloecke ganz ohne
// Hinweis darauf, dass sie sich oeffnen lassen, und zweimal das Standard-Dreieck des Browsers,
// weil niemand den Marker versteckt hatte.

/**
 * Die Klassen fuer die anklickbare Zeile eines <summary>.
 *
 * `list-none` plus die WebKit-Regel entfernen das Standard-Dreieck (Safari braucht beides),
 * `hover:bg-veil` gibt die Ruecmeldung, dass die ganze Zeile das Ziel ist, und der Fokusring
 * macht sie mit der Tastatur auffindbar. `rounded-xl` faengt beides innerhalb der Kachel ein.
 */
export const AUFKLAPP_ZEILE =
  "group rounded-xl transition hover:bg-veil focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50";

export const SUMMARY_ROW =
  `${AUFKLAPP_ZEILE} flex cursor-pointer list-none items-center justify-between gap-3 px-2 py-2.5 [&::-webkit-details-marker]:hidden`;

/**
 * Das Chevron rechts in der Zeile: eine runde Flaeche, die sich beim Oeffnen dreht.
 *
 * Von Hand gezeichnet statt aus lucide-react importiert. Das ist kein Geiz, sondern eine
 * Lehre aus v1.25.30: derselbe Import in FaqList hat zwei Tests umgeworfen, die das Paket
 * teilweise nachbilden — und diese Bausteine laufen auf sehr vielen SEO-Seiten, die ausser
 * React nichts brauchen sollen. Drei Punkte zeichnet man selbst.
 *
 * `rotateClass`: aufrufende Bloecke mit BENANNTER Gruppe (`group/day`) brauchen
 * `group-open/day:rotate-180`; ohne Namen genuegt die Vorgabe.
 */
export function SummaryChevron({ rotateClass = "group-open:rotate-180" }: { rotateClass?: string }) {
  return <Chevron dreh={rotateClass} />;
}

/**
 * Dasselbe Zeichen fuer Zeilen, die kein <details> sind, sondern ein <button> mit eigenem
 * Zustand: die Tageslisten der Uebersicht und der Stadtseite.
 *
 * Warum sie nicht auch <details> sind: ihre Detailflaeche wird mit framer-motion in der Hoehe
 * animiert und es darf immer nur EINE Zeile offen stehen. Beides kann ein natives <details>
 * nicht. Sie muessen also anders gebaut sein — aber nicht anders AUSSEHEN.
 */
export function RowChevron({ open }: { open: boolean }) {
  return <Chevron dreh={open ? "rotate-180" : ""} />;
}

function Chevron({ dreh }: { dreh: string }) {
  return (
    <span
      className={`grid size-7 shrink-0 place-items-center rounded-full bg-veil-strong text-ink-dim transition duration-300 group-hover:text-ink ${dreh}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-4"
      >
        <path d="m6 9 6 6 6-6" />
      </svg>
    </span>
  );
}
