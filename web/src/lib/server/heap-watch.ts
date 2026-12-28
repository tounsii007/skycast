import "server-only";
import { pendingStatsSizes } from "@/lib/api-stats";

/**
 * ── Eine Zeile pro Minute über den Zustand der V8-Halde ───────────────────────────────────────
 *
 * WARUM ES DIESE ZEILE BRAUCHT. Am 07.10.2026 starben beide Frontend-Replicas je zwölfmal mit
 * `FATAL ERROR: Ineffective mark-compacts near heap limit` bei ~1.550 von 1.624 MB, also etwa alle
 * 10–20 Minuten. Die Milderung steht (`deploy/frontend-recycle.sh` erneuert jetzt nach
 * Speicherdruck statt nach Alter), aber die URSACHE war den ganzen Tag nicht zu belegen, weil es
 * über die Halde zwischen zwei Abstürzen keine einzige Messung gab. Geprüft und AUSGESCHLOSSEN
 * wurden: die Intl-Formatter-Speicher (alle nur nach Sprache geschlüsselt), `resilientCache`
 * (200 Einträge / 32 MB), der ISR-Cache-Handler (2.000 Einträge / 64 MB) und `_boundaries`
 * (nur nach Chunk-Größe). Jeder weitere Verdacht wäre geraten — und ein Rateschuss, der zufällig
 * trifft, ist von einem, der nichts ändert, hinterher nicht zu unterscheiden.
 *
 * WAS DIE ZEILE ENTSCHEIDET. Der Fatal-Text nennt `1554.6 (1597.8) MB`, und das ist V8-Old-Space:
 * externe Puffer lösen keinen „heap limit"-Fehler aus, sondern einen Container-OOM (Exit 137).
 * Es sind also erreichbare JS-Objekte, die eine Mark-Compact nicht einsammeln kann. Genau das
 * trennt diese Zeile mit:
 *
 *   • `heapUsed` gegen `external`/`arrayBuffers` — wachsen die Objekte oder die Puffer?
 *   • `statsKeys` — die vier Zähler-Karten in lib/api-stats sind auf 50.000 Schlüssel je Karte
 *     gedeckelt. Bei 135.240 gecrawlten URLs ist der Deckel erreichbar, und bei einem
 *     fehlschlagenden Flush (die api lief heute in Zeitabbrüche) wird der Schnappschuss
 *     ZURÜCKGELEGT. Stehen sie am Deckel, sind das geparkte ~70 MB — viel, aber nicht die
 *     1,5 GB; stehen sie weit darunter, sind sie aus der Frage heraus.
 *   • `up` — die Steigung je Minute ist die eigentliche Messgröße. Eine einzelne Zahl sagt
 *     nichts; 80–120 MB/min ist der beobachtete Wert, gegen den jeder Eingriff zu prüfen ist.
 *
 * Bewusst NICHT hier: der ISR-Speicher. Der Cache-Handler ist eine .cjs außerhalb von `src`, die
 * Next über `require.resolve` lädt; sie von hier aus nachzuladen würde womöglich eine ZWEITE
 * Instanz mit eigenem `mem` anlegen, und die gemessene Größe wäre dann die der Messung. Lieber
 * eine Zahl weniger als eine falsche ([[sonde-misserfolg-sieht-aus-wie-befund]]).
 */

/** Wie oft gemessen wird. Eine Minute: 1.440 Zeilen je Replica und Tag sind im Log zu finden,
 *  ohne es zu überschwemmen, und bei 80–120 MB/min ist das noch eine brauchbare Auflösung. */
export const HEAP_SAMPLE_MS = 60_000;

export interface HeapSample {
  /** Sekunden seit Prozessstart — ohne sie ist kein Wert einzuordnen. */
  upSec: number;
  rssMb: number;
  heapUsedMb: number;
  heapTotalMb: number;
  externalMb: number;
  arrayBuffersMb: number;
  /** Distinkte Schlüssel je Zähler-Karte; der Deckel liegt bei 50.000. */
  statsKeys: { api: number; views: number; pages: number; dims: number };
}

const MB = 1024 * 1024;
const mb = (bytes: number): number => Math.round(bytes / MB);

/** Eine Probe. Reines Lesen, wirft nie — `process.memoryUsage()` ist der einzige Aufruf, der
 *  überhaupt scheitern könnte, und ein Fehler darf den Herzschlag nicht mitnehmen. */
export function heapSample(
  usage: () => NodeJS.MemoryUsage = process.memoryUsage,
  uptime: () => number = process.uptime,
): HeapSample {
  const u = usage();
  const s = pendingStatsSizes();
  return {
    upSec: Math.round(uptime()),
    rssMb: mb(u.rss),
    heapUsedMb: mb(u.heapUsed),
    heapTotalMb: mb(u.heapTotal),
    externalMb: mb(u.external),
    arrayBuffersMb: mb(u.arrayBuffers ?? 0),
    statsKeys: s,
  };
}

/** Die Logzeile. Ein Format, das `grep "\[heap\]"` und ein awk lesen können — die Auswertung
 *  passiert hinterher auf dem Server, nicht hier. */
export function formatHeapSample(s: HeapSample): string {
  return (
    `[heap] up=${s.upSec}s rss=${s.rssMb}MB heapUsed=${s.heapUsedMb}MB ` +
    `heapTotal=${s.heapTotalMb}MB external=${s.externalMb}MB arrayBuffers=${s.arrayBuffersMb}MB ` +
    `statsKeys=api:${s.statsKeys.api},views:${s.statsKeys.views},` +
    `pages:${s.statsKeys.pages},dims:${s.statsKeys.dims}`
  );
}

let timer: ReturnType<typeof setInterval> | null = null;

/**
 * Startet die Messung. Mehrfach aufrufbar — der zweite Aufruf tut nichts, sonst hätte eine
 * doppelt eingehängte Instrumentierung zwei Zeilen je Minute und die Steigung wäre nicht mehr
 * ablesbar.
 *
 * `unref()`, damit die Messung den Prozess nicht am Leben hält: sie bezeugt einen laufenden
 * Server, sie ist nicht sein Grund zu laufen.
 */
export function startHeapWatch(
  log: (line: string) => void = (line) => console.log(line),
  everyMs: number = HEAP_SAMPLE_MS,
): void {
  if (timer) return;
  const tick = (): void => {
    try {
      log(formatHeapSample(heapSample()));
    } catch {
      // Eine fehlgeschlagene Messung ist kein Grund, die Reihe abzubrechen: die naechste Minute
      // kann wieder gelingen, und eine Luecke in der Reihe ist besser als ihr Ende.
    }
  };
  tick(); // die Zeile beim Start ist der Nullpunkt jeder Steigung
  timer = setInterval(tick, everyMs);
  timer.unref?.();
}

/** NUR FUER TESTS: die Reihe anhalten, damit Faelle sich nicht gegenseitig sehen. */
export function __stopHeapWatch(): void {
  if (timer) clearInterval(timer);
  timer = null;
}
