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
  continents: RelatedContinentLink[];
}

export function buildRelatedHubs(opts: {
  /** Every country that has a hub in this vertical, with its item count. */
  countryHubs: Array<{ cc: string; count: number }>;
  /** Every continent that has a hub in this vertical (key + URL slug + count). */
  continentHubs: Array<{ key: string; slug: string; count: number }>;
  /** The current hub, so it is excluded from its own lists. */
  ctx: { countryCc?: string; continentKey?: string };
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
  return { neighbors, european, continents };
}
