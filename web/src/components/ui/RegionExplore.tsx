// KEINE Client-Direktive: zwei der fuenf Hubs, die diesen Abschnitt zeigen, sind
// Server-Komponenten (Surf, Gipfel), drei sind Client-Komponenten (Strand, Ski, Reisezeit).
// Ein Baustein ohne
// eigene Haken passt in beide Welten — und deshalb nimmt er auch einen BASISPFAD statt zweier
// Funktionen: eine Funktion laesst sich nicht als Requisite ueber die Server-Client-Grenze
// reichen, ein String schon.

import Link from "next/link";
import { fmtNum } from "@/lib/units";
import { Flag } from "@/components/ui/Flag";
import { SuggestRow } from "@/components/ui/SuggestRow";

/** Ein Kontinent- oder Land-Unterhub: Beschriftung, Ziel-Slug, Anzahl, bei Laendern die Flagge. */
export interface RegionLink {
  slug: string;
  label: string;
  count: number;
  /** ISO-2 — nur bei Laendern, traegt die Flagge. */
  cc?: string;
}

/**
 * „Nach Region erkunden" — die Chipreihen, ueber die ein Hub auf seine Kontinent- und
 * Land-Unterseiten zeigt. Einmal, statt fuenfmal abgeschrieben.
 *
 * Strand-, Ski-, Reisezeit-, Surf- und Gipfel-Hub fuehrten denselben Abschnitt. Die Kopien waren
 * auseinandergelaufen, und man sieht an jeder Abweichung, wie:
 *
 *   · Drei von fuenf schrieben die Flaggen-Medaille als siebenteilige Klassenkette aus, obwohl
 *     `flag-dot` in globals.css genau dafuer existiert — und sie fehlte dort, wo die Kette die
 *     Hover-Regel nicht mitkopiert hatte: die Flagge leuchtete auf zwei Hubs mit, auf drei nicht.
 *   · Der Gipfel-Hub formatierte seine Anzahl mit fmtNum (also „1.550" im Deutschen), die
 *     anderen vier schrieben die nackte Zahl. Jetzt formatiert sie jeder, der ein Tag mitgibt.
 *   · Der Strand-Hub zeichnete den Abschnitt auch dann, wenn beide Reihen leer waren — eine
 *     Ueberschrift ueber nichts.
 *
 * Die Reihen bleiben `SuggestRow`: sie sind der Verteiler auf die Unterhubs, also darf man sie
 * verstecken, aber nicht kuerzen.
 */
export function RegionExplore({
  heading,
  continentLabel,
  countryLabel,
  continents,
  countries,
  base,
  tag,
}: {
  heading: string;
  continentLabel: string;
  countryLabel: string;
  continents: RegionLink[];
  countries: RegionLink[];
  /** Der Hub-Pfad mit Sprachpraefix, z. B. "/de/beach-weather" — die Ziele sind
   *  `<base>/continent/<slug>` und `<base>/country/<slug>`. */
  base: string;
  /** BCP47 fuer die Zahlenschrift. Ohne Tag bleibt die Zahl unformatiert. */
  tag?: string;
}) {
  if (continents.length === 0 && countries.length === 0) return null;
  const n = (v: number) => (tag ? fmtNum(v, tag, { useGrouping: true }) : String(v));
  return (
    <section className="rounded-3xl glass p-5">
      <h2 className="text-sm font-semibold text-ink">{heading}</h2>
      {continents.length > 0 && (
        <>
          <p className="mb-3 mt-2 text-xs font-semibold text-ink-soft">{continentLabel}</p>
          <SuggestRow className="flex flex-wrap gap-2">
            {continents.map((c) => (
              <Link key={c.slug} href={`${base}/continent/${c.slug}`} className="chip">
                {c.label} <span className="text-ink-dim">{n(c.count)}</span>
              </Link>
            ))}
          </SuggestRow>
        </>
      )}
      {countries.length > 0 && (
        <>
          <p className="mb-3 mt-4 text-xs font-semibold text-ink-soft">{countryLabel}</p>
          <SuggestRow className="flex flex-wrap gap-2">
            {countries.map((c) => (
              <Link key={c.slug} href={`${base}/country/${c.slug}`} className="group chip-lead">
                <span className="flag-dot"><Flag code={c.cc} /></span>
                {/* Der Laendername ist SERVERSEITIG massgeblich: er wird in der Routensprache
                    gerendert, und das ausgelieferte HTML ist, was Crawler indexieren.
                    lib/region-names.ts fixiert die vier Codes, deren ICU-Schreibweise sich
                    zwischen Node und Browser unterscheidet; suppressHydrationWarning faengt den
                    Rest ab (ein Browser ohne Daten fuer die Sprache). */}
                <span suppressHydrationWarning>{c.label}</span> <span className="text-ink-dim">{n(c.count)}</span>
              </Link>
            ))}
          </SuggestRow>
        </>
      )}
    </section>
  );
}
