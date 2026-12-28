// Schema.org JSON-LD builders for the SEO weather pages. Emitted into a
// <script type="application/ld+json"> so Google can surface breadcrumb + FAQ rich
// results and understand the place. Only valid schema.org types are used
// (there is no schema.org/WeatherForecast — the live conditions live in the FAQ
// answers + the page body instead).
import { SITE_URL, SITE_NAME, SITE_CONTACT_EMAIL, SITE_SAME_AS } from "@/lib/site";
import type { City } from "@/lib/world-cities";
import { countryName, countrySlug, cityPath } from "./place-format";
import { viewPath, type PlaceLike } from "./view-path";
import { SEO_LANGS, LANGUAGE_CLAIM } from "./i18n-seo";

/**
 * The ONE path a per-city vertical publishes for itself: the canonical URL of the RESOLVED place
 * in `view`, carrying the page's language prefix. `null` when that place has no publishable URL
 * in this view (see lib/seo/view-path.ts for every reason).
 *
 * It lives here because every consumer of the value is a crawl instruction the page emits about
 * itself: the BreadcrumbList leaf, the WebPage `@id`/`url`, the Dataset `url`, and the sibling
 * links to the same place's other verticals. Those all have to name ONE URL, and until now each
 * built its own from `slug.join("/")` — the REQUEST segments. Measured live 2026-08-29 on
 * /de/uv-index/turkey/elmal: rung 2 of the breadcrumb pointed at .../weather/turkiye/elmali
 * (built from the resolved place) while rung 3 pointed at .../uv-index/turkey/elmal (built from
 * the request), i.e. two identities for one place inside a single BreadcrumbList — and the
 * country segment drifts the same way on 30 countries, not just on migrated glyph slugs.
 *
 * Call it ONCE per view per render and reuse the result; it is pure and synchronous, reads only
 * fields of the already-resolved place, and does no I/O.
 */
export function viewPagePath(view: string, place: PlaceLike, prefix = ""): string | null {
  const p = viewPath(view, place);
  return p === null ? null : `${prefix}${p}`;
}

/**
 * Site-wide identity graph — emitted ONCE in the root layout. The Organization is
 * the brand's entity home (enables a knowledge panel + the logo in rich results);
 * the WebSite carries a SearchAction so Google can render the sitelinks search box
 * (→ /search?q=…). The two nodes are @id-linked so they reference one entity.
 */
export function siteIdentityLd(): object[] {
  return [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      "@id": `${SITE_URL}/#org`,
      name: SITE_NAME,
      url: SITE_URL,
      // Complete ImageObject (dimensions) — Google recommends width/height on the
      // logo so it can use it in rich results / the knowledge panel.
      logo: { "@type": "ImageObject", url: `${SITE_URL}/pwa-icon.svg`, width: 512, height: 512 },
      // Contact channel (E-E-A-T + knowledge-panel signal). Uses the real, env-
      // overridable support address; availableLanguage follows the reviewed release manifest.
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "customer support",
        email: SITE_CONTACT_EMAIL,
        // The full set the UI/SEO actually serves (en + every SEO language), so the
        // availableLanguage claim matches the "N languages" description below.
        availableLanguage: ["en", ...SEO_LANGS],
      },
      // Verified brand profiles — the strongest Knowledge-Panel lever. Emitted ONLY
      // when NEXT_PUBLIC_SITE_SAMEAS is configured, so no profile is ever invented.
      ...(SITE_SAME_AS.length ? { sameAs: SITE_SAME_AS } : {}),
      // Entity description + topical authority signals (knowsAbout) — help Google build
      // the brand's knowledge entity and understand the site's subject expertise (E-E-A-T).
      description:
        `Weathervio is a fast, accurate weather platform — live forecasts, radar, air quality, pollen, climate records and side-by-side city comparisons for over a million places worldwide, in ${LANGUAGE_CLAIM}. Data from Open-Meteo and MET Norway.`,
      slogan: "Modern weather intelligence for every place on Earth",
      knowsAbout: [
        "Weather forecasting",
        "Meteorology",
        "Climate data",
        "Air quality",
        "Pollen forecast",
        "Severe weather",
        "Weather radar",
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: SITE_NAME,
      publisher: { "@id": `${SITE_URL}/#org` },
      potentialAction: {
        "@type": "SearchAction",
        target: { "@type": "EntryPoint", urlTemplate: `${SITE_URL}/search?q={search_term_string}` },
        "query-input": "required name=search_term_string",
      },
    },
  ];
}

/** Localized crumb labels for {@link breadcrumbLd}. The English defaults stand in only when a
 *  caller has none — every /<lang>/ page passes its own, because a breadcrumb rung that reads
 *  "Home > Germany > Hesse" under a `lang="de"` document both contradicts the VISIBLE trail
 *  (which is fully localized) and is what Google renders as the SERP crumb path. */
export interface CrumbLabels {
  home?: string;
  country?: string;
  region?: string;
  city?: string;
}

export function breadcrumbLd(city: City, prefix = "", labels?: CrumbLabels): object {
  const items: object[] = [
    { "@type": "ListItem", position: 1, name: labels?.home ?? "Home", item: `${SITE_URL}${prefix || ""}` },
    { "@type": "ListItem", position: 2, name: labels?.country ?? countryName(city.countryCode), item: `${SITE_URL}${prefix}/country/${countrySlug(city.countryCode)}` },
  ];
  // Region tier — inserted ONLY when the region hub is reachable/indexable (≥10 cities, no slug
  // collision), so the breadcrumb never links a noindex region. Mirrors the visible HTML breadcrumb
  // in CityWeather. position stays sequential (items.length + 1) whether or not the region appears.
  if (city.region && city.regionName && city.regionHubIndexable) {
    items.push({ "@type": "ListItem", position: items.length + 1, name: labels?.region ?? city.regionName, item: `${SITE_URL}${prefix}/weather/${countrySlug(city.countryCode)}/${city.region}` });
  }
  items.push({ "@type": "ListItem", position: items.length + 1, name: labels?.city ?? city.name, item: `${SITE_URL}${prefix}${cityPath(city)}` });
  return { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: items };
}

export function countryBreadcrumbLd(countryCode: string, prefix = "", labels?: Pick<CrumbLabels, "home" | "country">): object {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: labels?.home ?? "Home", item: `${SITE_URL}${prefix || ""}` },
      { "@type": "ListItem", position: 2, name: labels?.country ?? countryName(countryCode), item: `${SITE_URL}${prefix}/country/${countrySlug(countryCode)}` },
    ],
  };
}

export function countryLd(countryCode: string, prefix = "", localizedName?: string): object {
  // "Wetter Tschechien" in the <title>, `Country.name: "Czechia"` in the graph below it. Same
  // mismatch as placeLd, on the page whose ONLY subject is the country.
  const en = countryName(countryCode);
  const name = localizedName || en;
  return {
    "@context": "https://schema.org",
    "@type": "Country",
    name,
    ...(name !== en ? { alternateName: en } : {}),
    url: `${SITE_URL}${prefix}/country/${countrySlug(countryCode)}`,
  };
}

/**
 * Per-page WebPage node — carries the freshness (dateModified) + publisher/isPartOf
 * links into the brand entity graph (#website/#org from the root layout). Added to the
 * live data pages (weather/AQI/pollen) so each URL advertises when it was last updated
 * and who publishes it (an E-E-A-T + Helpful-Content signal at 1.15M-page scale).
 */
export function webPageLd(opts: {
  path: string;
  name: string;
  dateModified?: string;
  inLanguage?: string;
  /** CSS selectors of the read-aloud-worthy nodes (headline + lead) → voice-search eligibility. */
  speakable?: string[];
  /** Optional page description (the localized meta description) → carried on the WebPage node. */
  description?: string;
  /** The page's primary image (the per-city OG card) → ties the card to the page entity.
   *  A bare URL keeps the minimal ImageObject; the object form emits a COMPLETE ImageObject
   *  (localized caption + intrinsic width/height) so Google can use the card in image-rich
   *  results without the page shipping a render-blocking raster (CWV-first: no visible hero). */
  primaryImage?: string | { url: string; caption?: string; width?: number; height?: number };
}): object {
  const img = opts.primaryImage;
  const imageObj =
    typeof img === "string"
      ? { "@type": "ImageObject", url: img }
      : img
        ? {
            "@type": "ImageObject",
            url: img.url,
            ...(img.caption ? { caption: img.caption, name: img.caption } : {}),
            ...(img.width ? { width: img.width } : {}),
            ...(img.height ? { height: img.height } : {}),
          }
        : null;
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${SITE_URL}${opts.path}#webpage`,
    url: `${SITE_URL}${opts.path}`,
    name: opts.name,
    isPartOf: { "@id": `${SITE_URL}/#website` },
    publisher: { "@id": `${SITE_URL}/#org` },
    ...(opts.description ? { description: opts.description } : {}),
    ...(opts.dateModified ? { dateModified: opts.dateModified } : {}),
    ...(opts.inLanguage ? { inLanguage: opts.inLanguage } : {}),
    ...(imageObj ? { primaryImageOfPage: imageObj } : {}),
    ...(opts.speakable && opts.speakable.length
      ? { speakable: { "@type": "SpeakableSpecification", cssSelector: opts.speakable } }
      : {}),
  };
}

/** schema.org CollectionPage — for a hub/directory that collects many entries (the
 *  compare hub, vertical indexes). Pair with an itemListLd of the collected URLs. */
export function collectionPageLd(opts: { path: string; name: string; description: string; inLanguage?: string }): object {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${SITE_URL}${opts.path}#webpage`,
    url: `${SITE_URL}${opts.path}`,
    name: opts.name,
    description: opts.description,
    isPartOf: { "@id": `${SITE_URL}/#website` },
    publisher: { "@id": `${SITE_URL}/#org` },
    ...(opts.inLanguage ? { inLanguage: opts.inLanguage } : {}),
  };
}

/** Generic geo Place node for non-city leaf pages (beach / ski / event venue). Unlike
 *  placeLd it takes an explicit canonical path + schema.org @type, so the URL points at
 *  the leaf page itself rather than a /weather city path. */
export function geoPlaceLd(opts: {
  /** Der LOKALISIERTE Landesname, vom Server-Aufrufer gereicht. Ohne ihn bleibt er englisch. */
  countryLabel?: string;
  type?: string | string[];
  name: string;
  path: string;
  lat: number;
  lon: number;
  countryCode: string;
  description?: string;
  /** Emit TouristAttraction-flavour fields (free public access) — set for open-air leaf places
   *  like beaches so they qualify as visitor attractions in structured data. */
  touristAttraction?: boolean;
  /** e.g. "Beachgoers", "Surfers" — the audience the attraction is aimed at. */
  touristType?: string;
}): object {
  return {
    "@context": "https://schema.org",
    "@type": opts.type ?? "Place",
    name: opts.name,
    ...(opts.description ? { description: opts.description } : {}),
    url: `${SITE_URL}${opts.path}`,
    geo: { "@type": "GeoCoordinates", latitude: opts.lat, longitude: opts.lon },
    address: { "@type": "PostalAddress", addressCountry: opts.countryCode },
    // Derselbe Bruch wie in placeLd: das Land stand englisch in einem Knoten, dessen Seite
    // es uebersetzt zeigt. `lang` ist optional, damit eine Aufrufstelle ohne Sprache genau
    // das Alte liefert statt zu brechen.
    containedInPlace: { "@type": "Country", name: opts.countryLabel || countryName(opts.countryCode) },
    ...(opts.touristAttraction ? { isAccessibleForFree: true, publicAccess: true } : {}),
    ...(opts.touristType ? { touristType: opts.touristType } : {}),
  };
}

/**
 * The city entity. `lang` decides which name it claims — and it has to, because the breadcrumb
 * two nodes over has been localized all along.
 *
 * Measured live before the change, /de/weather/austria/vienna emitted
 * `BreadcrumbList` … "Wien" next to `City.name: "Vienna"`, `containedInPlace: "Austria"`, under a
 * <title> reading "Wetter Wien". Structured data is read as a claim about the page, so the two
 * nodes contradicted each other on every one of the 34 twins.
 *
 * `city.name` is not even reliably English: it is whatever the store holds, so Munich ships as
 * "München" — and that German string was going out on the FRENCH and JAPANESE pages too.
 *
 * The stored name stays as `alternateName`, which is what keeps one entity findable across the
 * twins (the same reason airportLd keeps its canonical `name`). Here the localized form CAN take
 * `name`: a city needs no category word, so "Wien" is simply what the place is called in German —
 * unlike an airport, where the localized proper name alone would name the city, not the field.
 */
/**
 * Fertig LOKALISIERTE Ortsnamen, die der Server-Aufrufer hereinreicht.
 *
 * Warum nicht einfach `lang` und die Uebersetzung hier drin: diese Datei wird von fuenf
 * `"use client"`-Hubs importiert (BeachRegionHub, BestTimeRegionHub, EventsHubView,
 * MountainRegionHub, SkiRegionHub). Ein Import von `place-i18n` zoege dessen Exonym-Tabellen —
 * 1,44 MB Quelltext — in deren Browser-Buendel. Genau das ist hier einmal passiert und musste
 * zurueckgebaut werden; ld-client-safety.guard.test.ts haelt es jetzt fest.
 */
export interface PlaceLabels {
  /** Der Ortsname in der Seitensprache, z. B. „Wien" statt „Vienna". */
  city?: string;
  /** Der Landesname in der Seitensprache, z. B. „Oesterreich" statt „Austria". */
  country?: string;
  /**
   * `null` unterdrueckt `alternateName` ausdruecklich.
   *
   * Normalerweise ist der Bestandsname die andere Schreibweise DESSELBEN Ortes („Himeji“ zu 姫路),
   * und als `alternateName` haelt er die Entitaet ueber die 34 Sprachfassungen zusammen. Es gibt
   * aber Seiten, deren Bestandsname einen ANDEREN Ort benennt: GeoNames fuehrt 八代市 als
   * „Honmachi“ (本町, ein Viertel) und 清水町 als „Fushimi“. Dort waere das Feld eine
   * strukturierte Falschaussage in genau dem Feld, das Google zur Entitaetszusammenfuehrung
   * liest. `undefined` laesst alles wie bisher — nur der Aufrufer, der es WEISS, setzt `null`.
   */
  alternateName?: null;
}

export function placeLd(city: City, prefix = "", loc?: PlaceLabels): object {
  const name = loc?.city || city.name;
  const country = countryName(city.countryCode);
  return {
    "@context": "https://schema.org",
    "@type": "City",
    name,
    ...(loc?.alternateName === null || name === city.name ? {} : { alternateName: city.name }),
    url: `${SITE_URL}${prefix}${cityPath(city)}`,
    geo: { "@type": "GeoCoordinates", latitude: city.lat, longitude: city.lon },
    address: { "@type": "PostalAddress", addressCountry: city.countryCode },
    containedInPlace: { "@type": "Country", name: loc?.country || country },
  };
}

interface AirportLike {
  iata: string;
  name: string;
  countryCode: string;
  lat: number;
  lon: number;
  kind?: "mil" | "mixed" | "heli" | "sea" | "closed";
  officialName?: string;
}

/** The airport trail. `prefix` matters as much as the labels: without it every /<lang>/ twin
 *  pointed its rungs at the ENGLISH home/country/airport pages, i.e. away from its own canonical. */
export function airportBreadcrumbLd(
  a: AirportLike,
  prefix = "",
  labels?: Pick<CrumbLabels, "home" | "country">,
  localizedName?: string,
): object {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: labels?.home ?? "Home", item: `${SITE_URL}${prefix || ""}` },
      { "@type": "ListItem", position: 2, name: labels?.country ?? countryName(a.countryCode), item: `${SITE_URL}${prefix}/country/${countrySlug(a.countryCode)}` },
      // Name + IATA code: a proper noun plus an ISO code reads correctly in every language,
      // where "… Airport" left an English word in the middle of a localized trail.
      //
      // The proper noun itself has to be the localized one, though. Rungs 1 and 2 above take
      // their labels from the page, so a hardcoded `a.name` made THIS node say "Home → Germany"
      // in German and "Munich" in English within the same trail — the one rung a reader compares
      // against the visible breadcrumb.
      { "@type": "ListItem", position: 3, name: `${localizedName || a.name} (${a.iata})`, item: `${SITE_URL}${prefix}/airport-weather/${a.iata.toLowerCase()}` },
    ],
  };
}

/** The English category word for the structured-data name. Not localized on purpose: this node
 *  describes the ENTITY, and every language twin emits the same one — a search engine matching
 *  QIZ across 34 pages must see one name, not 34. */
const LD_NOUN: Record<string, string> = {
  mil: "Air Base",
  heli: "Heliport",
  sea: "Seaplane Base",
};

/**
 * @param localizedName the airport's proper name AS THE PAGE RENDERS IT — the same string the
 *   heading interpolates. Omitted or equal to the English one, nothing is emitted.
 */
export function airportLd(a: AirportLike, localizedName?: string): object {
  // `name: "${a.name} Airport"` was hardcoded, so QIZ told Google "Bizerte Sidi Ahmed Airport"
  // in machine-readable form on all 34 twins — a plainer false statement than the heading ever
  // made, because structured data is read as a claim about the entity itself.
  const name = a.officialName ?? `${a.name} ${LD_NOUN[a.kind ?? ""] ?? "Airport"}`;
  // schema.org has no air-base or heliport type. Airport is right for a civil field and for a
  // joint one you can fly to; for the rest, the honest parent is Place — and iataCode is an
  // Airport property, so it moves to a generic identifier there rather than being invented onto
  // a type that does not define it.
  const isAirport = a.kind === undefined || a.kind === "mixed" || a.kind === "closed";
  return {
    "@context": "https://schema.org",
    "@type": isAirport ? "Airport" : "Place",
    name,
    // The German page reads "Flughafen München" everywhere a human looks, while this node said
    // "Munich Airport" — structured data is supposed to describe what the page shows, and a
    // reader comparing the two sees a contradiction.
    //
    // It is `alternateName` and not `name` for the reason the LD_NOUN comment above states: the
    // node describes the ENTITY, and 34 twins claiming 34 different names is worse than one
    // English name. The localized form belongs here, where schema.org puts exactly this — a
    // further name the same thing is known by.
    //
    // Why not a fully localized `name`: there is no verifiable source for one. The category word
    // ("Flughafen", "Havalimanı", "空港") exists ONLY inside sentence templates, and deriving it
    // from the h1 was measured and does not work — 30 of 33 languages yield a fragment carrying
    // the word for weather ("Wetter des Flughafens {airport}", "Meteorologia de l'aeroport
    // {airport}"), and ja/zh write the brackets full-width so the split misses entirely. The
    // localized PROPER name alone would be worse still: "München" names the city, not the field.
    ...(localizedName && localizedName !== a.name ? { alternateName: localizedName } : {}),
    ...(isAirport
      ? { iataCode: a.iata }
      : { identifier: { "@type": "PropertyValue", propertyID: "IATA", value: a.iata } }),
    address: { "@type": "PostalAddress", addressCountry: a.countryCode },
    geo: { "@type": "GeoCoordinates", latitude: a.lat, longitude: a.lon },
    url: `${SITE_URL}/airport-weather/${a.iata.toLowerCase()}`,
  };
}

/**
 * How many ListItems an ItemList actually spells out.
 *
 * `numberOfItems` still reports the TRUE total — schema.org treats itemListElement as a possibly
 * partial listing, so a capped list stays honest and valid. What the cap removes is bulk that buys
 * nothing: none of these lists feeds a rich result (they are plain link directories), every entry
 * is already a crawlable <a> in the page, and the markup is pure duplication of it.
 *
 * The cost of not capping, measured on /beach-weather on 31.08.2026: its 2.405-entry ItemList was
 * 282 KB as <script type="ld+json"> and another 316 KB escaped a second time inside the Next
 * flight payload (a server-rendered script tag is serialised into it as well). 599 KB — a fifth of
 * a 2,97 MB page — for a list of links the page already contains. That page was the only URL in
 * the crawl over the 2 MB ceiling at which AI crawlers truncate.
 *
 * 100 is chosen to stay clearly inside every "top N" reading of such a list while cutting the tail.
 */
const ITEM_LIST_MAX = 100;

export function itemListLd(
  name: string,
  items: Array<{ name: string; url: string }>,
  prefix = "",
  order?: "Ascending" | "Descending" | "Unordered",
): object {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    numberOfItems: items.length,
    ...(order ? { itemListOrder: `https://schema.org/ItemListOrder${order}` } : {}),
    itemListElement: items.slice(0, ITEM_LIST_MAX).map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      url: `${SITE_URL}${prefix}${it.url}`,
    })),
  };
}

/** Combined ItemList + BreadcrumbList JSON-LD string for a vertical's regional sub-hub
 *  (beach/ski/surf/mountains country|continent). The trail is Home → vertical hub → region,
 *  and the region's entities become a crawlable ItemList. All urls are relative and already
 *  carry any /<lang> prefix; itemListLd/trailLd resolve them against SITE_URL. */
export function regionHubLd(opts: {
  homeLabel: string;
  homeUrl: string;
  hubLabel: string;
  hubUrl: string;
  regionName: string;
  /** The region hub's own URL. Optional — when omitted the final breadcrumb crumb is emitted
   *  without an `item` (valid: the last crumb is the current page), so a caller that doesn't
   *  know its own slug (a client hub) can still emit a correct trail. */
  regionUrl?: string;
  listName: string;
  items: Array<{ name: string; url: string }>;
  /** Optional on-page FAQ. When present it is emitted as a third FAQPage node so the
   *  region hub answers its own questions in structured data, not only in the DOM. */
  faqs?: Array<{ q: string; a: string }>;
}): string {
  const abs = (u: string) => (u.startsWith("http") ? u : `${SITE_URL}${u}`);
  const crumbs: Array<{ name: string; url?: string }> = [
    { name: opts.homeLabel, url: opts.homeUrl },
    { name: opts.hubLabel, url: opts.hubUrl },
    { name: opts.regionName, ...(opts.regionUrl ? { url: opts.regionUrl } : {}) },
  ];
  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      ...(c.url ? { item: abs(c.url) } : {}),
    })),
  };
  const faq = opts.faqs?.length ? [faqLd(opts.faqs)] : [];
  return jsonLdScript([breadcrumb, itemListLd(opts.listName, opts.items), ...faq]);
}

/** Generic BreadcrumbList from an explicit trail. Each url is relative ("/x") and
 *  resolved against SITE_URL (or absolute if it already starts with http).
 *
 *  A crumb may carry NO url (absent, or the `null` viewPagePath answers when the place has no
 *  publishable URL in this view) — then no `item` is emitted. Google allows that on the LAST
 *  crumb, which is the current page; regionHubLd's trail already relies on the same rule. It is
 *  the honest leaf: a rung with a name and no link beats a rung linking the requested slug while
 *  the rung above it names the resolved place. Do NOT drop the url on a non-last crumb — that is
 *  GSC's "Field 'item' is missing (in 'itemListElement')". */
export function trailLd(items: Array<{ name: string; url?: string | null }>): object {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      ...(it.url == null ? {} : { item: it.url.startsWith("http") ? it.url : `${SITE_URL}${it.url}` }),
    })),
  };
}

/** Google rejects a Dataset whose `description` is shorter than this ("Ungültige Stringlänge in
 *  Feld description") — 50 characters, counted as characters, not words. */
const DATASET_DESC_MIN = 50;

/**
 * A Dataset description that clears Google's 50-character floor, extended ONLY with facts the
 * node already carries.
 *
 * The floor is a character count, so a language that writes the same sentence in fewer characters
 * hits it while every other language sails past. GSC, 27.08.2026: exactly one invalid Dataset on
 * the whole site — /zh/forecast-confidence/china/jianning, whose description is 45 characters of
 * Chinese ("株洲（中国）的预报有多可靠？…") where the English twin runs to about 180. Nothing is wrong
 * with the sentence; CJK simply says it in fewer glyphs, and ja/ko sit just as close to the edge.
 * Fixing the one string would leave the class open, so the floor is enforced where every caller
 * passes through.
 *
 * What gets appended is the dataset's own metadata — the place it covers, the period, then the
 * measured variables — all of them already localized by the caller and all of them true of the
 * page. No new prose, so no 34-language table to keep in step; if even that is not enough (no
 * place, no period, no variables) the description stays as it is rather than gaining filler.
 */
function datasetDescription(description: string, facts: Array<string | undefined>): string {
  let out = description.trim();
  for (const f of facts) {
    if ([...out].length >= DATASET_DESC_MIN) break;
    const fact = f?.trim();
    if (fact && !out.includes(fact)) out += ` · ${fact}`;
  }
  return out;
}

/**
 * schema.org Dataset — for pages that ARE a structured dataset: climate normals
 * (monthly temperature/precipitation series) and national weather extremes. Makes
 * them eligible for Google Dataset Search and models the data honestly. Linked back
 * into the brand entity graph (publisher/creator → #org).
 */
export function datasetLd(opts: {
  name: string;
  description: string;
  path: string;
  temporalCoverage?: string;
  spatialPlace?: string;
  variables?: string[];
  dateModified?: string;
  license?: string;
  /** BCP-47 of the page this dataset is described ON. Its absence was not cosmetic: the node
   *  carried English prose under a `lang="ja-JP"` document and said nothing about which of the
   *  two it meant, so Dataset Search had no way to tell the 34 twins apart. */
  inLanguage?: string;
}): object {
  return {
    "@context": "https://schema.org",
    "@type": "Dataset",
    name: opts.name,
    description: datasetDescription(opts.description, [opts.spatialPlace, opts.temporalCoverage, ...(opts.variables ?? [])]),
    url: `${SITE_URL}${opts.path}`,
    ...(opts.temporalCoverage ? { temporalCoverage: opts.temporalCoverage } : {}),
    ...(opts.spatialPlace ? { spatialCoverage: { "@type": "Place", name: opts.spatialPlace } } : {}),
    ...(opts.variables && opts.variables.length ? { variableMeasured: opts.variables } : {}),
    ...(opts.dateModified ? { dateModified: opts.dateModified } : {}),
    ...(opts.inLanguage ? { inLanguage: opts.inLanguage } : {}),
    // Google's Dataset validator rejects isPartOf → WebSite ("Invalid object type
    // for field isPartOf"): on a Dataset that field must point at a Collection/Dataset.
    // includedInDataCatalog (→ DataCatalog) is Google's recommended catalog link and
    // keeps the brand tie without the schema violation.
    includedInDataCatalog: { "@type": "DataCatalog", name: SITE_NAME, url: SITE_URL },
    creator: { "@id": `${SITE_URL}/#org` },
    publisher: { "@id": `${SITE_URL}/#org` },
    // GSC "Missing field 'license'": license is a recommended Dataset property. Our
    // series are compiled from open sources (Open-Meteo, Copernicus ERA5/GloFAS), all
    // attribution-only reuse — CC BY 4.0 models that honestly. Must be a URL, not text.
    license: opts.license ?? "https://creativecommons.org/licenses/by/4.0/",
    isAccessibleForFree: true,
  };
}

/**
 * Generic schema.org Event (Festival / SportsEvent / …) for the curated event-weather pages.
 * Carries the CURRENT edition's real start/end dates so Google understands the page is about
 * a specific, dated occurrence — and flips `eventStatus` to Postponed/Cancelled-agnostic
 * Scheduled by default. The location is the host city (name + geo); no fixed street venue is
 * required, which suits touring/multi-city events better than the Festival helper.
 */
export function eventLd(opts: {
  name: string;
  type: "Festival" | "SportsEvent" | "Event";
  path: string;
  startDate: string; // ISO date
  endDate: string; // ISO date
  description: string;
  city: string;
  countryCode: string;
  lat: number;
  lon: number;
  image?: string;
}): object {
  return {
    "@context": "https://schema.org",
    "@type": opts.type,
    name: opts.name,
    startDate: opts.startDate,
    endDate: opts.endDate,
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    description: opts.description,
    url: `${SITE_URL}${opts.path}`,
    ...(opts.image ? { image: opts.image } : {}),
    location: {
      "@type": "Place",
      name: opts.city,
      address: { "@type": "PostalAddress", addressLocality: opts.city, addressCountry: opts.countryCode },
      geo: { "@type": "GeoCoordinates", latitude: opts.lat, longitude: opts.lon },
    },
  };
}

/**
 * A single CONNECTED @graph for the curated /event-weather/<slug> pages. Instead of six
 * disconnected top-level nodes, it emits ONE graph whose entities reference each other by
 * @id, so Google reads a coherent statement rather than a pile of loose objects:
 *
 *   WebPage  ── about ──▶ Event      (the page is ABOUT the dated occurrence)
 *      │      ── mainEntity ──▶ Dataset   (its information core is the weather series)
 *      │      ── primaryImageOfPage ──▶ ImageObject
 *   Dataset  ── about ──▶ Event, ── spatialCoverage ──▶ Place
 *   Event    ── location ──▶ Place, ── image ──▶ ImageObject
 *
 * Design rules baked in:
 *  • @type stays Festival / SportsEvent — precise, and still Event-rich-result eligible. The
 *    generic `Event` would only lose specificity.
 *  • The Place is the HOST CITY (name = city), never the event's own name. A Festival is not a
 *    Place; the location Place and the Dataset's spatialCoverage are the SAME node by @id.
 *  • `performer` is always omitted: line-ups change yearly and we track none — fabricating one
 *    risks a manual action, so that non-critical Search-Console warning is left as-is (harmless).
 *  • `organizer` and `offers` are emitted ONLY from a curated, verifiable fact: `organizer` where
 *    events.ts names a stable organizing body, `offers` (a truthful price:0 Offer) where the event
 *    has curated free admission. Events without those facts omit the field — the warning stays,
 *    which is harmless — rather than inventing an organizer or a price.
 */

// ISO-4217 currency by ISO-3166 country, covering the countries of the curated free events (and a
// few neighbours). At price 0 the code is a formality, but it must be a real currency, not invented.
const COUNTRY_CURRENCY: Record<string, string> = {
  DE: "EUR", FR: "EUR", NL: "EUR", PT: "EUR", LU: "EUR", IT: "EUR", ES: "EUR", AT: "EUR", IE: "EUR",
  SE: "SEK", PL: "PLN", CH: "CHF", GB: "GBP", NO: "NOK", DK: "DKK",
  BR: "BRL", CL: "CLP", PE: "PEN", CO: "COP", EC: "USD", US: "USD", CA: "CAD", MX: "MXN",
  VN: "VND", TR: "TRY", JO: "JOD", MA: "MAD",
};
const currencyOf = (cc: string): string => COUNTRY_CURRENCY[cc?.toUpperCase()] ?? "EUR";

export function eventGraphLd(opts: {
  /** Der LOKALISIERTE Landesname, vom Server-Aufrufer gereicht. Ohne ihn bleibt er englisch. */
  countryLabel?: string;
  path: string;
  eventType: "Festival" | "SportsEvent" | "Event";
  eventName: string;
  startDate: string;
  endDate: string;
  eventDescription: string;
  /** The Place's `name`. For a city-only event this is the host CITY (never the event's name);
   *  for a fixed-venue event (Oktoberfest) it's the venue, e.g. "Theresienwiese". */
  placeName: string;
  /** The city the Place sits in → PostalAddress.addressLocality. Defaults to `placeName`
   *  (correct for the city-only case). For a venue, pass the host city separately. */
  addressLocality?: string;
  /** Fixed-venue street + postal code → a full PostalAddress. Omit for city-only events. */
  street?: string;
  postalCode?: string;
  /** A REAL organizer only (e.g. Oktoberfest → City of Munich). Never fabricated for generic
   *  events → omit and no `organizer` is emitted. */
  organizer?: string;
  /** Set true only where free admission is a verified fact (Oktoberfest entry is free). */
  isAccessibleForFree?: boolean;
  countryCode: string;
  lat: number;
  lon: number;
  image?: { url: string; width?: number; height?: number };
  webPageName: string;
  webPageDescription?: string;
  inLanguage?: string;
  dateModified: string;
  /** Breadcrumb crumbs; each url is relative ("/x") or "" for the site root (→ item=SITE_URL). */
  breadcrumb: Array<{ name: string; url: string }>;
  /** The per-day weather series, when present. Omitted → no Dataset node / mainEntity link. */
  dataset?: { name: string; description: string; temporalCoverage: string; variables: string[] };
  faqs: Array<{ q: string; a: string }>;
}): string {
  const base = `${SITE_URL}${opts.path}`;
  const id = (frag: string) => `${base}#${frag}`;
  const abs = (u: string) => (u.startsWith("http") ? u : `${SITE_URL}${u}`);

  const imageNode = opts.image
    ? {
        "@type": "ImageObject",
        "@id": id("primaryimage"),
        url: opts.image.url,
        contentUrl: opts.image.url,
        ...(opts.image.width ? { width: opts.image.width } : {}),
        ...(opts.image.height ? { height: opts.image.height } : {}),
      }
    : null;

  const placeNode = {
    "@type": "Place",
    "@id": id("place"),
    name: opts.placeName,
    address: {
      "@type": "PostalAddress",
      ...(opts.street ? { streetAddress: opts.street } : {}),
      ...(opts.postalCode ? { postalCode: opts.postalCode } : {}),
      addressLocality: opts.addressLocality ?? opts.placeName,
      addressCountry: opts.countryCode,
    },
    geo: { "@type": "GeoCoordinates", latitude: opts.lat, longitude: opts.lon },
    // Derselbe Bruch wie in placeLd: das Land stand englisch in einem Knoten, dessen Seite
    // es uebersetzt zeigt. `lang` ist optional, damit eine Aufrufstelle ohne Sprache genau
    // das Alte liefert statt zu brechen.
    containedInPlace: { "@type": "Country", name: opts.countryLabel || countryName(opts.countryCode) },
  };

  const eventNode = {
    "@type": opts.eventType,
    "@id": id("event"),
    name: opts.eventName,
    startDate: opts.startDate,
    endDate: opts.endDate,
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    description: opts.eventDescription,
    url: base,
    location: { "@id": id("place") },
    ...(imageNode ? { image: { "@id": id("primaryimage") } } : {}),
    ...(opts.organizer ? { organizer: { "@type": "Organization", name: opts.organizer } } : {}),
    // Free-admission events carry BOTH the flag and a truthful price:0 Offer — the latter clears
    // Google's non-critical "Field 'offers' is missing" warning without fabricating a price. Set
    // only where `free` is a curated fact (events.ts); ticketed events emit neither and the
    // warning stays (harmless). priceCurrency is a formality at price 0 but must be a real code.
    ...(opts.isAccessibleForFree
      ? {
          isAccessibleForFree: true,
          offers: {
            "@type": "Offer",
            price: "0",
            priceCurrency: currencyOf(opts.countryCode),
            availability: "https://schema.org/InStock",
            url: base,
          },
        }
      : {}),
  };

  const datasetNode = opts.dataset
    ? {
        "@type": "Dataset",
        "@id": id("weather"),
        name: opts.dataset.name,
        description: datasetDescription(opts.dataset.description, [opts.placeName, opts.dataset.temporalCoverage, ...(opts.dataset.variables ?? [])]),
        url: base,
        about: { "@id": id("event") },
        temporalCoverage: opts.dataset.temporalCoverage,
        spatialCoverage: { "@id": id("place") },
        variableMeasured: opts.dataset.variables,
        dateModified: opts.dateModified,
        includedInDataCatalog: { "@type": "DataCatalog", name: SITE_NAME, url: SITE_URL },
        creator: { "@id": `${SITE_URL}/#org` },
        publisher: { "@id": `${SITE_URL}/#org` },
        license: "https://creativecommons.org/licenses/by/4.0/",
        isAccessibleForFree: true,
      }
    : null;

  const webPageNode = {
    "@type": "WebPage",
    "@id": id("webpage"),
    url: base,
    name: opts.webPageName,
    ...(opts.webPageDescription ? { description: opts.webPageDescription } : {}),
    isPartOf: { "@id": `${SITE_URL}/#website` },
    publisher: { "@id": `${SITE_URL}/#org` },
    about: { "@id": id("event") },
    ...(datasetNode ? { mainEntity: { "@id": id("weather") } } : {}),
    ...(imageNode ? { primaryImageOfPage: { "@id": id("primaryimage") } } : {}),
    breadcrumb: { "@id": id("breadcrumb") },
    dateModified: opts.dateModified,
    ...(opts.inLanguage ? { inLanguage: opts.inLanguage } : {}),
  };

  const breadcrumbNode = {
    "@type": "BreadcrumbList",
    "@id": id("breadcrumb"),
    itemListElement: opts.breadcrumb.map((c, i, arr) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      // Google requires `item` on every crumb EXCEPT the last. A "" url means the site
      // root → resolve it to SITE_URL (abs("") === SITE_URL) rather than dropping `item`,
      // so a non-last "Home" crumb stays valid instead of triggering GSC's
      // "Field 'item' is missing (in 'itemListElement')".
      ...(c.url || i < arr.length - 1 ? { item: abs(c.url) } : {}),
    })),
  };

  const faqNode = opts.faqs.length
    ? {
        "@type": "FAQPage",
        "@id": id("faq"),
        isPartOf: { "@id": id("webpage") },
        mainEntity: opts.faqs.map(({ q, a }) => ({
          "@type": "Question",
          name: q,
          acceptedAnswer: { "@type": "Answer", text: a },
        })),
      }
    : null;

  const graph = [
    webPageNode,
    ...(datasetNode ? [datasetNode] : []),
    eventNode,
    placeNode,
    ...(imageNode ? [imageNode] : []),
    breadcrumbNode,
    ...(faqNode ? [faqNode] : []),
  ];
  return JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c");
}

/**
 * schema.org Festival (a subtype of Event) — for the dedicated Oktoberfest page. Carries
 * the real edition start/end dates, the fixed venue (with address + geo) and a short
 * description, so Google can show an event rich result / knowledge panel and understand the
 * page is about a specific, dated celebration rather than a generic weather page.
 */
export function festivalEventLd(opts: {
  name: string;
  path: string;
  startDate: string; // ISO date
  endDate: string; // ISO date
  description: string;
  venueName: string;
  street: string;
  postalCode: string;
  city: string;
  countryCode: string;
  lat: number;
  lon: number;
  image?: string;
}): object {
  return {
    "@context": "https://schema.org",
    "@type": "Festival",
    name: opts.name,
    startDate: opts.startDate,
    endDate: opts.endDate,
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    description: opts.description,
    url: `${SITE_URL}${opts.path}`,
    ...(opts.image ? { image: opts.image } : {}),
    location: {
      "@type": "Place",
      name: opts.venueName,
      address: {
        "@type": "PostalAddress",
        streetAddress: opts.street,
        postalCode: opts.postalCode,
        addressLocality: opts.city,
        addressCountry: opts.countryCode,
      },
      geo: { "@type": "GeoCoordinates", latitude: opts.lat, longitude: opts.lon },
    },
    organizer: { "@type": "Organization", name: `City of ${opts.city}` },
    isAccessibleForFree: true,
  };
}

/**
 * WebApplication node for the interactive TOOL pages (/pro board, /map, …). These
 * are apps, not articles, so a SoftwareApplication/WebApplication tells Google the
 * URL is a free browser tool (feature list + category), which suits its intent
 * better than a bare WebPage. Linked to the site Organization as its provider.
 */
export function softwareAppLd(opts: {
  name: string;
  description: string;
  path: string;
  /** Short feature bullets shown as featureList (e.g. the board's metric groups). */
  features?: string[];
  /** Honest last editorial-change date (ISO). Emitted as dateModified so the tool node
   *  carries a freshness signal instead of none — pass CONTENT_EPOCH, not the request time. */
  dateModified?: string;
  /** Language of the visible application description and feature names. */
  inLanguage?: string;
}): object {
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: opts.name,
    url: `${SITE_URL}${opts.path}`,
    description: opts.description,
    applicationCategory: "WeatherApplication",
    operatingSystem: "Any",
    browserRequirements: "Requires JavaScript.",
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    provider: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
    ...(opts.features && opts.features.length ? { featureList: opts.features } : {}),
    ...(opts.dateModified ? { dateModified: opts.dateModified } : {}),
    ...(opts.inLanguage ? { inLanguage: opts.inLanguage } : {}),
  };
}

export function faqLd(qas: Array<{ q: string; a: string }>): object {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: qas.map(({ q, a }) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: { "@type": "Answer", text: a },
    })),
  };
}

/** Serialize a list of JSON-LD objects for a <script> tag, escaping `<` so a
 *  value can never break out of the script element.
 *
 *  `null`/`undefined` entries are DROPPED, so a node that only exists when its URL does can be
 *  written inline — `path ? <the builder call> : null` — instead of re-indenting a ten-line builder
 *  call into a `...(cond ? [x] : [])` spread. That also costs less: ONE filter allocation for the
 *  whole page, where the spread form allocates a throw-away array per conditional node. */
export function jsonLdScript(blocks: Array<object | null | undefined>): string {
  return JSON.stringify(blocks.filter((b): b is object => b != null)).replace(/</g, "\\u003c");
}
