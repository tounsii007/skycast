/**
 * SUCHBEGRIFFE fuer Ortsbilder (§7).
 *
 * "Suche NICHT nur nach dem Ortsnamen" ist keine Stilfrage. Ein blosses "Marburg" bei Pexels
 * liefert Portraits von Menschen, die Marburg heissen, Nahaufnahmen und Textgrafiken; ein
 * blosses "Springfield" liefert irgendeine der vierzig Springfields. Ort + Land + ein Begriff,
 * der die BILDART benennt, ist der Unterschied zwischen einem Stadtbild und einem Zufallstreffer.
 *
 * Die Begriffe stehen in ENGLISCH, in jeder Sprachfassung der Seite. Das ist Absicht und keine
 * vergessene Lokalisierung: Pexels und Commons verschlagworten englisch, und ein deutscher
 * Besucher soll dasselbe Foto von Marburg sehen wie ein japanischer. Der einzige Text, der beim
 * Besucher ankommt, ist die Quellenangabe — und die ist lokalisiert.
 *
 * Reihenfolge = Praeferenz. Der Resolver probiert von vorn und hoert auf, sobald ein Begriff
 * genug brauchbare Kandidaten liefert — jede weitere Anfrage kostet aus einem Kontingent von
 * 200 Anfragen je Stunde (Pexels, gemessen an der Doku am 20.09.2026).
 */
import type { ImageRequest, PlaceHint } from "./types";

/** Ab hier lohnt sich "skyline" — darunter gibt es keine. */
const SKYLINE_MIN_POP = 400_000;
/** Ab hier ist es eine Stadt mit Altstadt/Zentrum, darunter ein Dorf. */
const TOWN_MIN_POP = 15_000;

/** GeoNames-Codes, die einen Verwaltungssitz meinen — die haben fast immer ein Ortsbild. */
const SEAT_CODES = new Set(["PPLC", "PPLA", "PPLA2"]);

/**
 * Die Bildarten je Ortstyp, beste zuerst.
 *
 * `hint` schlaegt die Einwohnerzahl: die Strandseite weiss von ihrem Ort mehr als das
 * Einwohnerregister. Ohne Hinweis entscheidet die Groesse.
 */
function descriptors(req: ImageRequest): string[] {
  const hinted = HINT_DESCRIPTORS[req.hint as PlaceHint];
  if (hinted) return hinted;

  const pop = req.population ?? 0;
  const seat = req.featureCode ? SEAT_CODES.has(req.featureCode) : false;

  if (pop >= SKYLINE_MIN_POP) return ["skyline", "city", "cityscape", "old town"];
  // Ein Verwaltungssitz ohne gemeldete Einwohnerzahl (GeoNames fuehrt fuer ~12.000 Kreisstaedte
  // keine) ist KEIN Dorf — er faellt sonst in den untersten Zweig und bekaeme "village".
  if (pop >= TOWN_MIN_POP || seat) return ["old town", "city", "town", "skyline"];
  return ["village", "town", "landscape", "countryside"];
}

const HINT_DESCRIPTORS: Record<PlaceHint, string[]> = {
  beach: ["beach", "coast", "seaside", "shore"],
  coast: ["coast", "harbour", "seaside", "town"],
  mountain: ["mountains", "peak", "alpine landscape", "valley"],
  ski: ["ski resort", "mountains", "winter landscape", "alpine"],
  island: ["island", "coast", "aerial", "landscape"],
  desert: ["desert", "dunes", "landscape", "oasis"],
  lake: ["lake", "waterfront", "landscape", "town"],
};

/**
 * Die Suchbegriffe fuer einen Ort, beste zuerst.
 *
 * Der Landesname steht IMMER dabei. Er ist der einzige Unterschied zwischen den vierzig
 * Springfields, den drei Tripolis und den zwei Friedbergs — und Pexels kennt keine
 * Koordinaten, ueber die es sie sonst trennen koennte.
 */
export function searchQueries(req: ImageRequest): string[] {
  const place = req.name.trim();
  const country = req.country.trim();
  if (!place) return [];

  const base = country ? `${place} ${country}` : place;
  const out = descriptors(req).map((d) => `${base} ${d}`);

  // Der nackte "Ort Land" als LETZTER Versuch, nicht als erster: er trifft breiter und
  // schlechter, ist aber besser als gar nichts, wenn keiner der Bildart-Begriffe traegt.
  out.push(base);

  // Bei einer Region im Datensatz noch ein Versuch mit ihr statt dem Land — das hilft genau
  // dort, wo das Land zu gross ist, um zu unterscheiden ("Springfield Illinois" statt
  // "Springfield United States"). Nur wenn die Region nicht ohnehin wie der Ort heisst
  // (Stadtstaaten: "Berlin Berlin" sucht nichts Besseres als "Berlin Germany").
  const region = req.region?.trim();
  if (region && region.toLowerCase() !== place.toLowerCase()) {
    out.push(`${place} ${region}`);
  }

  // Dubletten raus, Reihenfolge behalten.
  return [...new Set(out)];
}

/**
 * Woerter, die im Titel eines Kandidaten gegen ihn sprechen (§9).
 *
 * Bewusst englisch und bewusst kurz: das ist ein Sieb, kein Urteil. Ein Foto, das "portrait"
 * im Titel traegt, ist mit hoher Wahrscheinlichkeit kein Stadtbild; ein Foto ohne Titel ist
 * nicht automatisch schlecht.
 */
export const TITLE_PENALTIES = [
  "portrait",
  "woman",
  "man ",
  "people",
  "selfie",
  "model",
  "closeup",
  "close-up",
  "macro",
  "logo",
  "collage",
  "illustration",
  "drawing",
  "sketch",
  "vector",
  "clipart",
  "text",
  "banner",
  "mockup",
  "wallpaper",
  "food",
  "dish",
  "interior",
  "indoor",
] as const;

/** Woerter, die FUER einen Kandidaten sprechen. */
export const TITLE_BONUSES = [
  "skyline",
  "cityscape",
  "aerial",
  "panorama",
  "old town",
  "landmark",
  "cathedral",
  "castle",
  "bridge",
  "harbour",
  "harbor",
  "square",
  "landscape",
  "coast",
  "mountain",
] as const;
