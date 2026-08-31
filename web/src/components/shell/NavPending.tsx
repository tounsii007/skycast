"use client";

import { useEffect } from "react";
import { useLinkStatus } from "next/link";
import { markNavPending } from "@/lib/nav-pending";

/**
 * Rückmeldung „deine Berührung ist angekommen“, direkt IM angetippten Navigationselement.
 *
 * Warum das nötig ist: die Navigationselemente laufen mit `prefetch={false}` — die untere
 * Leiste ist auf jeder Seite sichtbar, und mit Vorabruf zöge sie beim Laden den Routenbaum
 * jeder Vertikalen mit. Der Preis dafür ist, dass beim Tippen erst eine Server-Anfrage
 * losläuft, bevor irgendetwas passiert. Ohne Anzeige sah der Nutzer in dieser Zeit exakt
 * nichts: gemessen am 31.08.2026 bis zu sieben Sekunden altes Bild.
 *
 * `useLinkStatus()` muss ein Nachfahre seines <Link> sein — deshalb ist das eine eigene
 * kleine Komponente, die IN das Element gesetzt wird, statt eines Wertes von außen.
 *
 * Kein Umbruch: der Ring liegt absolut über dem Element und wird nur ein- und ausgeblendet
 * (die Dokumentation warnt ausdrücklich vor Anzeigen, die Platz einnehmen).
 *
 * Das Pulsieren braucht keinen eigenen `motion-safe`-Schutz: der globale
 * prefers-reduced-motion-Block in globals.css legt JEDE Animation der App still, dann bleibt
 * der Ring einfach ruhig stehen.
 */
export function NavPending() {
  const { pending } = useLinkStatus();

  // Den globalen Zähler mitführen, den die Fortschrittsleiste oben abonniert.
  useEffect(() => {
    if (!pending) return;
    return markNavPending();
  }, [pending]);

  // `animate-pulse` NUR im wartenden Zweig. Stand es fest in der Klassenliste, lief die
  // Animation auch im Ruhezustand — und eine laufende Animation gewinnt gegen den
  // deklarierten Wert, also übersteuerte sie `opacity-0`: gemessen leuchteten damit ALLE
  // 34 Einträge der Seitenleiste dauerhaft bei 0,44 statt keiner.
  return (
    <span
      aria-hidden="true"
      className={
        "pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-brand/45 transition-opacity duration-150 " +
        (pending ? "animate-pulse opacity-100" : "opacity-0")
      }
    />
  );
}
