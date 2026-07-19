// Pure theme resolution for the event-weather hero image. Every event page gets a decorative
// animated SVG hero (see EventScene.tsx) the way Oktoberfest does; this module picks WHICH
// scene from the event's kind. It's pure data/string logic (no imports) so the server page can
// compute the theme and hand it to the client view without pulling any client/scene code.
//
// A theme can be set explicitly on an event (registry `theme` field); otherwise it's inferred
// from the event name + schema type, so the ~90 existing events light up without a per-event
// edit. Keep the inference cheap and deterministic.

export type EventTheme =
  | "festival" // generic street/city festival — bunting, confetti, a marquee
  | "carnival" // carnival/Mardi Gras — masks + confetti
  | "music" // music festival / concert — stage + floating notes
  | "christmas" // Christmas market — snowy stalls
  | "newyear" // New Year's Eve — night fireworks
  | "winter" // snow/ice festival, winter sport — snowfall + peaks
  | "motorsport" // Formula 1 / racing — chequered flag + speed lines
  | "cycling" // Tour de France etc. — road + spinning wheel
  | "running" // marathon — road + finish arch
  | "racket" // tennis — court + bouncing ball
  | "water" // beach / regatta / marine — sun + waves
  | "balloon" // hot-air-balloon fiesta — drifting balloons
  | "lantern" // lantern / light festival — floating lanterns at dusk
  | "flower" // flower / bloom festival — petals
  | "fire" // bonfire / fire festival — embers at night
  | "stadium" // football / big multi-sport tournament — pitch, stands, floodlights
  | "default"; // sun + clouds + a banner

/** Themes rendered against a night sky (drives the EventScene palette + star field). */
export const NIGHT_THEMES: ReadonlySet<EventTheme> = new Set<EventTheme>(["newyear", "lantern", "fire"]);

/** Per-theme accent hex — the server-side source of truth for the themed OG card (and any
 *  other pure/server code). Kept in sync with the hub card icons. */
export const THEME_ACCENT: Record<EventTheme, string> = {
  festival: "#ff7ea8", carnival: "#fbbf24", music: "#f472b6", christmas: "#e11d48",
  newyear: "#ffd24a", winter: "#38bdf8", motorsport: "#ef4444", cycling: "#facc15",
  running: "#f97316", racket: "#84cc16", water: "#22b8cf", balloon: "#ef4444",
  lantern: "#ffb54a", flower: "#fb7185", fire: "#fb923c", stadium: "#22c55e", default: "#5b9bff",
};

// Keyword → theme table, scanned against the lower-cased event name. First match wins, so
// order from most specific to most generic.
const NAME_RULES: Array<[RegExp, EventTheme]> = [
  // Cycling before motorsport so "Amstel Gold Race" isn't caught by a bare "race".
  [/tour de|tour of|cycl|giro|vuelta|roubaix|flanders|san.?remo|li[eè]ge|bastogne|strade bianche|amstel|dauphin|paris.?nice|\buci\b|peloton|bike|velo|gran fondo/i, "cycling"],
  [/formula|grand prix|\bf1\b|motogp|\bnascar\b|rally|\b500\b|le mans|24 hours|superbike|indycar|bathurst|pikes peak|goodwood|isle of man tt|daytona|n[üu]rburgring/i, "motorsport"],
  [/marathon|\brun\b|10k|half.?marathon/i, "running"],
  // Football / big multi-sport tournaments → a stadium scene. "copa américa" (not bare
  // "copa", which would catch "Réveillon de Copacabana").
  [/world cup|olympic|commonwealth games|\beuro ?\d|\bcup\b|super bowl|champions league|europa league|conference league|nations league|gold cup|asian cup|afcon|copa am[ée]rica/i, "stadium"],
  [/wimbledon|tennis|roland garros|garros|australian open|us open|\bopen\b(?!.*air)|masters\b|\batp\b|\bwta\b|indian wells|monte.?carlo|davis cup|billie jean/i, "racket"],
  [/carnival|carnaval|karneval|mardi gras|fasching|fastnacht/i, "carnival"],
  [/christmas|christkindl|weihnacht|advent|noël|navidad/i, "christmas"],
  [/new year|silvester|hogmanay|nochevieja|réveillon|nye\b/i, "newyear"],
  [/snow|ice|winter|harbin|sapporo|ski\b/i, "winter"],
  [/balloon|fiesta.*balloon|montgolfi/i, "balloon"],
  [/lantern|light festival|diwali|loy krathong|yi peng|obon/i, "lantern"],
  [/fire|bonfire|beltane|walpurgis|up helly|las fallas|fallas/i, "fire"],
  [/flower|bloom|cherry|sakura|tulip|rose parade|jazz.*tulip/i, "flower"],
  [/beach|surf|regatta|sail|marine|sea\b|coast|mud\b/i, "water"],
  [/tomorrowland|coachella|glastonbury|music|jazz|sound|sonar|fringe|philharmon|concert|matsuri/i, "music"],
];

/**
 * Resolve the hero theme for an event. An explicit `theme` always wins; otherwise infer from
 * the name (keyword table) with the schema `eventType` as the fallback — a sporting event with
 * no keyword hit lands on a neutral "default", a festival on "festival".
 */
export function resolveEventTheme(
  name: string,
  eventType: "Festival" | "SportsEvent",
  explicit?: EventTheme,
): EventTheme {
  if (explicit) return explicit;
  for (const [re, theme] of NAME_RULES) if (re.test(name)) return theme;
  return eventType === "Festival" ? "festival" : "default";
}

// ── Genre-specific "why the weather matters" key ─────────────────────────────────────────────
// The event body's intro line is a shared i18n template; picking a genre-specific variant makes
// two same-city, same-season events read differently. Music events branch by sub-genre inferred
// from the (English) name + blurb; sports/festivals keep their category key. Returns an ev.* key
// that resolves through the app's t() (all variants are translated in all 35 locales).
export function mattersKeyFor(
  category: "sports" | "music" | "festivals",
  _theme: EventTheme,
  name: string,
  blurb: string,
): string {
  if (category === "sports") return "ev.mattersSports";
  if (category === "festivals") return "ev.mattersFestivals";
  const s = `${name} ${blurb}`.toLowerCase();
  if (/\bjazz\b/.test(s)) return "ev.mattersJazz";
  if (/classical|symphon|philharmon|orchestr|\bopera\b|opern|chamber|klassik|baroque|choir|choral/.test(s)) return "ev.mattersClassical";
  if (/electronic|techno|trance|\bhouse\b|\bedm\b|\brave\b|hardstyle|\bdj\b|dance music|electro|dubstep|dance-music/.test(s)) return "ev.mattersElectronic";
  if (/\brock\b|\bmetal\b|\bpunk\b|hardcore|\bindie\b/.test(s)) return "ev.mattersRock";
  if (/\bfolk\b|world music|world-music|traditional|malouf|andalus|gnawa|diwan|chamam|folklore|\bworld\b|roots/.test(s)) return "ev.mattersFolk";
  return "ev.mattersMusic";
}
