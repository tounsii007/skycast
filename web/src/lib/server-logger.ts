import "server-only";

// Dependency-free server-side file logger for the Next tiers, split by CONTEXT:
//
//   ${LOG_DIR}/app-YYYY-MM-DD.log          — notable application events
//   ${LOG_DIR}/error-YYYY-MM-DD.log        — thrown errors (message + stack)
//   ${LOG_DIR}/http-errors-YYYY-MM-DD.log  — one line per NON-2xx response:
//                                            method, LINK, STATUS and the causing exception
//
// DAILY FILE WITH THE DATE IN THE NAME: the file name is recomputed from the current UTC date on
// EVERY write, so a fresh file simply starts at midnight — no rotation job, no restart, and a
// long-running process never holds a stale handle.
//
// LOG_DIR defaults to /logs/web (the ./logs bind mount from docker-compose). Everything here is
// FAIL-OPEN and fire-and-forget: if the directory is missing or read-only (local dev, the warmer
// sidecar, a serverless target) file logging quietly disables itself and we keep the console line,
// which Docker captures anyway. Logging must never break a request.

const LOG_DIR = (process.env.LOG_DIR ?? "/logs/web").replace(/\/+$/, "");
// Container id when present (Docker sets HOSTNAME) — distinguishes scaled replicas appending to
// the same daily file. Read from env, NOT node:os, so this module stays importable from the Edge
// instrumentation bundle (onRequestError), where node built-ins are absent.
const HOST = process.env.HOSTNAME ?? "";
// File logging is a Node-tier concern. instrumentation.ts (which imports this) is ALSO compiled
// for the Edge runtime, where node:fs does not exist — there we degrade to the console line only
// (Docker captures stdout anyway) and never touch node:fs, keeping the edge bundle clean.
const IS_NODE = process.env.NEXT_RUNTIME !== "edge";

type Kind = "app" | "error" | "http-errors" | "render";

/**
 * Wie viele Renderings ins render-Log geschrieben werden: 1 = jedes, 10 = jedes zehnte, 0 = aus.
 *
 * DAS IST DER WICHTIGSTE SCHALTER AN DIESER DATEI, weil das render-Log das einzige ist, das im
 * NORMALBETRIEB schreibt — app/error/http-errors schreiben nur im Ausnahmefall. Rechenbeispiel vom
 * 02.09.2026: die Notbremse laesst ~9 Anfragen/s durch, das sind bei Rate 1 rund 780.000 Zeilen und
 * ~100 MB am Tag. Auf einer Platte, die an dem Tag bei 88 % stand, ist das eine bewusste Entscheidung
 * und keine Nebenwirkung. Bei Rate 20 bleibt die Verteilung (welche Sprache, welche Ansicht) genauso
 * ablesbar, weil es eine ANTEILS-Frage ist, und es kostet 5 MB.
 */
const RENDER_SAMPLE = Math.max(0, Number(process.env.RENDER_LOG_SAMPLE ?? "1") || 0);
let renderSeen = 0;

let fileLoggingEnabled = IS_NODE;
let dirReady: Promise<void> | null = null;

/** UTC calendar date — the rotation key AND the file-name suffix. */
function today(): string {
  return new Date().toISOString().slice(0, 10);
}

/** Append one line; disables itself permanently on the first failure (no log spam, no throw). */
function write(kind: Kind, line: string): void {
  if (!fileLoggingEnabled) return;
  void (async () => {
    try {
      // Lazy — node:fs is imported only when a write actually happens on the Node tier, so the
      // module carries no static Node dependency into the Edge instrumentation bundle.
      const { appendFile, mkdir } = await import("node:fs/promises");
      dirReady ??= mkdir(LOG_DIR, { recursive: true }).then(() => undefined);
      await dirReady;
      await appendFile(`${LOG_DIR}/${kind}-${today()}.log`, line + "\n", "utf8");
    } catch {
      fileLoggingEnabled = false; // unwritable target → console-only from here on
    }
  })();
}

/** `key=value` pairs, quoted when they contain spaces, skipping empty values. */
function fields(meta?: Record<string, unknown>): string {
  if (!meta) return "";
  const out: string[] = [];
  for (const [k, v] of Object.entries(meta)) {
    if (v === undefined || v === null || v === "") continue;
    const s = String(v);
    out.push(`${k}=${/\s/.test(s) ? JSON.stringify(s) : s}`);
  }
  return out.length ? " " + out.join(" ") : "";
}

function stamp(level: string): string {
  return `${new Date().toISOString()} ${level} [${HOST}]`;
}

/** Flatten an unknown thrown value into "Name: message" + stack. */
function describe(err: unknown): { summary: string; stack: string } {
  if (err instanceof Error) {
    return { summary: `${err.name}: ${err.message}`, stack: err.stack ?? "" };
  }
  return { summary: String(err), stack: "" };
}

/** Notable application event → app-DATE.log (+ console). */
export function logApp(message: string, meta?: Record<string, unknown>): void {
  const line = `${stamp("INFO ")} ${message}${fields(meta)}`;
  console.log(line);
  write("app", line);
}

/** Thrown error → error-DATE.log with the stack (+ console). */
export function logError(message: string, err?: unknown, meta?: Record<string, unknown>): void {
  const { summary, stack } = describe(err);
  const head = `${stamp("ERROR")} ${message}${fields(meta)}${err === undefined ? "" : ` exception=${summary}`}`;
  console.error(head);
  write("error", stack ? `${head}\n${stack}` : head);
}

/**
 * Ein Rendering → render-DATE.log: WELCHE SPRACHE fuer WELCHEN LINK und WELCHE ANSICHT.
 *
 * Die Frage kam am 02.09.2026 aus einer Loganalyse, die sie nicht beantworten konnte. nginx sieht
 * den Link und den Status, aber nicht, welche Sprache die Anwendung daraus abgeleitet hat; das
 * http-errors-Log sieht die Route, aber nur wenn etwas schiefging. Zwischen "/de/uv-index/berlin
 * wurde abgerufen" und "diese Anfrage wurde in de gerendert, Ansicht uv-index, aus dem
 * lokalisierten Baum" lag bisher keine Zeile.
 *
 * DREI STELLEN schreiben hier hinein, und zwar mit Absicht drei statt einer — jede kennt etwas,
 * das die anderen nicht wissen, und die Abweichung ZWISCHEN ihnen ist die eigentliche Information:
 *
 *   at=proxy    die Sprachentscheidung des Routers: was in der URL stand, was daraus wurde,
 *               und warum (Pfadpraefix, Cookie, Accept-Language, Standard).
 *   at=layout   die Sprache, die tatsaechlich als <html lang> ausgeliefert wurde. Weicht sie von
 *               at=proxy ab, hat der Baum etwas anderes entschieden als der Router.
 *   at=view     die Ansicht, die gerendert hat, mit der Sprache, in der ihre Texte aufgeloest
 *               wurden. Weicht diese von at=layout ab, sieht der Besucher eine Seite, deren
 *               <html lang> nicht zu ihrem Inhalt passt — genau die Fehlerklasse, die 2026-08
 *               unter "SSR-Englisch-Leck" mehrfach auftrat.
 *
 * Auswertung: `grep at=view render-*.log | grep -oE 'lang=\S+ view=\S+' | sort | uniq -c`.
 */
export function logRender(entry: {
  at: "proxy" | "layout" | "view";
  link: string;
  lang: string;
  view?: string;
  meta?: Record<string, unknown>;
}): void {
  if (RENDER_SAMPLE === 0) return;
  // Zaehlen statt wuerfeln: eine feste Stichprobe ist reproduzierbar, und bei Rate 1 ist der
  // Modulo immer 0, also kostet der haeufigste Fall keine Zufallszahl.
  if (RENDER_SAMPLE > 1 && renderSeen++ % RENDER_SAMPLE !== 0) return;
  const { at, link, lang, view, meta } = entry;
  write(
    "render",
    `${stamp("RND  ")} at=${at} lang=${lang} link=${link}${view ? ` view=${view}` : ""}${fields(meta)}`,
  );
}

/**
 * One NON-2xx response → http-errors-DATE.log: the LINK, the STATUS and, when the response was
 * produced by a thrown error, the exception + stack that caused it. Mirrors what nginx records
 * at the edge, but adds the exception the proxy cannot see.
 */
export function logHttpError(entry: {
  method: string;
  link: string;
  status: number;
  ms?: number;
  err?: unknown;
  meta?: Record<string, unknown>;
}): void {
  const { method, link, status, ms, err, meta } = entry;
  const base = `${stamp("WARN ")} ${method} ${link} -> ${status}${ms === undefined ? "" : ` (${Math.round(ms)} ms)`}${fields(meta)}`;
  if (err === undefined) {
    console.warn(base);
    write("http-errors", base);
    return;
  }
  const { summary, stack } = describe(err);
  const head = `${base} exception=${summary}`;
  console.warn(head);
  write("http-errors", stack ? `${head}\n${stack}` : head);
}
