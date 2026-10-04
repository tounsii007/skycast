import { dtf } from "@/lib/intl-cache";

/**
 * DER ABGEKUERZTE WOCHENTAG IN SATZSTELLUNG — nicht alleinstehend.
 *
 * CLDR haelt zwei Formen getrennt: die STANDALONE-Form (ein Wochentag fuer sich, etwa als
 * Spaltenkopf) und die FORMAT-Form (derselbe Tag innerhalb eines Datums oder einer Phrase).
 * Fuer 33 der 34 Sprachen sind sie gleich. Fuer LETTISCH nicht:
 *
 *     Intl.DateTimeFormat("lv", { weekday: "short" })                  -> „Ceturtd."
 *     Intl.DateTimeFormat("lv", { weekday: "short", day: "numeric" })  -> „ceturtd., 8."
 *
 * Lettische Wochentagsnamen werden kleingeschrieben; der Grossbuchstabe gilt nur
 * alleinstehend. Die Chips setzen den Tag aber HINTER eine Praeposition
 * („Uzticami līdz …", „Augsts risks no …") — das ist Satzstellung, und dort rendert die
 * Standalone-Form einen Grossbuchstaben mitten in die Phrase.
 *
 * Gefunden am 04.10.2026 vom zweiten Gegenleser der finno-baltischen Gruppe. Der erste hatte
 * Lettisch ausdruecklich abgeschrieben („ICU liefert dort schon gross") und damit einen
 * Grossbuchstaben fuer richtig erklaert, der falsch ist. Dieselbe Klasse wie der
 * `capitalize`-Befund von v1.37.35, nur eine Schicht tiefer: dort setzte CSS den
 * Grossbuchstaben, hier die falsche CLDR-Form.
 *
 * WARUM NICHT EINFACH DIE DATUMSFORM NEHMEN. Weil sie mehr mitbringt als die
 * Grossschreibung: im Deutschen liefert sie „Do." MIT Punkt, und ein Abkuerzungspunkt
 * gehoert nicht in ein Etikett, das ohne Datum steht. Uebernommen wird deshalb NUR die
 * Schreibung des ersten Zeichens, und nur dann, wenn der Rest Zeichen fuer Zeichen gleich
 * ist. Gemessen ueber alle 34 Sprachen: genau eine aendert sich, Lettisch, in allen sieben
 * Tagen.
 */
export function weekdayShortInPhrase(date: Date, bcp: string): string {
  const alone = dtf(bcp, { weekday: "short" }).format(date);
  const inDate = dtf(bcp, { weekday: "short", day: "numeric" })
    .formatToParts(date)
    .find((p) => p.type === "weekday")?.value;
  if (!inDate || inDate === alone) return alone;
  // Nur das erste Zeichen, und nur seine Schreibung: der Rest muss identisch sein, sonst
  // traegt die Datumsform eine Zeichensetzung mit, die hier nicht hingehoert.
  const restAlone = alone.slice(1);
  if (restAlone !== inDate.slice(1)) return alone;
  if (alone.charAt(0).toLocaleLowerCase(bcp) !== inDate.charAt(0).toLocaleLowerCase(bcp)) return alone;
  return inDate.charAt(0) + restAlone;
}
