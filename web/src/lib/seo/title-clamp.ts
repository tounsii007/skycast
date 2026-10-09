/**
 * Keep a <title> inside the width Google actually renders.
 *
 * The SERP row is measured in pixels, not characters, but ~62 characters of mixed-case Latin is
 * the usual working budget and it is the one `title-length.test.ts` already applies to the hub
 * views. Nothing applied it to the ~1.15M PER-PLACE titles, which are built from the same
 * template plus a place name — and a long place name is exactly what pushes them over. Measured
 * live on a 99-URL sample (25.08.2026): 74% of titles exceeded 60 characters and 38% exceeded 70.
 * The worst was 95:
 *
 *   "Jining (Shandong) Farming Weather — Soil Temperature, Moisture & Water Balance — Weathervio"
 *
 * of which a searcher sees roughly "Jining (Shandong) Farming Weather — Soil Tempera…". The brand
 * is gone, and so is every word after the first that distinguished this page from the next one.
 *
 * WHAT THIS DOES NOT DO is truncate. Cutting mid-word is worse than the ellipsis Google adds
 * itself, and cutting a place name is worse still — the entity is the one part of the title that
 * has to survive. It drops the DESCRIPTIVE TAIL instead: templates are written as
 * "{entity} {intent} — {enumeration}", so the head carries the ranking substance and the tail is
 * the part that can go. Where the tail is itself a list, the longest prefix that still fits is
 * kept, so "Soil Temperature, Moisture & Water Balance" degrades to "Soil Temperature" rather
 * than vanishing.
 */

import { clampMeta } from "./meta-description";

/** " — Weathervio" — the suffix Next's title template appends to every page title. */
export const TITLE_SUFFIX_WIDTH = 13;

/** The full-title budget, suffix included. Matches the hub-view guard in title-length.test.ts. */
export const TITLE_BUDGET = 62;

/** What a per-page title (the template's "%s") may occupy. */
export const TITLE_BODY_BUDGET = TITLE_BUDGET - TITLE_SUFFIX_WIDTH;

/** A code point whose glyph occupies two Latin cells on its own — independent of neighbours. */
function alwaysWide(c: number): boolean {
  return (
    (c >= 0x1100 && c <= 0x115f) || // Hangul Jamo
    (c >= 0x2e80 && c <= 0xa4cf) || // CJK radicals … Yi
    (c >= 0xac00 && c <= 0xd7a3) || // Hangul syllables
    (c >= 0xf900 && c <= 0xfaff) || // CJK compatibility ideographs
    (c >= 0xfe30 && c <= 0xfe6f) || // CJK compatibility forms
    (c >= 0xff00 && c <= 0xff60) || // full-width forms
    (c >= 0xffe0 && c <= 0xffe6) ||
    (c >= 0x20000 && c <= 0x3fffd) // CJK extension planes
  );
}

/** U+2014 EM DASH — the character the ja/zh templates double into the 2連ダーシ 「——」. */
const EM_DASH = 0x2014;

/**
 * Rendered width in "Latin character" units. CJK ideographs, kana, Hangul and full-width
 * punctuation are about twice as wide as a Latin letter, so counting `.length` would let a
 * Japanese title run to double the pixels of an English one before this clamp noticed.
 *
 * ── U+2014 IS THE ONE CHARACTER THAT CANNOT BE JUDGED ON ITS OWN (09.10.2026) ───────────────
 *
 * The em dash sits at 0x2014, below every range above, so it counted as ONE unit everywhere. In
 * a Latin title that is right — " — " is the spaced separator the English, German and Spanish
 * templates use, and it renders at one cell. In a CJK run it is not: Unicode East_Asian_Width
 * gives U+2014 the value **Ambiguous**, which means "narrow in a Latin context, wide in an East
 * Asian one", and a Japanese font sets it as a full-width 全角ダッシュ. The templates lean on
 * exactly that — `seo/locales/ja.ts` writes 「——」 without surrounding spaces because the pair
 * is meant to fill two full-width cells, and SEPARATORS above already knows it as a ja/zh form.
 *
 * Measured over the shipped tables: ALL 851 entries of JA_STAEDTE produce a title carrying
 * 「——」, so every Japanese city title was two units narrower in the model than on the page —
 * 新ひだか町（北海道）… measured 49 of 49 and rendered like 51.
 *
 * THE OBVIOUS CORRECTION IS THE WRONG ONE. Counting U+2014 as wide everywhere would re-measure
 * every Latin title that uses " — " as its separator — thousands of them, across 34 locales —
 * and re-clamp titles that render perfectly well today. So the width follows the SCRIPT CONTEXT,
 * and the rule is anchored locally rather than on the whole string: a run of em dashes is
 * full-width when the character on either side of the RUN is itself always-wide. That makes
 * 「の天気——今日」 four units for the pair and leaves " — " at one, and it is stable under the
 * slicing `clampTitle` does, because the cut points are the separators themselves.
 *
 * The run, not the single dash, is the unit for a reason the tables show: Vietnamese prose in
 * `beach-desc-overrides` and `surfspot-wind-locales` writes 「mịn——loại」 — a doubled em dash in a
 * purely Latin string. Neither side of that run is wide, so it stays at one unit each; a rule
 * that read "part of a 「——」 pair" alone would have widened Vietnamese descriptions too.
 */
export function titleWidth(s: string): number {
  const cps = Array.from(s, (ch) => ch.codePointAt(0)!);
  let w = 0;
  for (let i = 0; i < cps.length; i++) {
    if (alwaysWide(cps[i]!)) { w += 2; continue; }
    if (cps[i] !== EM_DASH) { w += 1; continue; }
    // Walk the whole run of em dashes, then judge it by the characters flanking the run.
    let end = i;
    while (end + 1 < cps.length && cps[end + 1] === EM_DASH) end++;
    const links = i > 0 ? cps[i - 1]! : undefined;
    const rechts = end + 1 < cps.length ? cps[end + 1]! : undefined;
    const imCjkSatz = (links !== undefined && alwaysWide(links)) || (rechts !== undefined && alwaysWide(rechts));
    w += (end - i + 1) * (imCjkSatz ? 2 : 1);
    i = end;
  }
  return w;
}

/**
 * The separators the title templates use between head and descriptive tail.
 *
 * ": " earns its place here: the airport title reads "Flughafen {airport} ({iata}): Wetter &
 * Flugkategorie" in German and the same shape in nl/sv/da/nb/is. Without the colon those titles
 * had NO recognised separator, so the clamp returned them untouched however long the airport
 * name was — measured live 01.09.2026, "Bella Bella (Campbell Island) Airport (ZEL) …" at 82
 * characters. A title whose separator this list does not know is not shortened at all.
 *
 * "：" is U+FF1A, the FULL-WIDTH colon, and it is a separate entry because it is a separate
 * character: Japanese and Chinese set a heading's subtitle with it and never with the half-width
 * ": " above, so a list that knows only the Latin form knows no ja/zh separator at all. It is
 * safe to treat as structural precisely because it is full-width — it cannot turn up inside a
 * Latin place name the way a bare "-" or "–" can, and adding either of those would cut straight
 * through "São Paulo/Guarulhos–Governor André Franco Montoro".
 */
// "——" is the Japanese 2連ダーシ and the Chinese 破折号, written WITHOUT surrounding spaces — the
// house form the typography guard already enforces in those two languages. It was missing here,
// so a ja or zh title whose only break is that dash had no cut point at all and came back
// untouched: measured over the shipped tables, 52 of 128 ja/zh metaTitle templates, among them
// every /best-weather/<country> page in Japanese (69–83 units against a budget of 62).
// It sits LAST so the spaced forms still win where a title carries both.
export const SEPARATORS = [" — ", " – ", " · ", " - ", ": ", "：", "——"];
/**
 * Where a descriptive tail may be cut short — list boundaries, never mid-phrase.
 *
 * The list was Latin- and Japanese-only, and a tail whose separators it does not recognise is not
 * shortened but DROPPED ENTIRELY (`best` stays empty → the head is returned alone). Arabic and
 * Persian punctuate lists with U+060C, so the /ar and /fa homepages shipped a <title> of exactly
 * "Weathervio" — brand, no keywords — until this line learned their comma. Any script added to
 * SEO_LANGS needs its list separator here, or its titles silently collapse to the head.
 *
 * The same hole, one language family over: it knew "und" and "y" but not the conjunction of any
 * other Romance language. When the airport titles were rewritten entity-first (02.09.2026), fr/it/
 * pt/ro/ca suddenly HAD a separator to cut at — and lost their whole tail at the first cut,
 * because nothing in here matched "et"/"e"/"și"/"i". /fr/airport-weather/fra read "Aéroport
 * Frankfurt Main (FRA)": entity and code intact, not one descriptive keyword left. Spanish
 * survived on " y " alone, which is exactly how narrow the escape was.
 *
 * A stray match costs nothing — the loop keeps the LONGEST prefix that fits, so an extra break
 * point can only ever give a better cut, never a wrong one. That is why the list is now simply
 * "the word for AND in every language the site ships", rather than the handful someone happened
 * to need. Measured with a medium-length airport name after the entity-first rewrite: 19 of 34
 * languages kept a keyword, 10 still lost the whole tail, 5 needed no cut at all. The ten were
 * ru uk cs sk sl bg lt lv fa tr — nothing about them is unusual, they were simply never asked.
 */
/**
 * Does the last word before a break repeat as the first word after it?
 *
 * Punctuation has to come off both sides first: in "duas cidades lado a lado, mês a mês" the word
 * after the first break is "lado," with the comma attached, and a raw comparison would miss it.
 */
const WORD = /[\p{L}\p{N}]+/gu;
function sameWordAcross(before: string, after: string): boolean {
  const b = (before.match(WORD) ?? []).pop()?.toLowerCase();
  const a = (after.match(WORD) ?? [])[0]?.toLowerCase();
  return !!b && b === a;
}

const TAIL_BREAKS = [
  ", ", " & ", "、", "、", "，", "・", "، ", " · ",
  " und ", " y ", " et ", " e ", " i ", " și ", " και ", " en ", " och ", " og ", " ja ", " és ",
  " и ", " та ", " a ", " in ", " ir ", " un ", " و", " ve ",
];

/**
 * Clamp one title body (the part BEFORE Next appends " — Weathervio").
 *
 * Returns the input unchanged when it fits, or when it has no separator to cut at — a title
 * that is one long phrase is left to Google's own ellipsis rather than butchered here.
 *
 * `keep` is the one token the title cannot lose: the IATA code, the city slug, whatever makes
 * this page not the other 8,605. Pass it whenever the caller knows it.
 *
 * ── Why `keep` exists ─────────────────────────────────────────────────────────────────────
 *
 * "Everything before the first separator is entity + intent" is a rule about the TEMPLATE, and
 * eleven languages write the template the other way round — intent first, entity after the
 * colon: pl "Pogoda i kategoria lotu: lotnisko {airport} ({iata})". Cutting at the first
 * separator then keeps the half that says nothing.
 *
 * Measured over all 8,606 airports on 02.09.2026: lv, lt and sl lost the IATA code on 100 % of
 * pages, hr on 99.3 %, uk on 96 %, ru and sk on 79 %, cs on 69 %, bg/et/pl on 60 % — about
 * 78,000 pages whose <title> was a generic phrase with no place in it. Every Latvian airport
 * page carried the SAME eight words. That is a duplicate-title problem at scale, and it looked
 * like nothing because each title was, on its own, a perfectly good sentence.
 *
 * The fix belongs here rather than in eleven translations: a template that puts the entity last
 * is not wrong, it is just a different word order, and the next vertical would rediscover this.
 */
export function clampTitle(title: string, max = TITLE_BODY_BUDGET, keepArg?: string): string {
  const s = title.trim();
  if (titleWidth(s) <= max) return s;

  // A `keep` that is not in this title cannot be protected — and must not stop the clamp.
  //
  // Since entityOf() derives the entity from the variables an accessor already holds, it can hand
  // over a value the TEMPLATE never interpolated: `best.metaTitle` takes {country} while the call
  // also carries a {city}, and the city wins the most-specific-first order. Without this line
  // `carries()` was false at every separator, the search fell through to trimTailKeeping, that
  // found no `keep` either, and the title came back UNCLAMPED — 584 of them, over budget with a
  // droppable tail, caught by per-place-title-length.test.ts the first time it ran.
  const keep = keepArg && s.includes(keepArg) ? keepArg : undefined;

  // The first separator whose HEAD still carries `keep` — normally the first one, because the
  // entity usually leads. Where it does not, cutting there would drop the only distinguishing
  // token, so the search walks on to the next separator instead.
  let cut = -1;
  let sepLen = 0;
  const carries = (upTo: number) => !keep || s.slice(0, upTo).includes(keep);
  // …and the head must say something BESIDES the entity. A title clamped to "Berlin" alone is
  // exactly as useless as one clamped to "Forecast confidence" alone, and worse in one way: every
  // city in that language then ships the identical <title>. Six templates did this — cs/sk/bg/sl
  // confidence.metaTitle and bg/uk windenergy.metaTitle, all written "{city} – <intent>: <tail>",
  // where the first separator sits immediately after the place.
  //
  // The later cut must still FIT, and that condition is not decoration: the first version of this
  // rule preferred an informative head unconditionally, rescued those six titles and pushed TEN
  // others past the budget with a droppable tail still in them — caught by
  // per-place-title-length.test.ts, the same guard that caught the `keep` regression. A rule that
  // trades six bare titles for ten over-long ones is not an improvement.
  const informative = (upTo: number) =>
    (!keep || s.slice(0, upTo).trim() !== keep.trim()) && titleWidth(s.slice(0, upTo)) <= max;
  for (const pass of [true, false]) {
    for (const sep of SEPARATORS) {
      let i = s.indexOf(sep);
      while (i > 0) {
        // First pass demands an informative head that fits; the second accepts any that carries
        // `keep`, so a title with no better cut is no worse off than before.
        if (carries(i) && (!pass || informative(i)) && (cut === -1 || i < cut)) {
          cut = i;
          sepLen = sep.length;
        }
        i = s.indexOf(sep, i + 1);
      }
    }
    if (cut !== -1) break;
  }
  // No separator leaves `keep` in the head: shorten from the END instead of dropping a half,
  // so the distinguishing token survives even in a title that is one long phrase.
  if (cut === -1) return keep ? trimTailKeeping(s, max, keep) : s;

  const head = s.slice(0, cut);

  // The second pass accepted a cut the first one rejected, and the only reason it could be
  // rejected is `informative()` — so the head we are about to return may be NOTHING BUT the
  // entity. Before settling for that, shorten the fuller title from the END instead: that keeps
  // the entity AND some of the words after it, and it is the same last-resort trim this function
  // already uses when no separator leaves `keep` in the head.
  //
  // Measured 26.09.2026 over the shipped tables: 4 (key, language) pairs land here — it/pt/el/bg
  // `best.metaTitle`, which are written entity-first ("{country}: <intent> — <tail>"). With a long
  // country name the informative head misses the budget by a single unit:
  //
  //   "Bosnia and Herzegovina: Melhor Tempo Neste Momento"                50, budget 49
  //   → shipped                "Bosnia and Herzegovina"                   22, no keyword left
  //   → with this end-trim     "Bosnia and Herzegovina: Melhor Tempo Neste"  42
  //
  // The bare form is also identical for every view built on the same country, which is how a
  // duplicate-title finding is manufactured out of a clamp. The condition is deliberately narrow:
  // it fires only when the head equals `keep`, so every title that clamps well today is untouched.
  const sep = s.slice(cut, cut + sepLen);
  const tail = s.slice(cut + sepLen);
  // ── DIE BREITE IST NICHT ADDITIV, ALSO WIRD DER GANZE STRING GEMESSEN (09.10.2026) ────────
  //
  // Hier stand `titleWidth(head) + titleWidth(sep)`, und unten `max - titleWidth(head) -
  // titleWidth(sep)` als `room`. Das setzt voraus, dass die Breite eines Strings die Summe der
  // Breiten seiner Teile ist — und seit `titleWidth` den Gedankenstrich nach dem SCHRIFTKONTEXT
  // rechnet, ist sie das nicht: 「——」 fuer sich allein hat keinen vollbreiten Nachbarn und misst
  // 2, im Satz 「…大気質——AQI」 misst dieselbe Folge 4.
  //
  // Die Summe lag damit um 2 zu niedrig, `room` um 2 zu hoch, und der Zweig mit dem Kommentar
  // „(unreachable in practice)" wurde erreichbar: er gab den Titel UNGEKUERZT zurueck. Gemessen
  // 09.10.2026 ueber die ausgelieferten Tabellen mit langen Ortsnamen: 14 (Schluessel, Sprache,
  // Ort)-Tripel in ja und zh kamen so mit 50 oder 51 Einheiten heraus, obwohl ein Schnitt am
  // 「——」 einen Kopf von 31 Einheiten gelassen haette —
  //
  //   ja aqi.metaTitle   「Bosconia (Cundinamarca)の大気質——AQI・PM2.5・花粉」   51
  //   zh uv.metaTitle    「Santo Domingo Oeste紫外线指数——防晒安全与7天预报」     50
  //
  // Ab hier wird gemessen, was wirklich zurueckgegeben werden KANN: der zusammengesetzte String,
  // nicht die Summe seiner Teile. Das ist nicht nur fuer den Gedankenstrich richtiger — jedes
  // Zeichen mit East_Asian_Width „Ambiguous" waere derselbe Fall.
  //
  // Head alone is already at or over budget: the tail can only make it worse.
  if (titleWidth(`${head}${sep}`) >= max) {
    // …but "at or over" hides two different states, and only one of them was handled. When the head
    // is OVER the budget rather than merely close to it, returning it unchanged means the clamp
    // reports success on a title that still overruns the SERP row — which is exactly what the
    // second pass produces: it accepts a cut whose informative head does not fit (the first pass
    // rejected it for that very reason), and this line then waved it through.
    //
    // Measured 26.09.2026 over the shipped tables with real long place names: 135 (key, language,
    // entity) triples came back over the 49-unit budget this way, e.g.
    //
    //   de best.metaTitle  "Bestes Wetter in Bosnia and Herzegovina gerade jetzt"   52
    //   fr best.metaTitle  "La meilleure météo en Bosnia and Herzegovina en ce moment" 57
    //
    // The end-trim already written for the no-separator case handles them: it cuts on a word
    // boundary and keeps the entity, giving 46 and 47. Only a head that is genuinely over budget
    // takes this branch, so a head that merely leaves no room for its tail is unchanged.
    if (keep && titleWidth(head) > max) {
      const trimmed = trimTailKeeping(head, max, keep);
      if (titleWidth(trimmed) <= max) return trimmed;
    }
    return keepOrTrim(head, s, max, keep);
  }

  // Keep the longest list-prefix of the tail that still fits. Gemessen wird der FERTIGE String,
  // nicht ein Restbudget aus einer Differenz — siehe den Block oben.
  const passt = (kandidat: string) => titleWidth(`${head}${sep}${kandidat}`) <= max;
  // Der ganze Schwanz passt: dann passt der ganze Titel, was Zeile 195 schon ausgeschlossen hat.
  // Die Zusicherung bleibt stehen, damit die Funktion fuer sich vollstaendig ist — aber jetzt
  // gegen DENSELBEN Maßstab wie der Rest, sodass sie nicht mehr aus einem Rundungsfehler heraus
  // erreichbar wird.
  if (passt(tail)) return s;
  let best = "";
  for (const brk of TAIL_BREAKS) {
    let idx = tail.indexOf(brk);
    while (idx > 0) {
      const candidate = tail.slice(0, idx);
      // A candidate ending in a hyphen is half a word. German, Dutch, the Nordic languages,
      // Finnish, Estonian and Hungarian write a coordinated compound with a SUSPENDED hyphen —
      // "Wellen- und Windvorhersage", "tuntuu kuin- ja …" — and the break this loop prefers is
      // exactly the point where the first conjunct is left as an orphaned prefix. Measured over
      // the shipped tables: 19 (template, language) pairs, among them /de/surf-spots, which
      // shipped the live title "Surfspots – Wellen-".
      if (/[-‐-―]$/.test(candidate)) {
        idx = tail.indexOf(brk, idx + 1);
        continue;
      }
      // A break with the SAME word on both sides sits INSIDE a fixed phrase, not between two list
      // items. TAIL_BREAKS is the word for "and" in twenty languages and is applied blind —
      // clampTitle never learns which language the title is in — so " a ", which is Czech and
      // Slovak for "and", lands in the middle of the Romance reduplications "mes a mes",
      // "mês a mês", "ciutat a ciutat", "lado a lado" and ships "… el tiempo mes".
      //
      // Counted over the 11.754 shipped titles that get clamped: 1.321 cut at a conjunction
      // foreign to their own language, but only these 36 (pt 15, es 11, ca 10) are damage. The
      // other 1.285 drop a trailing adjunct — French "… en direct", Italian "… in diretta" — which
      // is exactly what this loop is for, so the rule is written to catch the halved phrase alone.
      if (sameWordAcross(candidate, tail.slice(idx + brk.length))) {
        idx = tail.indexOf(brk, idx + 1);
        continue;
      }
      if (passt(candidate) && candidate.length > best.length) best = candidate;
      idx = tail.indexOf(brk, idx + 1);
    }
  }
  return keepOrTrim(best ? `${head}${sep}${best}` : head, s, max, keep);
}

/**
 * Last resort, applied to the FINISHED result: when everything above has left nothing but the
 * entity, shorten the full title from the end instead, so the reader gets the name AND some words.
 *
 * ── Why this runs here and not earlier ────────────────────────────────────────────────────────
 *
 * It first sat right after the cut was chosen, guarded by `head === keep`. That guard is true for
 * every ENTITY-FIRST template — "{city} — …" is the shape the house rule recommends and 54 shipped
 * templates already use it — so the rescue hijacked the normal path for all of them and they lost
 * the clean list cut they used to get:
 *
 *   before  "Málaga — índice al aire libre, senderismo"     cut at a list boundary
 *   after   "Málaga — índice al aire libre, senderismo y"   cut on a word boundary, "y" dangling
 *
 * Measured on the candidates for the Spanish rewrite, which is how it surfaced. Running it on the
 * finished string instead keeps the rescue for the case it was written for — a result that really
 * is the bare entity — and leaves every other title exactly as it was.
 */
function keepOrTrim(result: string, whole: string, max: number, keep?: string): string {
  if (!keep || result.trim() !== keep.trim()) return result;
  const trimmed = trimTailKeeping(whole, max, keep);
  return trimmed.trim() !== keep.trim() && titleWidth(trimmed) <= max ? trimmed : result;
}

/** True when `key` names a page title, i.e. the value should go through clampTitle. */
export function isTitleKey(key: string): boolean {
  return KIND_SUFFIXED.metaTitle.test(key);
}

/**
 * A locale table may carry VARIANTS of a title or description key, suffixed with what the page is
 * about — `metaTitle_mil` for an air base, `metaDesc_heli` for a heliport. They are titles and
 * descriptions like any other and must be clamped like any other.
 *
 * This is not hypothetical tidiness: the variants exist precisely because the category noun is
 * longer than the plain one ("Militärflugplatz" against "Flughafen"), so they are the strings
 * MOST likely to overrun the SERP line — and a `$`-anchored pattern silently exempted exactly
 * them. The suffix is restricted to lowercase letters so a real key ending in "…metaTitle" is
 * unaffected and no unrelated key is swept in.
 */
const KIND_SUFFIXED = {
  metaTitle: /metaTitle(_[a-z]+)?$/i,
  metaDesc: /metaDesc(ription)?(_[a-z]+)?$/i,
};

/**
 * Title keys whose value is the WHOLE <title>, because their route sets `title: { absolute }`
 * and Next therefore appends no " — Weathervio". Reserving the suffix width for a suffix that is
 * never added costs those pages 13 characters of SERP line for nothing.
 *
 * Measured live 30.08.2026: `home.metaTitle` is such a key (see app/(intl)/[lang]/page.tsx), and
 * at the 49-character body budget 30 of the 33 localized homepages shipped a clamped title.
 * A route that switches to/from `absolute` must be added to or removed from this set.
 */
const ABSOLUTE_TITLE_KEYS = new Set(["home.metaTitle"]);

/** The clamp budget for one title key — the full SERP width when the key carries its own brand. */
export function titleBudgetFor(key: string): number {
  return ABSOLUTE_TITLE_KEYS.has(key) ? TITLE_BUDGET : TITLE_BODY_BUDGET;
}

/** True when `key` names a meta description. */
export function isDescriptionKey(key: string): boolean {
  return KIND_SUFFIXED.metaDesc.test(key);
}

/**
 * Clamp a localized string when its KEY says it is a title or a meta description. Every per-view
 * locale accessor ends with this, so the rule lives in one place and a new vertical inherits it by
 * using the same key convention (`*.metaTitle` / `*.metaDesc`) rather than by anyone remembering
 * to opt in.
 *
 * The description side matters for the same reason and was missed the same way: `clampMeta` and
 * its 160-character budget exist and are well tested, but only the routes that build their
 * description through `composeMetaDesc` ever reached them. The rest went out raw — measured live
 * 25.08.2026: 19% of a 99-URL sample over 160 characters, /climate-risk/<city> at 246,
 * /climate/<city>/heat-risk at 241, /air-quality-history/<city> at 225. Everything past ~160 is
 * cut by Google mid-word anyway; cutting it here at a word boundary is strictly better.
 */
export function maybeClampTitle(key: string, value: string, keep?: string): string {
  if (isTitleKey(key)) return clampTitle(value, titleBudgetFor(key), keep);
  if (isDescriptionKey(key)) return clampMeta(value);
  return value;
}

/**
 * The value a title must not lose, picked out of the variables it was built from.
 *
 * `clampTitle` has always known how to protect an entity that sits behind the separator — it
 * walks on to the next separator whose head still carries `keep`, and failing that trims from the
 * end. Nothing fed it. Of the twelve accessors in this directory that call `maybeClampTitle`,
 * exactly ONE passed `keep` (airport-locales.ts, with the IATA code), and the other eleven left
 * the argument undefined — so every template written "{intent}: {place} — {enumeration}" lost its
 * place the moment the title ran long:
 *
 *   bg  ski.regionMetaTitle     → "Времето в ски курортите"   for EVERY region and country
 *   hu  summit.regionMetaTitle  → "A legjelentősebb hegyek itt"  — and it never says where
 *
 * Measured across the shipped tables: 25 templates in 6 keys and up to 12 languages are built
 * that way. That is also where several "duplicate title" findings come from — a hub that drops
 * its region is byte-identical to its sibling.
 *
 * Deriving the entity here rather than at the call sites is the same decision `ps()` already made
 * about clamping itself: doing it in one place is what makes it impossible to forget on the next
 * vertical. The order is most-specific-first, because a template carrying both {city} and
 * {country} is about the city.
 */
const ENTITY_VARS = ["city", "place", "name", "mountain", "spot", "beach", "resort",
                     "airport", "river", "region", "country"] as const;

export function entityOf(vars?: Record<string, string | number>): string | undefined {
  if (!vars) return undefined;
  for (const k of ENTITY_VARS) {
    const v = vars[k];
    // A one-character entity cannot usefully steer the clamp and risks matching anywhere.
    if (v != null && String(v).trim().length > 1) return String(v).trim();
  }
  return undefined;
}

/**
 * Shorten from the end while `keep` survives — the last resort when no separator leaves the
 * distinguishing token in the head. Cuts on a word boundary and adds no ellipsis: Google draws
 * its own, and a manual one would eat budget that a real word could use.
 */
function trimTailKeeping(s: string, max: number, keep: string): string {
  const at = s.indexOf(keep);
  if (at === -1) return s; // `keep` is not in this title at all — nothing to protect
  const mustEnd = at + keep.length;
  if (titleWidth(s.slice(0, mustEnd)) > max) return s; // cannot win; leave it to Google
  let end = s.length;
  while (end > mustEnd && titleWidth(s.slice(0, end)) > max) {
    const space = s.lastIndexOf(" ", end - 1);
    end = space > mustEnd ? space : mustEnd;
  }
  // Cutting on a word boundary leaves whatever punctuation preceded that boundary hanging at the
  // end of the SERP line — a separator or a list connector that now joins the title to nothing:
  //
  //   "Fernando de Noronha (Baía do Sancho) —"                     a dash with no tail
  //   "Santo Domingo Oeste — meteorología de incendios,"           a comma with no next item
  //   "Goa – betrouwbaarheid van de verwachting &"                 an ampersand with no second half
  //
  // Only PUNCTUATION is stripped, never a word: which trailing word is danglingly incomplete is a
  // question about a language, and this function is applied to all 34. "&" counts as punctuation
  // here because it is the list connector the templates use, not a word in any of them.
  let out = s.slice(0, end).replace(/[\s,;:&/|·\-‐-―]+$/u, "");
  // The token often sits inside brackets — "… (BCN)" — and cutting right after it left the
  // bracket hanging open in the SERP: "Аеропорт … (BCN". Close what the cut opened, taking the
  // real closer from the source when it is the next character rather than inventing one.
  // …and the same for the full-width pair, which zh and ja write around a CJK qualifier (see
  // parenthesize() in place-disambiguation.ts). Closing only the ASCII form would leave
  // "済南（山東省" hanging open in exactly the languages the wide bracket exists for.
  for (const [open, close] of [["(", ")"], ["（", "）"]] as const) {
    const opens = out.split(open).length - out.split(close).length;
    if (opens <= 0) continue;
    const after = s.slice(out.length).match(open === "(" ? /^\s*\)+/ : /^\s*）+/);
    out += after ? after[0].trimStart() : close.repeat(opens);
  }
  return out;
}

/** " — Weathervio", exactly as root-metadata.ts's title template appends it. */
const BRAND_SUFFIX = " — Weathervio";

/**
 * A FULL `<title>` for a page that opts out of the brand template — the brand is what gets cut,
 * not the page's own descriptive tail.
 *
 * WHY THIS EXISTS. `TITLE_BODY_BUDGET` is 49 because the template appends 13 characters of brand,
 * and `clampTitle` protects that brand by dropping the title's descriptive tail. On the
 * /weather-news rankings that trade is backwards, and measurably so: the native translators wrote
 * 10.601 whole-country titles with a median width of 52, so **6.717 of them (63 %) were over the
 * 49-unit body budget and shipped with the tail deleted** — `ثلوج جديدة في النرويج — أكثر البلدات
 * ثلوجًا مباشرةً` went out as `ثلوج جديدة في النرويج`, and `ar/snow-finland` lost a 30-unit tail to
 * come in ONE unit under budget. Greek lost it on 87 % of its titles, Portuguese on 84 %.
 *
 * The tail carries the words a searcher types ("die heißesten Städte", "the longest run without
 * rain"); the brand at the end of a SERP row does not. So this budgets the page's own text at the
 * FULL SERP width and appends the brand only when it still fits — nothing that fits today loses
 * its brand, and 5.427 titles get their translated half back.
 *
 * Callers must set it as `title: { absolute: … }`, otherwise Next appends the brand a second time.
 */
export function absoluteTitle(title: string): string {
  const body = fullWidthTitle(title);
  return titleWidth(body) <= TITLE_BODY_BUDGET ? `${body}${BRAND_SUFFIX}` : body;
}

/**
 * Der Titel fuer ein Feld, an das NIEMAND eine Marke anhaengt — `openGraph.title` und
 * `twitter.title`.
 *
 * Der 49er-Boden existiert allein, weil die Titelvorlage " — Weathervio" anfuegt. In den
 * Social-Feldern passiert das nicht: dort ist der Wert genau das, was ausgeliefert wird. Ihn
 * trotzdem auf 49 zu klammern zahlt eine Markensteuer, die in diesem Zusammenhang niemand
 * erhebt — und kostet dieselbe uebersetzte Haelfte, die der SERP-Titel gerade zurueckbekommen
 * hat. Deshalb die volle Breite, ohne Zusatz.
 */
export function fullWidthTitle(title: string): string {
  return clampTitle(title, TITLE_BUDGET);
}
