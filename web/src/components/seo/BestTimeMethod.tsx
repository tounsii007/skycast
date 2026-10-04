// How /best-time-to-visit works out its recommendation — the one thing these hub pages can say
// that a list of destinations cannot.
//
// EXTRACTED FROM BestTimeHubView so the REGION hubs can carry it too. A country hub was a search
// field, six chips, a row of neighbour links and three questions: plenty of crawl paths and
// nothing that answered the question in its own title. The copy is the hub family's own
// `bt.method*` set, which is translated into all 34 languages, so this costs nothing to say in
// any of them.
//
// It is also the page's honest account of itself: the band cut-offs, the two weights and the
// pleasant temperature band here are the numbers `lib/seo/best-time-bands` actually computes
// with, and `best-time-method.guard.test.ts` fails if either side moves without the other.
import { BAND_COLOR, type Band } from "@/lib/seo/best-time-bands";
import { tint } from "@/lib/colors";

export interface MethodLabels {
  title: string;
  lead: string;
  factors: Array<{ label: string; text: string }>;
  limits: string;
  /**
   * The four band words, in order, for the colour legend. Omit to hide it.
   *
   * The hub views do NOT pass them, and that is deliberate rather than an oversight: they are
   * `"use client"` modules, and the only place those four words live is `best-time-i18n`, a
   * 34-language table. Importing it from a client module ships the whole thing to the browser —
   * the split that SeoFooter.tsx documents at length, after 1.19 MB of compressed JS per city
   * page was measured on exactly that mistake. A server-rendered caller may pass them.
   */
  bands?: string[];
}

export function BestTimeMethod({ labels, id = "bt-method" }: { labels: MethodLabels; id?: string }) {
  const bands: Band[] = ["ideal", "good", "fair", "avoid"];
  return (
    <section className="rounded-3xl glass p-5" aria-labelledby={id}>
      <h2 id={id} className="text-sm font-semibold text-ink">{labels.title}</h2>
      <p className="mt-2 text-sm leading-relaxed text-ink-soft">{labels.lead}</p>
      <ul className="mt-4 grid gap-2 sm:grid-cols-3">
        {labels.factors.map((f) => (
          <li key={f.label} className="inset-surface rounded-2xl px-3.5 py-3">
            <span className="block text-xs font-semibold text-accent">{f.label}</span>
            <span className="mt-1 block text-[13px] leading-snug text-ink-soft">{f.text}</span>
          </li>
        ))}
      </ul>
      {/* The four bands as colours, next to the paragraph that claims they exist. Without it the
          sentence "each month lands in ideal, good, fair or off-season" names a scheme the reader
          first meets, unexplained, on a destination page. */}
      {labels.bands && labels.bands.length === 4 && (
        <ul className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-ink-dim">
          {bands.map((b, i) => (
            <li key={b} className="inline-flex items-center gap-1.5">
              <span
                className="size-2.5 rounded-[4px]"
                style={{ background: BAND_COLOR[b], boxShadow: `0 0 0 3px ${tint(BAND_COLOR[b], 12)}` }}
                aria-hidden="true"
              />
              {labels.bands![i]}
            </li>
          ))}
        </ul>
      )}
      <p className="mt-4 text-[13px] leading-relaxed text-ink-dim">{labels.limits}</p>
    </section>
  );
}
