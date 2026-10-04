// SSR, keine Messung, kein Client — der Saisonkalender des /pollen-Hubs.
//
// Das ist der Absatz, der den Hub ueberhaupt rechtfertigt: er sagt etwas, das auf keiner der
// Ortsseiten steht und das auch kein Messwert liefern kann — WANN welches Allergen fliegt.
// Genau die sechs Allergene, die diese Seiten messen; kein siebtes, fuer das es keine
// uebersetzte Namenszeile gaebe.
//
// Ohne eine einzige neue Zeichenkette je Sprache: die Namen kommen aus ps("pollen.type.*"),
// die Monatsnamen aus Intl, die zwei Absaetze aus pollen-hub-copy. Der Balken ist reines
// Layout (zwoelf Spalten, die Spanne eingefaerbt) und traegt dieselbe Farbe, die eine aktive
// Art auf der Ortsseite traegt.
import { ps } from "@/lib/seo/i18n-seo-pages";
import { dtf } from "@/lib/intl-cache";
import { pollenHubCopy, POLLEN_SEASON } from "@/lib/seo/pollen-hub-copy";
import { RANK_COLOR } from "@/lib/seo/pollen-rank";
import { BCP47, isRtlLang, type PageLang } from "@/lib/seo/i18n-seo";
import { wideRange } from "@/lib/i18n-punctuation";

export function PollenSeasonCalendar({ lang }: { lang: PageLang }) {
  const bcp = BCP47[lang];
  const short = dtf(bcp, { month: "short" });
  const monthName = (m: number) => short.format(new Date(Date.UTC(2026, m - 1, 15)));
  const rtl = isRtlLang(lang);
  const color = RANK_COLOR[2];

  return (
    <section className="rounded-3xl glass p-5" aria-labelledby="pollen-season-calendar-title">
      <h2 id="pollen-season-calendar-title" className="text-sm font-semibold text-ink">{pollenHubCopy(lang, "seasonTitle")}</h2>
      {/* Keine Breitenbremse: der Absatz steht ueber einer randbreiten Grafik, und ein Text,
          der bei 768 px umbricht, waehrend die Balken darunter 1326 px nutzen, sieht aus wie
          ein Fehler im Aufbau — gemessen am 23.09.2026 auf einem 1700-px-Schirm. Die Karte
          gibt das Mass vor. */}
      <p className="mt-2 text-sm leading-relaxed text-ink-soft">{pollenHubCopy(lang, "seasonLead")}</p>

      <ul className="mt-4 space-y-2">
        {POLLEN_SEASON.map((row) => (
          <li key={row.key} className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="w-28 shrink-0 text-sm font-medium text-ink">{ps(lang, `pollen.type.${row.key}`)}</span>
            <span className="tnum order-last w-full text-xs text-ink-dim sm:order-none sm:w-36">
              {wideRange(monthName(row.from), monthName(row.to), lang)}
            </span>
            {/* Zwoelf Spalten = zwoelf Monate. Die Spanne ist eingefaerbt, der Rest bleibt die
                leere Flaeche der Karte; das liest sich auf 375 px genauso wie auf dem Schirm. */}
            <span
              aria-hidden="true"
              className="flex h-2.5 min-w-40 flex-1 overflow-hidden rounded-full bg-veil"
              style={rtl ? { transform: "scaleX(-1)" } : undefined}
            >
              {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                <span
                  key={m}
                  className="flex-1"
                  style={{ background: m >= row.from && m <= row.to ? color : "transparent" }}
                />
              ))}
            </span>
          </li>
        ))}
      </ul>

      <p className="mt-4 text-sm leading-relaxed text-ink-soft">{pollenHubCopy(lang, "seasonNote")}</p>
    </section>
  );
}
