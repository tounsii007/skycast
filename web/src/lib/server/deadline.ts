import "server-only";

/**
 * ── Ein AbortSignal ist KEINE Wanduhr ─────────────────────────────────────────────────────────
 *
 * Jede Frist in diesem Projekt war bis 08.10.2026 ein `AbortSignal.timeout(ms)`, das in ein
 * `fetch` mit `next: { revalidate }` gereicht wurde — und ein solches `fetch` ist nicht das
 * echte `fetch`. Next ersetzt es (`next/dist/server/lib/patch-fetch.js`), und der Ersatz
 * arbeitet BEVOR er die Anfrage mit unserem Signal stellt:
 *
 *   Zeile 721   handleUnlock = await incrementalCache.lock(cacheKey);
 *   Zeile 722   const entry   = await incrementalCache.get(cacheKey, { … });   ← unser cacheHandler
 *   Zeile 652   originFetch(input, clonedInit)        ← erst HIER zaehlt das Signal, und diese
 *               Stelle wird nur aus doOriginalFetch (915/943) heraus erreicht
 *
 * Beide Wartestellen oben kennen das Signal nicht. `SSR_UPSTREAM_TIMEOUT_MS = 4500` und
 * `places.TIMEOUT_MS = 6000` waren damit Obergrenzen fuer die NETZZEIT, nicht fuer den Aufruf.
 *
 * WARUM DAS AUCH DEN GEMESSENEN FALL BETRIFFT: der zweite Defekt derselben zwei Routen ist
 * `rt = EXAKT 75.000 s` auf /weather-compare und /best-time-to-visit — nginx'
 * `proxy_read_timeout`, also ein Render, der nie fertig wurde. Gemessen wurde dafuer ein FEHLENDES
 * GESAMTBUDGET je Seite: `getClimateBriefDirect` hat keines, waehrend sein proxied Zwilling
 * `climateBriefSignal` benutzt, und /weather-compare zahlt das fuer ZWEI Staedte
 * ([[klimaschwere-ansichten-ohne-gesamtbudget]]). Die Lehre fuer diese Datei ist, dass ein solches
 * Budget ALS SIGNAL nicht genuegt haette: ein `AbortSignal` haette den Cache-Vorlauf oben nicht
 * erreicht. Ein Budget muss als Timer gegen die Arbeit laufen, oder es bindet nicht.
 *
 * Deshalb hier eine Frist, die unabhaengig davon abschliesst, worauf gewartet wird: ein Timer
 * gegen die Arbeit. `withDeadline` wirft, `withDeadlineOr` liefert den Ersatzwert — und beide
 * loesen sich auch dann auf, wenn die Arbeit NIE fertig wird.
 *
 * Was sie NICHT koennen: die Arbeit abbrechen. Ein aufgegebenes `fetch` haelt seinen Socket, bis
 * sein eigenes Signal greift. Der Aufrufer muss also zusaetzlich alles freigeben, was er haelt
 * (siehe `release()` in lib/server/upstream.ts) — die Frist beendet das WARTEN, nicht die Arbeit.
 */

/** Die Frist ist abgelaufen. Aufrufer behandeln das wie jeden anderen Abruffehler. */
export class DeadlineExceededError extends Error {
  constructor(readonly label: string, readonly ms: number) {
    super(`deadline exceeded after ${ms} ms: ${label}`);
    this.name = "DeadlineExceededError";
  }
}

/**
 * `work`, aber spaetestens nach `ms` Millisekunden: dann wird mit `DeadlineExceededError`
 * abgelehnt, unabhaengig davon, wo `work` haengt.
 *
 * Nimmt auch einen fertigen Wert — `fetch` liefert zwar immer eine Zusage, aber ein abgeloester
 * Doppelgaenger im Test muss das nicht, und ein `work.then` darauf waere ein TypeError mitten im
 * Renderpfad statt einer Frist.
 */
export function withDeadline<T>(work: PromiseLike<T> | T, ms: number, label: string): Promise<T> {
  const p = Promise.resolve(work);
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      // Die aufgegebene Arbeit als behandelt markieren: ohne das meldet Node eine unhandled
      // rejection fuer das, was wir gerade stehen gelassen haben — und nimmt den Render mit.
      void p.catch(() => {});
      reject(new DeadlineExceededError(label, ms));
    }, ms);
    // unref: ein noch laufender Timer darf einen Prozess (oder einen Testlauf) nicht offen halten,
    // wenn sonst nichts mehr zu tun ist.
    timer.unref?.();
    p.then(
      (v) => { clearTimeout(timer); resolve(v); },
      (e) => { clearTimeout(timer); reject(e); },
    );
  });
}

/**
 * `work`, aber spaetestens nach `ms` Millisekunden `fallback` — auch wenn `work` ablehnt.
 *
 * Fuer die Renderpfade: eine abgelaufene Frist muss dieselbe Gestalt haben wie ein fehlgeschlagener
 * Abruf, damit die bereits vorhandene Degradierung (und mit ihr die Robots-Regel aus
 * lib/seo/data-probe) unveraendert greift — nicht die Gestalt von "es gibt hier keine Daten".
 */
export function withDeadlineOr<T, F>(work: PromiseLike<T> | T, ms: number, fallback: F, label = "render"): Promise<T | F> {
  return withDeadline(work, ms, label).catch(() => fallback);
}

/**
 * Gesamtbudget fuer das Datenbuendel EINER Ansicht, als zweite Schicht ueber den Fristen der
 * einzelnen Abrufe (`places.TIMEOUT_MS` 6 s, `SSR_UPSTREAM_*` 4,5-8 s). Die brauchen es, weil sich
 * viele einzeln gedeckelte, aber langsame Schritte sonst zu einer Zahl addieren, die keiner von
 * ihnen erlaubt haette.
 *
 * 12 s, und die Grenzen dieser Wahl sind gemessen: der kalte p99 der 200er lag am 08.10. bei
 * 7,6 s und die groesste Einzelfrist (SSR_UPSTREAM_SOLE_SOURCE_TIMEOUT_MS) bei 8 s — darueber
 * muss das Budget liegen, sonst schneidet es gesunde kalte Renders zu degradierten Seiten, und
 * eine degradierte Seite friert die ISR fuer ihr Fenster ein. Unter der Abnahmegrenze von 20 s
 * muss es liegen, und weit unter `proxy_read_timeout 75s`.
 *
 * Eine abgelaufene Frist wird absichtlich wie ein FEHLGESCHLAGENER Abruf behandelt und nicht wie
 * "hier gibt es keine Daten" — die Begruendung dafuer steht vollstaendig in lib/seo/data-probe.
 *
 * DIE ABWAEGUNG, DIE DIESE ZAHL TRIFFT, und sie ist gemessen, nicht geschaetzt. Direkt nach einem
 * Rollout gibt es ein Kaltstart-Fenster von etwa zwei Minuten, in dem ~18 Anfragen ueber ALLE
 * Ansichten 45-52 s brauchen und dann mit 200 durchkommen — der Rueckstand, den zwei frische
 * Replicas aufsaugen ([[klimaschwere-ansichten-ohne-gesamtbudget]], Cluster A). Unter diesem Budget
 * werden daraus degradierte Seiten, und auf /best-time-to-visit haelt die ISR eine davon ihr
 * ganzes Fenster (86.400 s). Das ist der Preis; er ist klein (zweistellige Anzahl Anfragen je
 * Rollout, und die naechste erfolgreiche Revalidierung repariert sie), und die Gegenseite ist
 * teurer: 45-75 s ohne Antwort kostet Besucher UND Crawl-Budget, und der Betreiber hat 20 s als
 * Abnahmegrenze gesetzt. Wer die Abwaegung anders treffen will, dreht `SSR_VIEW_DATA_BUDGET_MS`
 * hoch — das Kaltstart-Fenster selbst gehoert aber dem Warmer, nicht dieser Zahl.
 */
export const VIEW_DATA_BUDGET_MS = (() => {
  const n = Number(process.env.SSR_VIEW_DATA_BUDGET_MS);
  return Number.isFinite(n) && n > 0 ? Math.max(1000, Math.min(60_000, Math.round(n))) : 12_000;
})();
