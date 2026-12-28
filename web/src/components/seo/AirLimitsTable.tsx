// SSR, keine Messung, kein Client — „WHO-Richtwert gegen EU-Grenzwert" auf dem
// /air-quality-Hub.
//
// Der Absatz, der den Hub rechtfertigt, und zugleich der ehrlichste, den eine
// Luftqualitaetsseite schreiben kann: er erklaert, warum „gut" nach dem europaeischen Index
// nicht automatisch „gesund" heisst. Kein deutscher Wettbewerber hat das auf seiner
// Luftqualitaetsseite stehen.
//
// Die Zahlen stehen EINMAL als Daten in air-hub-copy (AIR_LIMITS) — eine Zahl, die 34-mal
// uebersetzt wird, ist eine Zahl, die 34-mal driften kann. Die Stoffnamen sind Formeln und
// brauchen keine Uebersetzung; uebersetzt sind nur die drei Spaltenkoepfe und die zwei
// Absaetze.
import { airHubCopy, AIR_LIMITS } from "@/lib/seo/air-hub-copy";
import { fmtNum } from "@/lib/units";
import { BCP47, type PageLang } from "@/lib/seo/i18n-seo";

export function AirLimitsTable({ lang }: { lang: PageLang }) {
  const bcp = BCP47[lang];
  const num = (n: number) => fmtNum(n, bcp, { maximumFractionDigits: 0 });

  return (
    <section className="rounded-3xl glass p-5" aria-labelledby="air-limits-table-title">
      <h2 id="air-limits-table-title" className="text-sm font-semibold text-ink">{airHubCopy(lang, "limitsTitle")}</h2>
      {/* Keine Breitenbremse: der Absatz steht ueber einer randbreiten Grafik, und ein Text,
          der bei 768 px umbricht, waehrend die Balken darunter 1326 px nutzen, sieht aus wie
          ein Fehler im Aufbau — gemessen am 23.09.2026 auf einem 1700-px-Schirm. Die Karte
          gibt das Mass vor. */}
      <p className="mt-2 text-sm leading-relaxed text-ink-soft">{airHubCopy(lang, "limitsLead")}</p>

      {/* Eine echte Tabelle, kein Kachelraster: drei Zahlenspalten, die man zeilenweise
          vergleicht — genau das, wofuer eine Tabelle da ist.

          KEINE Mindestbreite: mit `min-w-md` schob sie auf 375 px die Spalte „EU ab 2030" aus
          dem Bild, und der Vergleich, um den es geht, war nur noch mit Wischen zu sehen. Die
          Zahlen sind ein- bis zweistellig; es sind die Spaltenkoepfe, die Platz brauchen, und
          die duerfen umbrechen. */}
      <div className="mt-4 overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <caption className="sr-only">{airHubCopy(lang, "limitsTitle")}</caption>
          <thead>
            <tr className="text-start text-xs font-semibold text-ink-soft">
              <th scope="col" className="py-2 pe-3 text-start align-bottom font-semibold">{airHubCopy(lang, "colMetric")}</th>
              <th scope="col" className="py-2 pe-3 text-end align-bottom font-semibold">{airHubCopy(lang, "colWho")}</th>
              <th scope="col" className="py-2 pe-3 text-end align-bottom font-semibold">{airHubCopy(lang, "colEu")}</th>
              <th scope="col" className="py-2 text-end align-bottom font-semibold">{airHubCopy(lang, "colEu2030")}</th>
            </tr>
          </thead>
          <tbody>
            {AIR_LIMITS.map((r) => (
              <tr key={r.label} className="border-t border-border">
                <th scope="row" className="py-2 pe-3 text-start font-medium text-ink">{r.label}</th>
                <td className="tnum py-2 pe-3 text-end text-ink-soft">{num(r.who)}</td>
                <td className="tnum py-2 pe-3 text-end text-ink-soft">{num(r.eu)}</td>
                <td className="tnum py-2 text-end text-ink-soft">{num(r.eu2030)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-1 text-[11px] text-ink-dim">µg/m³</p>

      <p className="mt-4 text-sm leading-relaxed text-ink-soft">{airHubCopy(lang, "limitsNote")}</p>
    </section>
  );
}
