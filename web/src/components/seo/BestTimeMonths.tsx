// The month-by-month block of /best-time-to-visit: a 12-tile comfort strip and a month table with
// highs/lows, rainfall, rainy days, wind, sunshine and humidity. Server component, no state.
//
// LAYOUT, one element tree for every width:
//   • strip   — 6 tiles × 2 rows below `sm`, one row of 12 from `sm` up; each tile shows the month,
//               the average high (low underneath) and a thin bar for the chance of a rainy day.
//   • table   — below `xl` every month is a card (range bar on top, metric pills underneath); from
//               `xl` up the same markup becomes a real grid with a header row, because the pill
//               wrapper switches to `display: contents` and its children turn into grid cells.
// Every label is an existing, already translated key (history: avg high/low/rainfall, beach: wind/
// humidity/sunshine, climate-change: wet days) — nothing here needs a new translation.
import { Droplet, Droplets, Minus, Sparkles, Sun, Umbrella, Wind } from "lucide-react";
import { ACCENTS, tint } from "@/lib/colors";
import { hotStyle } from "@/lib/hot";
import { labelSep } from "@/lib/i18n-punctuation";

export interface MonthRow {
  m: number;
  short: string;
  long: string;
  /** 24-h mean — the fallback when a cached brief predates the high/low fields. */
  mean: number | null;
  high: number | null;
  low: number | null;
  rain: number | null;
  wetDays: number | null;
  daysInMonth: number;
  wind: number | null;
  sun: number | null;
  humidity: number | null;
  bandColor: string;
  bandLabel: string;
  tagLabel: string;
  tagColor: string;
  best: boolean;
  /** 0-100 travel-comfort score. */
  score: number;
  /**
   * The already-localized word for what holds this month back ("Rainy", "Hot", "Humidity", …), or
   * null when nothing is. A weak month used to wear a colour and a band word and say nothing about
   * WHY — and the colour is the one part of a rating a reader cannot act on. See `limiting` in
   * lib/seo/best-time-bands for which factors are even allowed to be named.
   */
  limit: string | null;
}

export interface MonthLabels {
  bestWindow: string;
  low: string;
  high: string;
  rain: string;
  wetDays: string;
  wind: string;
  sun: string;
  humidity: string;
  legend: Array<{ label: string; color: string }>;
}

const nn = (x: number | null | undefined): x is number => x != null && Number.isFinite(x);

/** Temperature → accent, in coarse bands (enough for a gradient between two ends). */
function tempColor(t: number): string {
  if (t <= 0) return ACCENTS.cold;
  if (t <= 10) return ACCENTS.info;
  if (t <= 18) return ACCENTS.teal;
  if (t <= 26) return ACCENTS.good;
  if (t <= 32) return ACCENTS.mod;
  return ACCENTS.hot;
}

function formatters(lang: string) {
  const safe = (opts: Intl.NumberFormatOptions) => {
    try {
      return new Intl.NumberFormat(lang, opts);
    } catch {
      return new Intl.NumberFormat("en", opts);
    }
  };
  const one = safe({ maximumFractionDigits: 1, minimumFractionDigits: 0 });
  const int = safe({ maximumFractionDigits: 0 });
  const pct = safe({ style: "percent", maximumFractionDigits: 0 });
  return {
    one: (v: number) => one.format(v),
    int: (v: number) => int.format(Math.round(v)),
    pct: (v: number) => pct.format(v),
  };
}

const chanceOf = (r: MonthRow): number | null => (nn(r.wetDays) ? Math.min(1, r.wetDays / r.daysInMonth) : null);

/** The 12-tile strip + its legend. */
export function MonthStrip({ rows, labels, lang }: { rows: MonthRow[]; labels: MonthLabels; lang: string }) {
  const f = formatters(lang);
  return (
    <>
      <ol className="mt-4 grid grid-cols-6 gap-1.5 sm:grid-cols-12 sm:gap-2">
        {rows.map((r, i) => {
          const top = nn(r.high) ? r.high : r.mean;
          const chance = chanceOf(r);
          // The spoken label carries what the tile SHOWS plus what its colour MEANS — the band
          // word, and the reason behind a weak one. The colour and the ring are the two things a
          // screen reader cannot see, so they are the two things that have to be in words.
          const aria = [
            r.long,
            r.bandLabel,
            nn(r.high) && nn(r.low) ? `${labels.high} ${f.int(r.high)}°, ${labels.low} ${f.int(r.low)}°` : nn(r.mean) ? `${f.int(r.mean)}°` : "",
            nn(r.rain) ? `${labels.rain} ${f.int(r.rain)} mm` : "",
            r.limit ?? "",
            r.best ? labels.bestWindow : "",
          ].filter(Boolean).join(" · ");
          return (
            <li
              key={r.m}
              aria-label={aria}
              title={aria}
              className="animate-rise relative flex min-w-0 flex-col items-center rounded-xl px-1 pb-2 pt-2 transition duration-200 hover:-translate-y-0.5"
              style={{
                background: nn(r.mean) ? `linear-gradient(165deg, ${tint(r.bandColor, 30)}, ${tint(r.bandColor, 10)})` : "var(--color-veil)",
                boxShadow: r.best
                  ? `inset 0 0 0 1.5px ${r.bandColor}, 0 8px 20px -14px ${r.bandColor}`
                  : `inset 0 0 0 1px ${tint(r.bandColor, 28)}`,
                animationDelay: `${Math.min(i * 0.025, 0.3)}s`,
              }}
            >
              {/* Shown at EVERY width. It was `hidden sm:block`, so on a phone the legend below
                  announced a sparkle that the strip never drew — a key to a mark that is not
                  there. The glyph is 10 px in a ~45 px tile at 375 px, which fits. */}
              {r.best && <Sparkles className="absolute end-1 top-1 size-2.5" style={{ color: r.bandColor }} aria-hidden="true" />}
              <span className="max-w-full truncate text-[11px] font-semibold text-ink-soft">{r.short}</span>
              <span className="mt-0.5 text-[15px] font-bold leading-none tnum" style={nn(top) ? hotStyle(top) : undefined}>
                {nn(top) ? `${f.int(top)}°` : "—"}
              </span>
              <span className="mt-0.5 h-3 text-[10px] leading-3 text-ink-dim tnum">{nn(r.low) ? `${f.int(r.low)}°` : ""}</span>
              {chance != null && (
                <span className="mt-1.5 h-1 w-4/5 overflow-hidden rounded-full bg-veil-strong" aria-hidden="true">
                  {/* A month with NO rainy days gets an empty track, not the 6 % minimum: a visible
                      mark for zero is a mark that says something happened. The minimum still
                      applies to any month that does have rainy days, so one day does not vanish. */}
                  {chance > 0 && <span className="block h-full rounded-full" style={{ width: `${Math.max(6, Math.round(chance * 100))}%`, background: ACCENTS.info }} />}
                </span>
              )}
            </li>
          );
        })}
      </ol>
      <ul className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-ink-dim">
        {labels.legend.map((l) => (
          <li key={l.label} className="inline-flex items-center gap-1.5">
            <span className="size-2.5 rounded-[4px]" style={{ background: l.color }} aria-hidden="true" />
            {l.label}
          </li>
        ))}
        <li className="inline-flex items-center gap-1.5">
          <Sparkles className="size-3" style={{ color: ACCENTS.good }} aria-hidden="true" />
          {labels.bestWindow}
        </li>
        <li className="inline-flex items-center gap-1.5">
          <span className="h-1 w-4 rounded-full" style={{ background: ACCENTS.info }} aria-hidden="true" />
          {labels.wetDays}
        </li>
      </ul>
    </>
  );
}

// Tailwind needs literal class strings, so the two grid templates are spelled out in full.
const GRID_FULL =
  "xl:grid-cols-[2.75rem_minmax(5rem,1fr)_4.25rem_4.75rem_4.75rem_5rem_5.25rem_6rem]";
const GRID_CORE = "xl:grid-cols-[2.75rem_minmax(5rem,1fr)_4.25rem_4.75rem_6rem]";

function TempRange({ r, min, max, f }: { r: MonthRow; min: number; max: number; f: ReturnType<typeof formatters> }) {
  if (!nn(r.high) || !nn(r.low)) {
    return (
      <span className="text-sm font-semibold tnum" style={nn(r.mean) ? hotStyle(r.mean) : undefined}>
        {nn(r.mean) ? `${f.int(r.mean)}°` : "—"}
      </span>
    );
  }
  const span = Math.max(1, max - min);
  const left = ((r.low - min) / span) * 100;
  const width = Math.max(5, ((r.high - r.low) / span) * 100);
  return (
    <div className="flex min-w-0 items-center gap-2 tnum">
      <span className="w-7 shrink-0 text-end text-xs text-ink-dim">{f.int(r.low)}°</span>
      <span className="relative h-2 min-w-0 flex-1 rounded-full bg-veil-strong rtl:-scale-x-100" aria-hidden="true">
        <span
          className="absolute inset-y-0 rounded-full"
          style={{ left: `${left}%`, width: `${Math.min(width, 100 - left)}%`, background: `linear-gradient(90deg, ${tempColor(r.low)}, ${tempColor(r.high)})` }}
        />
      </span>
      <span className="w-8 shrink-0 text-sm font-semibold" style={hotStyle(r.high)}>{f.int(r.high)}°</span>
    </div>
  );
}

/** One cell that is a pill on mobile and a right-aligned table cell from `xl` up. */
// dir="ltr" on every value: "43 mm", "23 km/h", "8,1 h" are LTR runs, and inside an RTL page (ar, fa)
// the bidi algorithm otherwise renders them unit-first — "mm 43" — as measured on /ar on 13.09.2026.
function Metric({ icon, label, value, sub, compact, lang }: { icon: React.ReactNode; label: string; value: string; sub?: string; compact?: string; lang: string }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-veil-strong px-2 py-0.5 text-[11px] text-ink-soft tnum xl:flex xl:flex-col xl:items-end xl:gap-0 xl:rounded-none xl:bg-transparent xl:p-0 xl:text-xs">
      <span className="xl:hidden" aria-hidden="true">{icon}</span>
      {/* labelSep, not a hardcoded ": " — French sets a narrow no-break space before the colon,
          and this label is the ONLY thing a screen reader gets for the pill (the icon is
          decorative). The visible text of the app went through labelSep; this did not. */}
      <span className="sr-only">{label}{labelSep(lang)}</span>
      {compact != null ? (
        <>
          <span dir="ltr" className="font-medium text-ink-soft xl:hidden">{compact}</span>
          <span dir="ltr" className="hidden font-medium text-ink-soft xl:inline">{value}</span>
        </>
      ) : (
        <span dir="ltr" className="font-medium text-ink-soft">{value}</span>
      )}
      {sub && <span dir="ltr" className="hidden text-[10px] text-ink-dim xl:block">{sub}</span>}
    </span>
  );
}

/** The month table: cards below `xl`, a header + grid from `xl` up. */
export function MonthTable({ rows, labels, lang }: { rows: MonthRow[]; labels: MonthLabels; lang: string }) {
  const f = formatters(lang);
  const hasTravel = rows.some((r) => nn(r.wind) || nn(r.sun) || nn(r.humidity));
  const grid = hasTravel ? GRID_FULL : GRID_CORE;
  const lows = rows.map((r) => r.low).filter(nn);
  const highs = rows.map((r) => r.high).filter(nn);
  const min = lows.length ? Math.min(...lows) : 0;
  const max = highs.length ? Math.max(...highs) : 1;
  // Wraps with hyphens instead of truncating: at xl the columns are narrow and the header read
  // "NIEDERSCH…", "SONNENSCHE…" (15.09.2026). The row is items-end, so a two-line header sits on
  // the same baseline as its one-line neighbours.
  const head = "text-end text-[11px] font-medium leading-tight text-ink-dim hyphens-auto [overflow-wrap:break-word]";
  return (
    <div className="mt-5">
      <div className={`hidden items-end gap-x-3 px-3 pb-2 xl:grid ${grid}`} aria-hidden="true">
        <span />
        <span className="flex justify-between text-[11px] font-medium text-ink-dim">
          <span>{labels.low}</span>
          <span>{labels.high}</span>
        </span>
        <span className={head} title={labels.rain}>{labels.rain}</span>
        <span className={head} title={labels.wetDays}>{labels.wetDays}</span>
        {hasTravel && <span className={head} title={labels.wind}>{labels.wind}</span>}
        {hasTravel && <span className={head} title={labels.sun}>{labels.sun}</span>}
        {hasTravel && <span className={head} title={labels.humidity}>{labels.humidity}</span>}
        <span />
      </div>
      <ol className="space-y-1.5">
        {rows.map((r) => {
          const chance = chanceOf(r);
          return (
            // THE TABLE NEVER SAID WHICH MONTHS WERE THE ANSWER. Twelve rows, each with a
            // coloured edge and a rating word, and nothing to mark the ones the card at the top
            // of the page is recommending — while the tile strip five lines above marks them
            // with a ring and a sparkle. A reader who scrolls past the tiles lost the window.
            <li
              key={r.m}
              className={`grid grid-cols-[2.75rem_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 rounded-2xl border-s-[3px] px-3 py-2.5 transition duration-200 hover:bg-veil-strong ${r.best ? "" : "bg-veil"} ${grid}`}
              style={{
                borderInlineStartColor: r.bandColor,
                ...(r.best
                  ? { background: `linear-gradient(90deg, ${tint(r.bandColor, 9)}, var(--color-veil))`, boxShadow: `inset 0 0 0 1px ${tint(r.bandColor, 20)}` }
                  : null),
              }}
            >
              <span className="flex items-center gap-1 text-xs font-semibold text-ink-soft" title={r.long}>
                {r.best && <Sparkles className="size-2.5 shrink-0" style={{ color: r.bandColor }} aria-hidden="true" />}
                {r.short}
              </span>
              <TempRange r={r} min={min} max={max} f={f} />
              {/* The rating, and — new — what holds it back. A month that reads "Mild 48" with
                  no reason beside it leaves the reader with a colour they cannot act on; "Mild ·
                  Rainy" is the sentence a travel decision is actually made on. The word comes
                  from the single weakest FACTOR that could have cost the month a band (see
                  `limiting`), never from a factor too light to matter. */}
              <span className="flex flex-col items-end justify-self-end gap-0.5 xl:order-last">
                <span
                  className="rounded-full px-2.5 py-1 text-[11px] font-semibold"
                  style={{ background: tint(r.tagColor, 12), color: r.tagColor }}
                >
                  {r.tagLabel}
                </span>
                {r.limit && (
                  <span className="inline-flex max-w-[6rem] items-center gap-0.5 truncate text-[10px] leading-tight text-ink-dim" title={r.limit}>
                    <Minus className="size-2.5 shrink-0" aria-hidden="true" />
                    {r.limit}
                  </span>
                )}
                {/* The score itself, as a rail rather than a number: a band word alone cannot
                    tell a 56 from a 74, and the difference between two "Pleasant" months is the
                    choice the reader is making. Graphics only — the word above it is what gets
                    read out, and the aria-label of the tile strip already carries the figures. */}
                <span className="h-1 w-14 overflow-hidden rounded-full bg-veil-strong" aria-hidden="true">
                  <span className="block h-full rounded-full" style={{ width: `${Math.max(3, Math.min(100, r.score))}%`, background: r.tagColor }} />
                </span>
              </span>
              <div className="col-span-3 flex flex-wrap gap-1.5 xl:contents">
                <Metric lang={lang} icon={<Droplets className="size-3 text-cold" />} label={labels.rain} value={nn(r.rain) ? `${f.int(r.rain)} mm` : "—"} />
                <Metric
                  lang={lang}
                  icon={<Umbrella className="size-3" style={{ color: ACCENTS.info }} />}
                  label={labels.wetDays}
                  value={nn(r.wetDays) ? f.int(r.wetDays) : "—"}
                  sub={chance != null ? f.pct(chance) : undefined}
                  compact={chance != null ? f.pct(chance) : undefined}
                />
                {hasTravel && <Metric lang={lang} icon={<Wind className="size-3 text-ink-dim" />} label={labels.wind} value={nn(r.wind) ? `${f.int(r.wind)} km/h` : "—"} />}
                {hasTravel && <Metric lang={lang} icon={<Sun className="size-3" style={{ color: ACCENTS.mod }} />} label={labels.sun} value={nn(r.sun) ? `${f.one(r.sun)} h` : "—"} />}
                {hasTravel && <Metric lang={lang} icon={<Droplet className="size-3 text-ink-dim" />} label={labels.humidity} value={nn(r.humidity) ? f.pct(r.humidity / 100) : "—"} />}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
