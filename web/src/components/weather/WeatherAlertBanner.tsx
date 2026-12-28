/**
 * DIE WETTERWARNUNG (§28) — prominent, aber nie lauter als die Lage.
 *
 * Sie steht direkt unter dem Hero, wenn es etwas zu melden gibt, und sonst gar nicht. §28
 * sagt das in einem Satz, der leicht zu ueberlesen ist: "Keine rote Alert Card ohne reale
 * Warnung." Und §18 sagt dasselbe noch einmal fuer den haeufigsten Fall: "Gewitter als
 * Wetterzustand allein bedeutet nicht automatisch amtliche Warnung."
 *
 * DAS WAR IM BESTAND NICHT SO, und es ist der eigentliche Befund dieses Bauteils.
 * `lib/alerts.ts` leitet aus der reinen VORHERSAGE Meldungen ab — Gewitter, Starkregen,
 * Boeen, Hitze, Kaelte, UV — und vergibt dem abgeleiteten Gewitter `severity: "warning"`.
 * Die Karte faerbte das rot, mit demselben Rot, das eine Meteoalarm- oder NWS-Warnung
 * bekommt. Sie unterschied die beiden bereits an EINER Stelle (das Quellen-Abzeichen steht
 * nur bei amtlichen), aber nicht an der, die von weitem wirkt: der Farbe.
 *
 * Rot heisst "eine Behoerde hat gewarnt". Ein Gewitter im Wettercode heisst "es gewittert".
 * Das zweite ist eine Auskunft, das erste eine Aufforderung, und wer beides gleich faerbt,
 * entwertet das erste. `tierOf` deckelt eine ABGELEITETE Meldung deshalb bei Orange, egal
 * welche Stufe die Ableitung ihr gegeben hat. Amtliche behalten ihre volle Stufe.
 *
 * NICHT NUR FARBE. §39: "wichtige Informationen nicht ausschliesslich ueber Farbe
 * darstellen" — jede Stufe traegt zusaetzlich ihr Wort ("Hinweis" / "Warnung" /
 * "Amtliche Warnung"), das der Aufrufer lokalisiert hereinreicht.
 */
import type { ReactNode } from "react";

/** Die drei sichtbaren Stufen aus §28. */
export type AlertTier = "info" | "elevated" | "severe";

export interface AlertBannerItem {
  key: string;
  /** "Gewitterwarnung" — fertig lokalisiert. */
  title: string;
  /** Ein Satz dazu. */
  detail?: string;
  /** Die Stufe, wie die Quelle sie meldet. */
  severity: "advisory" | "watch" | "warning";
  /**
   * Aus der Vorhersage BERECHNET statt von einer Behoerde gemeldet.
   *
   * Der Deckel auf Orange haengt allein an diesem Feld — siehe den Docblock. Ein Aufrufer,
   * der es vergisst, faerbt eine selbst gerechnete Meldung rot; deshalb ist es Pflicht und
   * hat keinen Vorgabewert.
   */
  derived: boolean;
  /** "Meteoalarm", "NWS" — nur bei amtlichen Meldungen. */
  source?: string;
  icon?: ReactNode;
}

/** Die Farben je Stufe (§28: gelb → Hinweis, orange → erhoeht, rot → hoch). */
const TIER_COLOR: Record<AlertTier, string> = {
  info: "var(--color-mod)",
  elevated: "var(--color-warn)",
  severe: "var(--color-bad)",
};

/**
 * Die sichtbare Stufe einer Meldung.
 *
 * Exportiert, weil sie die Regel IST und nicht nur eine Hilfsfunktion — ein Test haelt sie
 * fest, und wer sie aendert, aendert das Versprechen aus §28.
 */
export function tierOf(item: Pick<AlertBannerItem, "severity" | "derived">): AlertTier {
  if (item.derived) {
    // Der Deckel. Eine abgeleitete Meldung kann hoechstens "erhoeht" sein, nie "hoch" —
    // auch dann nicht, wenn die Ableitung ihr `warning` gegeben hat.
    return item.severity === "advisory" ? "info" : "elevated";
  }
  return item.severity === "warning" ? "severe" : item.severity === "watch" ? "elevated" : "info";
}

interface Props {
  /** "Wetterwarnung" — die Ueberschrift des Kastens. */
  label: string;
  items: AlertBannerItem[];
  /** Je Stufe ein Wort ("Hinweis" / "Warnung" / "Amtliche Warnung"), lokalisiert. */
  tierLabels: Record<AlertTier, string>;
  /** "Details anzeigen" — Ziel und Beschriftung. */
  moreHref?: string;
  moreLabel?: string;
}

export function WeatherAlertBanner({ label, items, tierLabels, moreHref, moreLabel }: Props) {
  if (items.length === 0) return null;

  // Die hoechste Stufe faerbt den Rahmen — aber jede Meldung traegt ihre eigene.
  const hoechste = items.reduce<AlertTier>((acc, it) => {
    const t = tierOf(it);
    return t === "severe" || acc === "severe" ? "severe" : t === "elevated" || acc === "elevated" ? "elevated" : "info";
  }, "info");
  const rahmen = TIER_COLOR[hoechste];

  return (
    <section
      // `role="region"` mit Namen: eine Warnung muss anspringbar sein. Die Ansage selbst
      // laeuft ueber den separaten Live-Bereich weiter unten — eine ganze Region als
      // `aria-live` vorzulesen heisst, bei jedem Neuzeichnen den ganzen Kasten zu hoeren.
      role="region"
      aria-label={label}
      className="rounded-3xl glass p-5"
      style={{ borderColor: `${rahmen}55` }}
    >
      <div className="flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-sm font-semibold" style={{ color: rahmen }}>
          <WarnTriangle />
          {label}
        </h2>
        {moreHref && moreLabel && (
          <a href={moreHref} className="shrink-0 text-xs font-medium text-brand transition hover:underline">
            {moreLabel}
          </a>
        )}
      </div>

      <div className="mt-3 flex flex-col gap-2">
        {items.map((it) => {
          const tier = tierOf(it);
          const farbe = TIER_COLOR[tier];
          return (
            <div key={it.key} className="rounded-2xl p-3" style={{ background: `color-mix(in oklab, ${farbe} 10%, transparent)` }}>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                {it.icon && <span className="shrink-0 text-base">{it.icon}</span>}
                {/* `on-glass`: die Stufenfarbe ist gesaettigt und steht als kleine fette
                    Schrift auf durchscheinendem Glas — blank faellt Rot und Orange ueber
                    einem hellen Grund unter AA (siehe contrast.test.ts). Der beinahe
                    schwarze Schein je Zeichen hebt jede Stufe ueber 4,5 : 1. */}
                <span className="on-glass min-w-0 text-sm font-semibold [overflow-wrap:anywhere]" style={{ color: farbe }}>
                  {it.title}
                </span>
                {/* Das WORT zur Farbe (§39). Es steht immer, nicht nur bei Rot: sonst waere
                    die Abwesenheit des Wortes selbst wieder eine Farbaussage. */}
                <span
                  className="eyebrow on-glass min-w-0 max-w-full rounded-full [overflow-wrap:anywhere] px-2 py-0.5 text-[10px] font-semibold"
                  style={{ background: `color-mix(in oklab, ${farbe} 14%, transparent)`, color: farbe }}
                >
                  {tierLabels[tier]}
                </span>
                {/* Das Quellen-Abzeichen sagt "eine Behoerde hat gewarnt" — eine selbst
                    gerechnete Meldung darf das nicht behaupten. */}
                {it.source && !it.derived && (
                  <span className="eyebrow ms-auto min-w-0 max-w-full rounded [overflow-wrap:anywhere] bg-veil-strong px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-ink-soft">
                    {it.source}
                  </span>
                )}
              </div>
              {it.detail && <p data-warning-detail dir="auto" className="mt-1 text-sm leading-relaxed text-ink-soft hyphens-auto [overflow-wrap:anywhere]">{it.detail}</p>}
            </div>
          );
        })}
      </div>
    </section>
  );
}

function WarnTriangle() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden className="size-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8 2.2 1.6 13.2h12.8L8 2.2Z" />
      <path d="M8 6.4v3.1M8 11.4h.01" />
    </svg>
  );
}
