import { mkdirSync, renameSync, writeFileSync } from "node:fs";
import { get as httpGet } from "node:http";
import { dirname } from "node:path";

import { logApp, logError } from "@/lib/server-logger";

/**
 * Herzschlag fuer die Container-Sonde (web/scripts/health-probe.sh).
 *
 * WARUM ES DIESE DATEI GIBT: die Sonde darf je Pruefung keinen Prozess mehr starten. Gemessen am
 * 05.10.2026 schwankten die Kosten eines node-Starts im Container zwischen 0,08 s (12:18 UTC) und
 * 37,5 s (11:04 UTC, Host mit 3,8 GB im Swap) — die Sonde misst damit die Speicherlage des Hosts
 * und nicht die Gesundheit der Anwendung, und ein hoeheres Zeitlimit verschiebt nur die Schwelle,
 * ab der sie luegt. Die Sonde liest jetzt das ALTER einer Datei (eine busybox, kein node); diese
 * Schleife haelt sie frisch.
 *
 * WARUM SIE EINE ANFRAGE STELLT UND NICHT NUR EINEN ZEITSTEMPEL SCHREIBT: ein Herzschlag, den ein
 * `setInterval` allein schreibt, bezeugt, dass der Timer laeuft — nicht, dass HTTP bedient wird.
 * Deshalb holt jeder Schlag erst `/api/healthz` ueber 127.0.0.1 und schreibt den Zeitstempel NUR
 * nach einer 2xx-Antwort. Was damit abgedeckt ist:
 *   - blockierter Event-Loop: weder Timer noch Anfrage kommen durch, also kein Schlag
 *   - Listener weg: die Anfrage scheitert, also kein Schlag
 *   - Route antwortet 5xx: kein Schlag (res.ok ist das Kriterium, nicht "eine Antwort kam")
 * Was NICHT abgedeckt ist, und das absichtlich: alles, was `/api/healthz` nicht beruehrt. Die Route
 * ist bewusst abhaengigkeitsfrei (kein Postgres, kein Wetter-Upstream), weil beide Tiers dasselbe
 * Image fahren und eine datenbankberuehrende Sonde im DB-losen `frontend` luegen wuerde.
 *
 * Das Gegenstueck zum Alterslimit steht in der Sonde: HEALTH_BEAT_MAX_AGE_S (Vorgabe 35 s) = drei
 * verpasste Schlaege. Wer hier den Abstand aendert, muss dort das Limit mitziehen.
 *
 * WARUM `node:http` UND NICHT `fetch`: zwei Gruende, und der erste ist der wichtigere. Next ersetzt
 * das globale `fetch` durch eine Fassung mit eigener Zwischenspeicherung. Ein Herzschlag, dessen
 * Anfrage aus einem Cache beantwortet wird, bezeugt gar nichts mehr — das ist die eine Sorte
 * Fehler, die eine Sonde nicht haben darf, naemlich die, bei der sie nicht mehr scheitern KANN.
 * Mit `cache: "no-store"` waere das abgewendet, aber genau das verbietet
 * lib/api/render-path-caching.test.ts fuer diesen Bereich: ein solcher Aufruf auf einem
 * Render-Pfad zieht die ganze Route ins dynamische Rendern. Der Waechter hat diese Datei beim
 * ersten Durchlauf gefangen. `node:http` loest beides auf einmal: keine Next-Semantik, kein
 * Eintrag auf einer Ausnahmeliste. Zweitens gibt es damit ein echtes Socket-Zeitlimit.
 */

/** In /tmp, nicht in /logs: ./logs ist ein Bind-Mount, den BEIDE Replicas teilen. */
const DEFAULT_BEAT_FILE = "/tmp/skycast-health/beat";
const DEFAULT_INTERVAL_MS = 10_000;
/** Kuerzer als das Alterslimit, damit ein haengender Selbstaufruf den naechsten nicht verdraengt. */
const DEFAULT_TIMEOUT_MS = 8_000;

let started = false;

function positiveNumber(raw: string | undefined, fallback: number): number {
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

/**
 * Eine Anfrage an die eigene Adresse. Liefert true NUR bei 2xx und vollstaendig gelesener Antwort;
 * jeder andere Ausgang — Zeitlimit, kein Listener, 5xx, abgerissene Verbindung — ist false und
 * damit "kein Schlag". Wirft nie.
 */
function probeOnce(url: string, timeoutMs: number): Promise<boolean> {
  return new Promise((resolve) => {
    let settled = false;
    const done = (ok: boolean): void => {
      if (settled) return;
      settled = true;
      resolve(ok);
    };
    try {
      const req = httpGet(url, (res) => {
        const status = res.statusCode ?? 0;
        const ok = status >= 200 && status < 300;
        // Antwort abtragen, sonst bleibt die Verbindung offen und die Sockets sammeln sich an.
        res.resume();
        res.on("end", () => done(ok));
        res.on("error", () => done(false));
      });
      // Socket-Untaetigkeit, nicht Gesamtdauer: deckt auch den Fall, dass die Kopfzeilen kommen
      // und der Rumpf dann haengt.
      req.setTimeout(timeoutMs, () => {
        req.destroy();
        done(false);
      });
      req.on("error", () => done(false));
    } catch {
      done(false);
    }
  });
}

/**
 * Startet die Herzschlag-Schleife. Mehrfachaufrufe sind wirkungslos; der Timer ist `unref`'d, damit
 * er einen beendenden Prozess nie am Leben haelt.
 */
export function startHealthBeat(): void {
  if (started) return;
  started = true;

  const file = process.env.HEALTH_BEAT_FILE || DEFAULT_BEAT_FILE;
  const tempFile = `${file}.tmp`;
  const intervalMs = positiveNumber(process.env.HEALTH_BEAT_INTERVAL_MS, DEFAULT_INTERVAL_MS);
  const timeoutMs = positiveNumber(process.env.HEALTH_BEAT_TIMEOUT_MS, DEFAULT_TIMEOUT_MS);
  const url =
    process.env.HEALTH_PROBE_URL || `http://127.0.0.1:${process.env.PORT || "3000"}/api/healthz`;
  const role = process.env.APP_ROLE ?? "web";

  try {
    mkdirSync(dirname(file), { recursive: true });
  } catch (e) {
    // Ohne Ablage gibt es keinen Schlag — die Sonde faellt dann dauerhaft auf ihre HTTP-Anfrage
    // zurueck und bleibt richtig, nur teurer. Das gehoert ins Log, nicht in einen Abbruch.
    logError("health beat: Ablage nicht anlegbar", e, { file, role });
    return;
  }

  let writeFailureLogged = false;
  let inFlight = false;

  const beat = async (): Promise<void> => {
    // Ein ueberfaelliger Selbstaufruf darf keinen zweiten starten: sonst stapeln sich unter Last
    // genau die Anfragen, die den Event-Loop ohnehin nicht loslaesst.
    if (inFlight) return;
    inFlight = true;
    try {
      // Zeitueberschreitung, kein Listener, abgebrochene Verbindung, 5xx: genau der Befund, den
      // die Sonde sucht. Kein Log — unter Last waere das eine Zeile alle 10 s pro Replica.
      const served = await probeOnce(url, timeoutMs);
      if (!served) return;

      try {
        writeFileSync(tempFile, `${Math.floor(Date.now() / 1000)}\n`);
        // Atomar umbenennen: die Sonde liest nie eine halbe Zahl.
        renameSync(tempFile, file);
        writeFailureLogged = false;
      } catch (e) {
        if (!writeFailureLogged) {
          writeFailureLogged = true;
          logError("health beat: Schreiben fehlgeschlagen", e, { file, role });
        }
      }
    } finally {
      inFlight = false;
    }
  };

  const timer = setInterval(() => {
    void beat();
  }, intervalMs);
  timer.unref();

  // Kein Schlag beim Start: register() laeuft, bevor der Server lauscht, der erste Versuch wuerde
  // also scheitern. `start_period` im Healthcheck deckt die ersten 60 s ab.
  logApp("health beat armed", { file, intervalMs, timeoutMs, url, role });
}
