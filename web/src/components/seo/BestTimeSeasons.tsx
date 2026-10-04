// The four season tiles of /best-time-to-visit. Server component, no state.
//
// WHAT WAS WRONG WITH THE OLD TILES:
//
// 1. The EMPHASIS followed the thermometer, not the recommendation. The temperature ran through
//    `hotStyle`, which turns any value at or above 33 °C red and pulsing — so on a Gulf or Sahel
//    destination the loudest tile on the card was July, the one season the page is telling you to
//    avoid. The same defect the comparison view had: two signals pointing opposite ways. Emphasis
//    is now the season's own RATING, and the ring goes to the best season, not the hottest.
// 2. The season SCORE was computed and thrown away. Four identical tiles each carried a band word
//    and nothing to say whether a "Good" was a 56 or a 74 — and the gap between the best and the
//    second-best season is exactly what a reader choosing between May and September wants.
// 3. It quoted the 24-hour mean while the hero and the month tiles quoted the daily high. Three
//    surfaces, two definitions, no labels. The tile now shows the average daily HIGH under the
//    borrowed "Avg high" label, with the mean beside it.
// 4. Nothing connected the four tiles to the window above them. The season that CONTAINS the
//    recommended months now says so, which is the one piece of information that makes a
//    season-by-season block more than a second copy of the month table.
import { Droplets, Sparkles } from "lucide-react";
import { ACCENTS, tint } from "@/lib/colors";
import { BAND_COLOR, type Band } from "@/lib/seo/best-time-bands";

export interface SeasonTile {
  /** Localized season name — already hemisphere-corrected by the caller. */
  name: string;
  /** Localized short month names of the season, in order. */
  monthNames: string[];
  band: Band;
  score: number;
  /** Average daily maximum across the season, °C. */
  high: number | null;
  /** 24-hour mean across the season, °C. */
  mean: number | null;
  /**
   * MEAN MONTHLY rainfall across the season, mm — not the three-month total.
   *
   * The tile used to show the sum, and a Balinese summer therefore read "1111 mm" two cards below
   * a month table reading "370 mm" for the same weather. One page, one meaning for "mm": every
   * millimetre figure on this page is now a monthly one, and the season's is directly comparable
   * to its own months.
   */
  rain: number | null;
  /** How many of this season's months fall inside the recommended window. */
  windowMonths: number;
  /** Localized word for what holds the season back, or null. */
  limit: string | null;
}

export interface SeasonLabels {
  heading: string;
  /** Band word per season — the caller localizes `band.*`. */
  bandLabel: Record<Band, string>;
  high: string;
  avg: string;
  rain: string;
  bestWindow: string;
}

export function BestTimeSeasons({
  seasons,
  labels,
  fmt,
}: {
  seasons: SeasonTile[];
  labels: SeasonLabels;
  /** Already-localized integer formatter (server side, so a function prop is fine here). */
  fmt: (v: number) => string;
}) {
  // The best season by score — the one that earns the ring. Ties go to the earlier season, which
  // for a wrapping window is the one the window starts in.
  const top = seasons.reduce((a, b) => (b.score > a.score ? b : a), seasons[0]);
  // ONE window badge, on the season that holds most of it. A window of seven months touches three
  // of the four seasons, and Bali's April–October put the same badge on Winter, Spring and
  // Autumn: three identical marks say less than one. Ties go to the better-scoring season.
  const windowSeason = seasons.reduce<SeasonTile | null>(
    (a, b) => (b.windowMonths > 0 && (!a || b.windowMonths > a.windowMonths || (b.windowMonths === a.windowMonths && b.score > a.score)) ? b : a),
    null,
  );
  return (
    <section className="rounded-3xl glass p-5" aria-labelledby="bt-seasons-h">
      <h2 id="bt-seasons-h" className="text-sm font-semibold text-ink">{labels.heading}</h2>
      <ol className="mt-3 grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        {seasons.map((s) => {
          const col = BAND_COLOR[s.band];
          const lead = s === top && s.score > 0;
          return (
            <li
              key={s.name}
              className="metric-tile relative overflow-hidden p-3.5"
              style={lead ? { boxShadow: `inset 0 0 0 1.5px ${tint(col, 40)}, 0 10px 26px -20px ${col}` } : undefined}
            >
              {lead && <span aria-hidden="true" className="pointer-events-none absolute -right-8 -top-8 size-24 rounded-full opacity-[0.14] blur-2xl" style={{ background: col }} />}
              <div className="relative flex items-center justify-between gap-1.5">
                <span className="min-w-0 truncate text-sm font-semibold text-ink">{s.name}</span>
                <span className="shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold" style={{ background: tint(col, 12), color: col }}>{labels.bandLabel[s.band]}</span>
              </div>
              {/* The score as a rail. A band word alone cannot tell a 56 from a 74, and the gap
                  between two "Good" seasons is the choice the reader is actually making. */}
              <div className="relative mt-2 h-1 w-full overflow-hidden rounded-full bg-veil-strong" aria-hidden="true">
                <span className="block h-full rounded-full" style={{ width: `${Math.max(3, Math.min(100, s.score))}%`, background: col }} />
              </div>
              {/* The daily high is the figure a visitor is out in, and it is the figure the hero
                  and the month tiles use. The 24-hour mean stands beside it, labelled. */}
              <div className="relative mt-2 flex items-baseline gap-1 tnum">
                <span className="text-2xl font-bold" style={{ color: col }}>{s.high != null ? `${fmt(s.high)}°` : s.mean != null ? `${fmt(s.mean)}°` : "—"}</span>
                <span className="min-w-0 truncate text-[11px] text-ink-dim">{s.high != null ? labels.high : labels.avg}</span>
              </div>
              <div className="relative mt-1 flex flex-wrap items-center gap-x-1 gap-y-0.5 text-[11px] text-ink-dim tnum">
                <Droplets className="size-3 shrink-0" aria-hidden="true" />
                <span dir="ltr">{s.rain != null ? `${fmt(s.rain)} mm` : "—"}</span>
                <span aria-hidden="true">·</span>
                <span className="min-w-0 truncate">{s.monthNames.join(" ")}</span>
              </div>
              {/* Either the tie to the window above, or the reason this season is weak — never
                  both, and never a caveat on the season the page is recommending. */}
              {s === windowSeason ? (
                <div className="relative mt-1.5 inline-flex max-w-full items-center gap-1 truncate text-[10px] font-semibold" style={{ color: ACCENTS.good }}>
                  <Sparkles className="size-2.5 shrink-0" aria-hidden="true" />
                  <span className="truncate">{labels.bestWindow}</span>
                </div>
              ) : s.limit ? (
                <div className="relative mt-1.5 truncate text-[10px] text-ink-dim" title={s.limit}>{s.limit}</div>
              ) : null}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
