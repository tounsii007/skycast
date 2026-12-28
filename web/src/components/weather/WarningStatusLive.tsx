"use client";

// Der Warnungs-Zustandskasten fuer die BROWSER-Aufrufer — mit einem Tor vor dem Ladesatz.
//
// Befund 11.10.2026, gemessen am ausgelieferten HTML der Produktion (v1.40.94): „Checking
// official warnings…" stand auf `/`, auf `/severe-weather` und auf JEDER Ortsseite
// `/weather/<land>/<ort>`. Nicht fuer einen Augenblick — als ENDZUSTAND. Der Grund ist der
// Anfangszustand des Hakens: `useOfficialWarnings` gibt `{status:"loading"}` zurueck, solange
// kein Ergebnis da ist (use-official-warnings.ts), und dieser Zustand wird mit-serverseitig
// gerendert. Wer die Seite ohne JavaScript liest — ein Crawler, der AdSense-Pruefcrawl, ein
// Lesemodus — bekommt einen Satz, der eine Pruefung ANKUENDIGT, die in seiner Fassung der
// Seite nie stattfindet. Eine Seite, die „ich pruefe gerade" sagt und nie antwortet, ist
// schlechter als eine, die nichts sagt.
//
// `useHydrated` trennt die beiden Faelle, die vorher gleich aussahen: VOR der Hydration gibt
// es gar keinen laufenden Abruf (der Effekt hat nicht begonnen), also wird auch nichts
// angekuendigt — dort steht ein Platzhalter in Kastenhoehe. ERST wenn der Browser wirklich
// fragt, erscheint der Satz, und dann loest er sich auch auf. Fuer den Leser aendert sich
// damit nichts; aus dem ausgelieferten HTML verschwindet die Ankuendigung.
//
// Warum ein eigenes Bauteil und nicht ein Haken IN WarningStatus: WarningStatus rendert
// bewusst OHNE "use client", weil `CountryWarningsView` es auf dem SERVER zeichnet (siehe
// dessen Docblock). Ein Haken dort wuerde das brechen. Die Laenderseite braucht das Tor auch
// nicht: sie reicht ein fertiges Ergebnis herein und kennt „loading" nicht.
import { useHydrated } from "@/lib/use-hydrated";
import { WarningStatus } from "@/components/weather/WarningStatus";
import type { WarningResult } from "@/lib/warnings";

type Props = Pick<WarningResult, "status" | "checkedAt"> & { lang: string; onRetry?: () => void };

export function WarningStatusLive(props: Props) {
  const hydrated = useHydrated();
  if (!hydrated && props.status === "loading") {
    // Kastenhoehe wie der Satzkasten darunter, damit beim Einsetzen nichts springt. `aria-busy`
    // statt eines Textes: ein Vorleser soll hier nichts ansagen, was noch nicht laeuft.
    return <div role="status" aria-busy="true" className="h-[46px] rounded-2xl border border-border" />;
  }
  return <WarningStatus {...props} />;
}
