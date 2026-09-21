import type { CSSProperties, ElementType, ReactNode } from "react";
import { m as motion } from "framer-motion";
import { cn } from "@/lib/cn";
import { CardEdge, type CardEdgeVariant } from "./CardEdge";

interface Props {
  children: ReactNode;
  className?: string;
  strong?: boolean;
  sheen?: boolean;
  padded?: boolean;
  /** Opt-in tactile feedback: a hover lift + press scale for clickable cards.
   *  The lift/border are CSS (`.card-interactive`), the press is a spring on a
   *  `motion.div`; both auto-disable under the global reduced-motion config. */
  interactive?: boolean;
  /** Opt-in modern animated border (see CardEdge). Rendered as a child layer so
   *  it composes with `sheen`. Hover variants need a `.group` className. */
  edge?: CardEdgeVariant;
  /** Tint for `edge` (per-card metric hex); falls back to the live accent. */
  edgeColor?: string;
  style?: CSSProperties;
}

export function GlassCard({
  children,
  className,
  strong = false,
  // Seit v1.33.39 ohne Glanzkante als Vorgabe: die Karten des Hero-Redesigns (Stundenleiste,
  // Heute, Warnung, Niederschlag) sind schlichtes Glas, und daneben sahen die aelteren Karten
  // mit Glanz und farbigem Dauerrand wie eine zweite App aus (§43).
  sheen = false,
  padded = true,
  interactive = false,
  edge,
  edgeColor,
  style,
}: Props) {
  const classes = cn(
    "relative overflow-hidden rounded-3xl",
    strong ? "glass-strong" : "glass",
    sheen && "sheen",
    // Derselbe Innenabstand wie die Karten des Hero-Redesigns — auf jeder Breite.
    padded && "p-5",
    interactive && "card-interactive",
    className,
  );

  // Der farbige Rand ist nur noch eine RUECKMELDUNG auf anklickbaren Karten, kein Dauerschmuck.
  // Als Dauerrand ("ring", "breathe") trug ihn jede zweite Karte der Uebersicht in einer eigenen
  // Farbe, die neuen Karten gar nicht — gemessen am 21.09.2026 an /de, 390 px, beide Themen.
  const edgeLayer = edge && interactive ? <CardEdge variant={edge} color={edgeColor} /> : null;

  if (interactive) {
    return (
      <motion.div
        style={style}
        className={classes}
        whileTap={{ scale: 0.985 }}
        transition={{ type: "spring", stiffness: 400, damping: 30 }}
      >
        {edgeLayer}
        {children}
      </motion.div>
    );
  }

  return (
    <div style={style} className={classes}>
      {edgeLayer}
      {children}
    </div>
  );
}

/**
 * Die Rubriken-Beschriftung einer Karte.
 *
 * Vorgabe ist `h2`, nicht `h3`. Diese Karten sind die Abschnitte EINER Ansicht und stehen
 * damit genau eine Ebene unter deren H1 — mit `h3` sprang die Gliederung von h1 direkt auf h3.
 * Am 31.08.2026 auf /weather-copilot, /hourly-weather und /long-range-forecast gemessen; ein
 * Screenreader liest daraus eine Zwischenebene, die es nicht gibt.
 *
 * Sitzt eine Karte wirklich INNERHALB eines Abschnitts, der schon eine h2 trägt, gibt der
 * Aufrufer die Ebene über `as` ausdrücklich an.
 *
 * DIESELBE ÜBERSCHRIFT WIE DIE NEUEN KARTEN (v1.33.39). Hier stand eine 11-px-Zeile in
 * gedämpften Großbuchstaben; die Karten des Hero-Redesigns tragen `text-sm font-semibold
 * text-ink` in normaler Schreibung. Auf einer Ansicht standen beide untereinander. `self-stretch
 * text-start` hält die Überschrift auch in zentrierten Karten (Luftqualität, Wind) links —
 * zentriert war sie die einzige, die aus der Flucht fiel.
 */
export function CardLabel({
  children,
  as: Tag = "h2",
  className,
}: {
  children: ReactNode;
  as?: ElementType;
  className?: string;
}) {
  return (
    <Tag className={cn("self-stretch text-start text-sm font-semibold text-ink", className)}>
      {children}
    </Tag>
  );
}
