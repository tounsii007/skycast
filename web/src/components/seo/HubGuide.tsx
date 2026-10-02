// Der statische, serverseitig gerenderte Lesehilfe-Block der Index-Hubs (Luftqualitaet, Pollen,
// Klima, Hochwasser, Flusswetter). Reiner Fliesstext und Referenztabellen — kein Client-Code,
// keine Livedaten, also steht jedes Wort im ausgelieferten HTML.
//
// ── Warum er seit 02.10.2026 ein Sprachtor hat ────────────────────────────────────────────────
//
// Er stand bis dahin NUR auf den drei `(en)`-Routen und war hartes Englisch (der alte Kommentar
// sagte „localize later"). Gemessen an der Produktion v1.36.8, ausgeliefertes HTML, Huelle
// abgezogen:
//
//     /air-quality 747 Woerter -> /de/air-quality 412   (55 %)
//     /pollen      668         -> /de/pollen      354   (53 %)
//     /climate     661         -> /de/climate     344   (52 %)
//
// Die lokalisierten Zwillinge verloren also die Haelfte ihres Inhalts — auf Ansichten, die in 34
// Sprachen stehen. Auf /de/air-quality fehlten namentlich vier Abschnitte.
//
// KEIN ENGLISCH-RUECKFALL. Den Block auf /de einfach englisch mitzurendern waere der schnellere
// Weg und der falsche: ein englischer Absatz unter hreflang="de" ist das Sprachleck, das diese
// Website an anderen Stellen gerade abgelegt hat (siehe lib/seo/view-seo und die Fusszeile des
// Luftqualitaets-Hubs). Eine Sprache ohne eigene Fassung bekommt den Block deshalb GAR NICHT —
// derselbe Stand wie bisher, nur ohne das Leck. Die Tabelle je Sprache steht in
// lib/seo/hub-guide-<lang>.ts und waechst mit der Uebersetzungskampagne.
import { HUB_GUIDE_EN, type GuideContent, type HubView } from "@/components/seo/hub-guide-content";
import { HUB_GUIDE_DE } from "@/lib/seo/hub-guide-de";

export type { HubView };

/** Die Sprachen, fuer die eine eigene Fassung vorliegt. Englisch ist die Vorlage. */
const TABLES: Record<string, Record<HubView, GuideContent>> = {
  en: HUB_GUIDE_EN,
  de: HUB_GUIDE_DE,
};

/** Hat diese Sprache eine eigene Fassung? Das Tor, das den Block auf einer Seite erscheinen
 *  laesst — und das Kriterium, an dem die Uebersetzungskampagne ihren Fortschritt misst. */
export function hasHubGuide(lang: string): boolean {
  return Object.prototype.hasOwnProperty.call(TABLES, lang);
}

/** Alle Sprachen mit eigener Fassung — fuer den Waechter und fuer Berichte. */
export const HUB_GUIDE_LANGS = Object.keys(TABLES);

export function HubGuide({ view, lang = "en" }: { view: HubView; lang?: string }) {
  const table = TABLES[lang];
  if (!table) return null;
  const c = table[view];
  if (!c) return null;
  return (
    <section aria-labelledby={`hubguide-${view}`} className="mt-6 space-y-5">
      <h2 id={`hubguide-${view}`} className="text-lg font-semibold tracking-tight text-ink">
        {c.heading}
      </h2>
      <div className="space-y-3 text-sm leading-relaxed text-ink-dim">
        {c.lead.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>

      {c.bands && (
        <div className="space-y-2">
          {c.scaleTitle && <h3 className="text-sm font-semibold text-ink-soft">{c.scaleTitle}</h3>}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[32rem] border-collapse text-sm">
              <tbody>
                {c.bands.map((b) => (
                  <tr key={b.label} className="border-b border-ink/10 last:border-0">
                    <th scope="row" className="whitespace-nowrap py-2 pe-4 text-start font-medium text-ink">{b.label}</th>
                    <td className="whitespace-nowrap py-2 pe-4 text-ink-soft">{b.range}</td>
                    <td className="py-2 text-ink-dim">{b.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="space-y-2">
        <h3 className="text-sm font-semibold text-ink-soft">{c.termsTitle}</h3>
        <dl className="space-y-2 text-sm">
          {c.terms.map((t) => (
            <div key={t.term}>
              <dt className="inline font-medium text-ink">{t.term}. </dt>
              <dd className="inline text-ink-dim">{t.def}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="space-y-1">
        <h3 className="text-sm font-semibold text-ink-soft">{c.sourceTitle}</h3>
        <p className="text-sm leading-relaxed text-ink-dim">{c.source}</p>
      </div>
    </section>
  );
}
