import { inRegion } from "@/lib/travel";

/**
 * Ein dezenter Farbton je Kontinent, damit gruppierte Länderkarten auf einen Blick
 * unterscheidbar sind statt als identische Flächen zu lesen. Die Reihenfolge ist so
 * gewählt, dass überlappende Regionen (die arabische Welt liegt in Asien UND Afrika)
 * stabil auf genau einen Ton auflösen. Client-tauglich.
 *
 * Die Werte sind `var(--color-*)`-Verweise, KEINE Hex-Literale. Als Literale
 * (#4aa3ff, #5ad1b3, …) schalteten sie mit keinem Farbmodus um: der helle Modus
 * zeigte den Dunkelmodus-Ton auf weißem Glas. Am 31.08.2026 gemessen war das
 * allein auf /beach-weather und /ski-weather für 466 Textstellen zwischen 1,82:1
 * und 3,06:1 verantwortlich — die mit Abstand größte Einzelursache im hellen Modus.
 * Über die Token dunkelt der helle Modus jeden Ton nach (siehe globals.css), und
 * die Ratsche in src/test/contrast-light.test.ts hält das fest.
 *
 * `var()` löst überall auf, wo diese Werte landen: inline-`style`, SVG-fill/stroke
 * und Farbverlaufs-Strings über `tint()`. NICHT in <canvas> — dort wird die
 * Funktion bewusst nicht benutzt (dieselbe Regel wie für ACCENTS in lib/colors.ts).
 */
export function continentAccent(cc: string): string {
  if (inRegion(cc, "europe")) return "var(--color-azure)";
  if (inRegion(cc, "americas")) return "var(--color-teal)";
  if (inRegion(cc, "oceania")) return "var(--color-cold)";
  if (inRegion(cc, "arab")) return "var(--color-mod)";
  if (inRegion(cc, "asia")) return "var(--color-accent)";
  if (inRegion(cc, "africa")) return "var(--color-hot)";
  return "var(--color-azure)";
}
