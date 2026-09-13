// One meta-description composer for the four curated verticals — beach, ski, surf, summit.
//
// The problem it exists for: each vertical's metaDesc template is ONE sentence reused across
// every place in that vertical. All 308 surf breaks shipped the identical "Live surf report for
// {spot}, {country}: wave height and period, …" with two words swapped, and every summit the
// identical summit template. That is the "sameness of ONE vertical across its places" the
// thin-content audit named as the core problem — not cross-vertical duplication.
//
// The fix is NOT to drop the template. It carries the search intent ("Live surf report for",
// "Summit weather for", "Live beach weather for") and it sits at the front of the string, where
// Google's ~155-character cut still shows it. A pure lead sentence reads beautifully and answers
// no query. So we keep both, lead first:
//
//     <hand-written lead, cut at a clause boundary> — <template, clamped from the right>
//
// The lead is the differentiator that makes the SERP row this place's row; the template tail is
// the part that says what the page actually offers. The budget below guarantees the tail keeps
// its opening intent phrase no matter how long the lead is.
//
// Only places that HAVE a hand-written lead get one — a deliberate mixed strategy. The
// alternative (drop the template everywhere) would trade a duplicate-but-intent-matching snippet
// for no snippet at all on the thousands of places with no curated prose.

/** Separator between the per-place lead and the vertical template. Matches the body layout. */
const SEP = " — ";

/** Characters that close a clause. The `(?=\s|$)` lookahead keeps "4,000" and "1.5 m" from
 *  counting as boundaries while still catching the lead's own final full stop — a lead that only
 *  just overshoots the comfortable budget then cuts to itself minus that stop, instead of being
 *  amputated two characters from the end. CJK marks need no lookahead because those scripts do
 *  not space around punctuation. Arabic comma/semicolon/question and the Greek ano teleia are in
 *  here because the leads ship in all 34 languages, not just the Latin ones. */
const CLAUSE = /[.!?;:,،؛؟·](?=\s|$)|[—–](?=\s)|[。！？；，、：]/gu;

/** A comma separates parts of one grammatical unit; everything else separates whole units. The
 *  distinction matters because German (and every other language that stacks coordinate
 *  adjectives) puts a comma INSIDE a noun phrase: cutting "über einem flachen, dreistufigen
 *  Lavariff" at its comma leaves a dangling adjective, while cutting at the dash after it leaves
 *  a clean phrase. So a stronger boundary is allowed to reach further into the budget. */
const WEAK = /^[,，،]$/u;

/** Whitespace and dangling punctuation left at the end of a slice, stripped before the join. */
const TRAILING = /[\s,;:.–—-]+$/u;

/** How much of the budget the template tail is guaranteed to keep. 72 characters is enough for
 *  "Live surf report for Pipeline, United States: wave height and…" — the intent phrase plus the
 *  first feature — to survive the clamp. */
const MIN_TAIL = 72;
/** The floor when a lead's first clause overshoots MIN_TAIL's budget: the tail may shrink to
 *  this, but never below, so it always still names what the page is. */
const MIN_TAIL_SHORT = 48;

/** Clamp to `max`, cutting at a word boundary when one is close enough to the end. Falls back to
 *  a hard cut for space-less scripts (CJK), and appends an ellipsis. Language-neutral. */
export function clampMeta(s: string, max = 160): string {
  if (s.length <= max) return s;
  const slice = s.slice(0, max - 1);
  const lastSpace = slice.lastIndexOf(" ");
  const cut = lastSpace > max * 0.6 ? slice.slice(0, lastSpace) : slice;
  return `${cut.replace(/[\s,;:.–—-]+$/u, "")}…`;
}

/** A sentence end: a full stop, question or exclamation mark before whitespace (or the end) in
 *  spaced scripts; CJK and Arabic stops anywhere. The semicolon is deliberately NOT here — a cut
 *  after it would leave the snippet ending on ";". */
const SENTENCE_END = /[.!?](?=\s|$)|[。！？؟]/gu;
/** A clause break: a spaced dash, colon, semicolon or comma (Latin and Arabic), or the CJK marks. */
const CLAUSE_BREAK = /\s[—–]\s|[:;,،]\s|[，、；：]/gu;

/**
 * Fit a description to `max` characters for the META TAG ONLY, cutting where a reader expects a
 * sentence to end.
 *
 * Exists for the hub pages whose meta description is the same string as the visible subtitle under
 * the H1 (page.<view>Desc). There the length is chosen for the page, not the snippet: a subtitle of
 * 190–270 characters reads fine on the page and gets cut mid-word in the results — measured live
 * on /climate-risk in all 31 languages (up to 271) and on /weather-map-forecast in 23. Shortening
 * the subtitle would lose page copy to fix a snippet, so the meta tag gets its own fit instead.
 *
 * Preference order, never shorter than 70 % of the budget (112 of 160). The floor is not cosmetic:
 * at 55 % the fitted copy of /long-range-forecast came out at 92 characters in it and fr — back
 * under the ~100 at which Bing reports "meta description too short", i.e. fixing one warning by
 * raising the other. Below the floor a longer word-boundary cut is the better snippet:
 *   1. the last whole sentence that fits — ends on its own punctuation, no ellipsis;
 *   2. the last clause break that fits — cut before it, with an ellipsis;
 *   3. clampMeta's word-boundary (or, for CJK, hard) cut.
 */
export function fitMetaDesc(s: string, max = 160): string {
  const t = s.trim();
  if (t.length <= max) return t;
  const floor = Math.floor(max * 0.7);

  let sentence = -1;
  for (const m of t.matchAll(SENTENCE_END)) {
    const end = (m.index ?? 0) + m[0].length;
    if (end > max) break;
    if (end >= floor) sentence = end;
  }
  if (sentence > 0) return t.slice(0, sentence).trim();

  let clause = -1;
  for (const m of t.matchAll(CLAUSE_BREAK)) {
    const i = m.index ?? 0;
    if (i > max - 1) break; // one character is reserved for the ellipsis
    if (i >= floor) clause = i;
  }
  if (clause > 0) return `${t.slice(0, clause).replace(TRAILING, "")}…`;

  return clampMeta(t, max);
}

/** Every clause boundary up to `limit`, in order, flagged weak (comma) or not. */
function boundaries(s: string, limit: number): Array<{ i: number; weak: boolean }> {
  const out: Array<{ i: number; weak: boolean }> = [];
  for (const m of s.matchAll(CLAUSE)) {
    const i = m.index ?? 0;
    if (i > limit) break;
    out.push({ i, weak: WEAK.test(m[0]) });
  }
  return out;
}

/** Shortest trailing clause worth keeping. Cutting at the LAST comma that fits is usually right,
 *  but when that comma sits a handful of characters after the previous one it ends the lead on a
 *  fragment rather than a clause — Ukrainian "…помірних широт, і те" keeps a dangling "and the".
 *  Below this many characters, step back to the previous boundary instead. */
const MIN_CLAUSE = 12;

/** Shortest lead worth leading with. A sentence whose first boundary comes almost immediately —
 *  French "À 64,1°N, c'est de juin à août que …" breaks after eight characters — would otherwise
 *  contribute a lead too short to distinguish this page from the next one, which is the entire
 *  point of having one. Below this, take a longer clamped fragment instead of a tidy stub. */
const MIN_LEAD = 28;

/**
 * Compose "<lead> — <base>" inside `max` characters, shortening the LEAD (never the base's
 * opening) so the template's intent phrase always survives.
 *
 * A lead too long for its budget is cut at a clause boundary rather than mid-word: a clause
 * reads as a finished thought, an ellipsis in the middle of a noun phrase reads as a bug. Three
 * candidate cuts compete, in this order of preference:
 *
 *   1. the last NON-COMMA boundary within the hard budget, when it beats the comfortable one —
 *      it ends a whole grammatical unit, so it never strands a coordinate adjective;
 *   2. the last boundary of any kind within the comfortable budget, when it leaves a real lead;
 *   3. the first boundary past the comfortable budget, when (2) left almost nothing — reaching
 *      further for a clean break beats amputating the sentence.
 *
 * Only when none of the three exists do we hard-clamp the lead mid-word.
 *
 * With no lead (a place with no curated prose) this is exactly the old behaviour: clamp the
 * template and ship it.
 */
export function composeMetaDesc(lead: string | null | undefined, base: string, max = 160): string {
  const clean = lead?.trim();
  if (!clean) return clampMeta(base, max);

  const soft = max - SEP.length - Math.min(base.length, MIN_TAIL);
  // A template that alone fills the budget leaves no room to lead with anything.
  if (soft <= 0) return clampMeta(base, max);

  let short: string;
  if (clean.length <= soft) {
    short = clean;
  } else {
    const hard = max - SEP.length - Math.min(base.length, MIN_TAIL_SHORT);
    const all = boundaries(clean, hard);
    const withinSoft = all.filter((b) => b.i <= soft);
    const strongs = all.filter((b) => !b.weak);
    const comfortable = withinSoft.length ? withinSoft[withinSoft.length - 1].i : -1;
    const strong = strongs.length ? strongs[strongs.length - 1].i : -1;
    let cut = strong > comfortable ? strong : comfortable;
    if (cut < soft * 0.5) {
      const next = all.find((b) => b.i > soft);
      if (next) cut = next.i;
    } else if (cut === comfortable && withinSoft.length >= 2) {
      const prev = withinSoft[withinSoft.length - 2].i;
      if (cut - prev < MIN_CLAUSE && prev >= soft * 0.5) cut = prev;
    }
    // Nothing here reads as a clause worth leading with — a clamped fragment carries more of the
    // place than a tidy eight-character stub does.
    if (cut < MIN_LEAD) cut = -1;
    // Trim the whitespace and dangling punctuation the slice can leave behind, or the join
    // produces "Back Bowls  — Live ski weather…" with a double space.
    short = cut > 0 ? clean.slice(0, cut).replace(TRAILING, "") : clampMeta(clean, soft);
  }

  // Clamp the TAIL inside its own remaining budget, never the joined string. Clamping the join
  // looks equivalent and is not: in a script that does not put spaces between words — Japanese,
  // Chinese — the only space in the whole composed string is the one inside the separator, so a
  // word-boundary clamp cuts exactly there and discards the entire template, leaving a lead with
  // an ellipsis and no statement of what the page is. Budgeting the tail separately also means
  // each side is cut by its own script's rules.
  const room = max - short.length - SEP.length;
  return `${short}${SEP}${base.length <= room ? base : clampMeta(base, room)}`;
}
