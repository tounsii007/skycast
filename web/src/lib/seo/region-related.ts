// Shared builder for the "related hubs" cross-link block at the foot of a region sub-hub (events,
// mountains, beaches). Given the vertical's own country- and continent-hub inventories, it produces
// three lists — neighbouring-country hubs (non-European hubs only), European country hubs, and
// continent hubs — with the current hub excluded from its own lists. Pure/dependency-light so both
// the server region helpers and the client hub components can import the types.
import { countrySlugFromCode } from "@/lib/slug";
import { countryName } from "./place-format";
import { continentOf } from "@/lib/continents";
import { landNeighbors } from "@/lib/geo/country-borders";

/** A country hub cross-link; the view localizes `name` after mount (Intl ICU hydration guard). */
export interface RelatedCountryLink {
  cc: string;
  slug: string;
  name: string; // canonical English country name; the view localizes it after mount
  count: number;
}
/** A continent hub cross-link; the view builds the label from `key`. */
export interface RelatedContinentLink {
  key: string;
  slug: string;
  count: number;
}
/** Three cross-link lists shown at the foot of a region sub-hub (internal linking / SEO). */
export interface RelatedHubs {
  neighbors: RelatedCountryLink[];
  european: RelatedCountryLink[];
  /**
   * Die Laender-Hubs DIESES Kontinents — leer, solange ein Aufrufer keine Zuordnung mitgibt.
   *
   * Befund vom 04.10.2026 auf /de/beach-weather/continent/asia: die einzigen Laenderlinks der
   * Asien-Seite waren Spanien, Griechenland, Italien, Portugal, Kroatien und Frankreich, unter
   * der Ueberschrift „Strände in europäischen Ländern". Dieselben sechs auf Afrika und Amerika.
   * `european` wird ohne Blick auf `ctx.continentKey` gebaut, also stand auf jeder Kontinentseite
   * dieselbe europaeische Liste — und die Laender-Hubs des eigenen Kontinents (Thailand,
   * Indonesien, Philippinen …) bekamen von ihrer eigenen Kontinentseite keinen Link.
   *
   * Additiv, nicht ersetzend: `european` bleibt, wie es war. Die vier anderen Vertikalen teilen
   * sich diesen Bauteil, und eine stille Umstellung ihrer Verlinkung gehoerte nicht in einen
   * Strand-Auftrag.
   */
  sameContinent: RelatedCountryLink[];
  continents: RelatedContinentLink[];
}

export function buildRelatedHubs(opts: {
  /** Every country that has a hub in this vertical, with its item count. */
  countryHubs: Array<{ cc: string; count: number }>;
  /** Every continent that has a hub in this vertical (key + URL slug + count). */
  continentHubs: Array<{ key: string; slug: string; count: number }>;
  /** The current hub, so it is excluded from its own lists. */
  ctx: { countryCc?: string; continentKey?: string };
  /**
   * Der Kontinentschluessel eines Landes — in der Einteilung der VERTIKALEN, nicht in der von
   * `lib/continents`. Die beiden sind nicht deckungsgleich (Tuerkei, Russland, Zypern, Mexiko),
   * und ein Land unter „Asien" zu listen, dessen Straende in der Europa-Liste gezaehlt werden,
   * waere derselbe Fehler eine Ebene tiefer. Fehlt die Zuordnung, bleibt `sameContinent` leer.
   */
  continentKeyOfCc?: (cc: string) => string | null;
}): RelatedHubs {
  const { countryHubs, continentHubs, ctx } = opts;
  const countByCc = new Map(countryHubs.map((c) => [c.cc, c.count]));
  const countryLink = (cc: string): RelatedCountryLink => ({
    cc,
    slug: countrySlugFromCode(cc),
    name: countryName(cc),
    count: countByCc.get(cc) ?? 0,
  });

  const continents = continentHubs
    .filter((c) => c.key !== ctx.continentKey)
    .sort((a, b) => b.count - a.count);

  const european = countryHubs
    .filter((c) => c.cc !== ctx.countryCc && continentOf(c.cc) === "Europe")
    .sort((a, b) => b.count - a.count)
    .map((c) => countryLink(c.cc));

  let neighbors: RelatedCountryLink[] = [];
  if (ctx.countryCc && continentOf(ctx.countryCc) !== "Europe") {
    const nb = new Set(landNeighbors(ctx.countryCc));
    neighbors = countryHubs
      .filter((c) => nb.has(c.cc))
      .sort((a, b) => b.count - a.count)
      .map((c) => countryLink(c.cc));
  }
  const keyOf = opts.continentKeyOfCc;
  const sameContinent =
    ctx.continentKey && keyOf
      ? countryHubs
          .filter((c) => c.cc !== ctx.countryCc && keyOf(c.cc) === ctx.continentKey)
          .sort((a, b) => b.count - a.count)
          .map((c) => countryLink(c.cc))
      : [];

  return { neighbors, european, sameContinent, continents };
}
