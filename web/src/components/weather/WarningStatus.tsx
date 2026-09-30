import { statusCopy, statusSentence } from "@/lib/status-copy";
import { dtf } from "@/lib/intl-cache";
import { BCP47, type PageLang } from "@/lib/seo/i18n-seo";
import type { WarningResult } from "@/lib/warnings";

// Der Zustand des Warnungs-Abrufs, sichtbar gemacht. Die leere Warnliste und der
// fehlgeschlagene Abruf sahen vorher gleich aus — wer daraus „keine Warnung" las, las eine
// Entwarnung, die niemand gegeben hat.
//
// BEWUSST OHNE "use client": das Bauteil rendert in CountryWarningsView auf dem SERVER und in
// AlertsCard/WeatherAlerts im Browser. Es darf deshalb NUR dann einen Klickbehandler tragen,
// wenn der Aufrufer selbst ein Client-Bauteil ist — `onRetry` aus einem Server-Bauteil zu
// reichen wirft beim Rendern, und die Seite antwortet dabei trotzdem mit HTTP 200. Die
// Server-Aufrufer lassen `onRetry` weg, dann entsteht gar kein Behandler.
//
// Die Uhrzeit laeuft ueber `dtf` und nicht ueber `toLocaleString(lang)`: `dtf` haengt fuer ar
// und fa `-u-nu-latn` an (stableCalendarTag), sonst stuenden auf derselben Seite zwei
// Ziffernschriften — dieselbe Regel, die `indic-digits.guard` ueber dem Korpus zieht. Und es
// baut den Formatierer einmal je (Sprache, Format) statt bei jedem Neuzeichnen.
export function WarningStatus({
  status,
  checkedAt,
  lang,
  onRetry,
}: Pick<WarningResult, "status" | "checkedAt"> & { lang: string; onRetry?: () => void }) {
  const copy = statusCopy(lang);

  if (status === "ok") {
    if (!checkedAt) return null;
    const d = new Date(checkedAt);
    if (Number.isNaN(d.getTime())) return null;
    const tag = BCP47[lang.split("-")[0] as PageLang] ?? lang;
    return (
      <p className="mt-2 text-xs text-ink-dim">
        {copy.checked}: <time dateTime={checkedAt}>{dtf(tag, { dateStyle: "medium", timeStyle: "short" }).format(d)}</time>
      </p>
    );
  }

  // Drei Saetze, nicht zwei — die Zuordnung steht in statusSentence, damit die
  // Laenderseite denselben Wortlaut benutzt. `unsupported` heisst, dass es fuer den Ort gar
  // keinen amtlichen Dienst gibt, und dann waere ein Knopf „erneut versuchen" eine Luege:
  // die zweite Anfrage scheitert an derselben Stelle wie die erste. Er erscheint deshalb
  // NUR bei `unavailable`.
  const satz = statusSentence(status, lang);

  return (
    <div role="status" className="rounded-2xl border border-border p-3 text-sm text-ink-soft">
      <p>{satz}</p>
      {status === "unavailable" && onRetry && (
        <button type="button" onClick={onRetry} className="mt-2 min-h-11 underline underline-offset-4">
          {copy.retry}
        </button>
      )}
    </div>
  );
}
