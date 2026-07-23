import { slugify } from "@/lib/slug";

/**
 * Native/local city spellings → the slug the place store actually holds.
 *
 * The store keys cities under their ENGLISH exonym: Rome, Vienna, Prague, Munich, Geneva. A user
 * typing the local name therefore misses the real city entirely — and because resolution then
 * falls back to "most populous place with that slug", it lands on an unrelated hamlet that happens
 * to share the name. Measured before this map: 10 of 38 well-known native spellings resolved to
 * the WRONG COUNTRY — "Roma" reached Lesotho, "Wien" the United States, "Praha" Slovakia,
 * "Lisboa" Colombia, "Den Haag" South Africa.
 *
 * Only entries where the local name and the stored (English) name genuinely differ belong here;
 * anything the generic resolver already gets right is deliberately absent, so this list stays a
 * correction table rather than a second, drifting copy of the gazetteer. Keys are matched after
 * slugify(), so accents and case are already folded — "Genève", "geneve" and "GENÈVE" all hit the
 * same entry.
 */
const ALIASES: Record<string, string> = {
  // ── German ────────────────────────────────────────────────────────
  // Two spellings reach us for every umlaut city: the native one, whose umlaut slugify FOLDS
  // ("München" → munchen), and the ASCII transcription a user may type instead ("Muenchen" →
  // muenchen). Both must be keys — the folded form is the one that actually occurs in practice.
  // Note Cologne: the store holds it as "Köln", so the ASCII spelling points AT the native slug,
  // not away from it. Which direction is right is a property of the DATA, not of the language —
  // every entry here was checked against the store's actual populations.
  wien: "vienna",
  genf: "geneva",
  munchen: "munich",
  muenchen: "munich",
  nurnberg: "nuremberg",
  koeln: "koln", // the store holds Cologne under its GERMAN name
  nuernberg: "nuremberg",
  moskau: "moscow",
  bukarest: "bucharest",
  danzig: "gdansk",
  breslau: "wroclaw",
  peking: "beijing",
  // ── French ────────────────────────────────────────────────────────
  geneve: "geneva",
  bruxelles: "brussels",
  anvers: "antwerp",
  "la-haye": "the-hague",
  lisbonne: "lisbon",
  moscou: "moscow",
  vienne: "vienna",
  varsovie: "warsaw",
  copenhague: "copenhagen",
  athenes: "athens",
  // ── Dutch / Flemish ───────────────────────────────────────────────
  antwerpen: "antwerp",
  "den-haag": "the-hague",
  "s-gravenhage": "the-hague",
  brussel: "brussels",
  // ── Italian ───────────────────────────────────────────────────────
  roma: "rome",
  milano: "milan",
  napoli: "naples",
  torino: "turin",
  firenze: "florence",
  venezia: "venice",
  genova: "genoa",
  padova: "padua",
  // ── Iberian ───────────────────────────────────────────────────────
  lisboa: "lisbon",
  "la-coruna": "a-coruna",
  // ── Central & Eastern Europe ──────────────────────────────────────
  praha: "prague",
  warszawa: "warsaw",
  moskva: "moscow",
  "sankt-peterburg": "saint-petersburg",
  kiev: "kyiv",
  beograd: "belgrade",
  bucuresti: "bucharest",
  sofiya: "sofia",
  // ── Nordic ────────────────────────────────────────────────────────
  // "København" slugs to k-benhavn, not kobenhavn: ø is an atomic letter with no combining form,
  // so it falls through to the dash rule rather than folding to o. The mangled form is what the
  // resolver actually receives, so it has to be a key.
  "k-benhavn": "copenhagen",
  kobenhavn: "copenhagen",
  koebenhavn: "copenhagen",
  goteborg: "gothenburg",
  goeteborg: "gothenburg",
  helsingfors: "helsinki",
  // ── Greece ────────────────────────────────────────────────────────
  athina: "athens",
  athinai: "athens",
  // ── Beyond Europe ─────────────────────────────────────────────────
  "al-qahirah": "cairo",
  bombay: "mumbai",
  calcutta: "kolkata",
  madras: "chennai",
  "ciudad-de-mexico": "mexico-city",
};

/**
 * Map a typed query to the slug the store holds, or return the plain slug unchanged.
 *
 * Callers should try this FIRST and fall back to the raw slug, so a query the map doesn't know
 * still goes through normal resolution.
 */
export function searchAliasSlug(query: string): string {
  const slug = slugify(query);
  return ALIASES[slug] ?? slug;
}

/** Does the map rewrite this query? Exposed for tests and diagnostics. */
export function hasSearchAlias(query: string): boolean {
  const slug = slugify(query);
  return slug in ALIASES && ALIASES[slug] !== slug;
}

export const SEARCH_ALIASES = ALIASES;
