// Pure ranking-movement logic (Phase 2). Given a page's average position on two dates,
// a GAIN is a drop in position number (position 8 → 3 improves by +5), a LOSS the reverse.
// No DB or API here so the ranking math is unit-tested in isolation; the store feeds it
// rows from two snapshots. Only pages with enough impressions to be meaningful qualify.

export interface PagePosition {
  page: string;
  position: number;
  impressions: number;
}

export interface Mover {
  page: string;
  from: number;
  to: number;
  /** Positive = climbed toward #1 (improvement); negative = fell. */
  delta: number;
  impressions: number;
}

export interface MoversResult {
  gains: Mover[];
  losses: Mover[];
}

export interface MoversOptions {
  /** Ignore pages with fewer impressions than this on the CURRENT date (noise floor). */
  minImpressions?: number;
  /** Ignore moves smaller than this many positions (avoid churn). */
  minDelta?: number;
  /** Cap each list length. */
  limit?: number;
}

/** Split page position changes between two snapshots into gains and losses, each sorted by
 *  magnitude (biggest mover first). `cur` = newer date, `prev` = older. Pages absent from
 *  `prev` are treated as new (not a "move") and skipped — only pages present on both count. */
export function computeMovers(
  cur: PagePosition[],
  prev: PagePosition[],
  opts: MoversOptions = {},
): MoversResult {
  const { minImpressions = 50, minDelta = 1, limit = 25 } = opts;
  const prevByPage = new Map(prev.map((p) => [p.page, p]));

  const movers: Mover[] = [];
  for (const c of cur) {
    if (c.impressions < minImpressions) continue;
    const p = prevByPage.get(c.page);
    if (!p) continue; // present on both dates only
    const delta = p.position - c.position; // lower position number is better → improvement
    if (Math.abs(delta) < minDelta) continue;
    movers.push({ page: c.page, from: p.position, to: c.position, delta, impressions: c.impressions });
  }

  const gains = movers
    .filter((m) => m.delta > 0)
    .sort((a, b) => b.delta - a.delta)
    .slice(0, limit);
  const losses = movers
    .filter((m) => m.delta < 0)
    .sort((a, b) => a.delta - b.delta)
    .slice(0, limit);
  return { gains, losses };
}

/** Roll page-level metrics up to a language by the `/<lang>/` URL prefix (no prefix = "en",
 *  the default English root). Used for "which language performs best". */
export function languageOf(pageUrl: string, knownLangs: Set<string>): string {
  try {
    const path = new URL(pageUrl).pathname;
    const seg = path.split("/").filter(Boolean)[0];
    return seg && knownLangs.has(seg) ? seg : "en";
  } catch {
    const seg = pageUrl.split("/").filter(Boolean)[0];
    return seg && knownLangs.has(seg) ? seg : "en";
  }
}
