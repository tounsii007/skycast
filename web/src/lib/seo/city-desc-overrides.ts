// SERVER-ONLY hand-written city profiles for the primary /weather/<country>/<city> page — the
// `cities` family, the largest pool on the site. Mirrors beach-/ski-/surf-desc-overrides and
// exists for the same reason: the evergreen intro (city-climate-intro.ts) is TRUE for every city
// but built from a latitude band and a hash, so it can never say what makes one city's weather
// its own — the sea breeze that caps a Mediterranean afternoon, the plateau that puts a tropical
// capital into eternal spring, the monsoon that divides a year into two halves.
//
// This is the quality tier ABOVE the generated intro, not a replacement for it: the generator
// covers every indexable city with a true sentence, and these paragraphs give the cities people
// actually search by name — capitals, metropolises, islands and holiday destinations — a lead a
// person would write, built from facts that do not change between crawls (setting, relief,
// coast, what drives the seasons).
//
// Lookup falls back: exact lang → English ("en") → undefined (the caller keeps the generic
// intro). Imported only by the server component CityWeather and the two route metadata
// functions, so — like blurb-i18n — these strings never enter the client bundle.
//
// ── HOW A BATCH IS WRITTEN ──────────────────────────────────────────────────────────────────
//
// The rule from ski-desc-overrides.ts applies unchanged, and it was learnt the hard way there:
// write the English, have it adversarially fact-checked by a reviewer told to REFUTE, drop what
// cannot be stood behind (never substitute another precise claim), and only then translate —
// a wrong clause here is not one wrong page but thirty-four. Sentences about setting, relief,
// coast and the mechanism behind the seasons almost never fail; precise elevations, records,
// superlatives and dates fail often enough to matter, so they are avoided rather than checked.
//
// Two further rules, because this pool is large and the reader sees many of these pages:
//   • No two cities open the same way. The English of every batch is checked for repeated
//     openings (city-desc-overrides.test.ts), and each language is translated by a native
//     writer told to vary the sentence shape, not to mirror the English structure.
//   • Never repeat a number the page already prints. The tiles carry the live values; the
//     profile carries what the tiles cannot — why the numbers look the way they do here.
//   • NOTHING THAT AGREES MAY HANG OFF A BARE `{name}`. The placeholder is filled with the
//     localized name and never inflected, so a predicate that agrees with its subject is
//     agreeing with a gender the template cannot know. Bulgarian shipped `{name} е потънал`
//     (masculine) on Москва, `{name} е кацнал` on Найроби, and 42 more, repaired in v1.35.87.
//     Four shapes are safe and all four are already in the corpus: a head word before the
//     placeholder (`Градът {name} е построен`, Arabic `مدينة {name}`) — worth it only where it
//     carries TWO agreements at once, otherwise it becomes a tic; a finite present verb, which
//     in Slavic does not agree (`{name} лежи/leży/leží`); an attributive adjective, whose
//     gender comes from the noun it modifies (`{name} е пустинен град`); and a locative
//     preposition, which makes the placeholder an adverbial (`в {name} е горещо`, impersonal).
//     Two traps learnt while repairing it: turning the sentence around to escape the agreement
//     re-hosts any FRONTED phrase onto the new subject (`В западния край на равнината …,
//     {name} е притиснат` put the mountains at the west edge of the plain once the mountains
//     became the subject), and replacing a clitic with a concrete noun re-hosts whatever comes
//     after it (`го държи по-прохладен` → `държи въздуха по-прохладен` left the next clause
//     saying the air has a latitude). city-desc-placeholder-agreement.test.ts ratchets this per
//     language; it counts 22 languages, and German and Dutch are absent because their
//     predicative adjective does not inflect.
//
// Data lives in ./city-desc-overrides/batch-NN.ts, one file per campaign batch, so parallel
// sessions never edit the same file. Keys are `<cc>/<canonical slug>` in lower case — the slug
// half is the DB's canonical URL slug (a curated exonym for major cities: "munich", not
// "munchen"), verified against the live canonical before the batch is merged.

import { slugify } from "@/lib/slug";
import batch01 from "./city-desc-overrides/batch-01";
import batch02 from "./city-desc-overrides/batch-02";
import batch03 from "./city-desc-overrides/batch-03";
import batch04 from "./city-desc-overrides/batch-04";
import batch05 from "./city-desc-overrides/batch-05";
import batch06 from "./city-desc-overrides/batch-06";
import batch07 from "./city-desc-overrides/batch-07";
import batch08 from "./city-desc-overrides/batch-08";
import batch09 from "./city-desc-overrides/batch-09";
import batch10 from "./city-desc-overrides/batch-10";
import batch11 from "./city-desc-overrides/batch-11";
import batch12 from "./city-desc-overrides/batch-12";
import batch13 from "./city-desc-overrides/batch-13";
import batch14 from "./city-desc-overrides/batch-14";
import batch15 from "./city-desc-overrides/batch-15";
import batch16 from "./city-desc-overrides/batch-16";
import batch17 from "./city-desc-overrides/batch-17";
import batch18 from "./city-desc-overrides/batch-18";
import batch19 from "./city-desc-overrides/batch-19";
import batch20 from "./city-desc-overrides/batch-20";
import batch21 from "./city-desc-overrides/batch-21";
import batch22 from "./city-desc-overrides/batch-22";
import batch23 from "./city-desc-overrides/batch-23";
import batch25 from "./city-desc-overrides/batch-25";

export type CityDescMap = Record<string, string>;

// Every batch-NN.ts in ./city-desc-overrides MUST appear here — a file that is written but
// never imported is dead weight the tests cannot see. city-desc-overrides.test.ts asserts it.
const BATCHES: Array<Record<string, CityDescMap>> = [
  batch01, batch02, batch03, batch04, batch05, batch06, batch07, batch08, batch09,
  batch10, batch11, batch12, batch13, batch14, batch15, batch16, batch17, batch18,
  batch19, batch20, batch21, batch22, batch23, batch25,
];

const OVERRIDES: Record<string, CityDescMap> = Object.assign({}, ...BATCHES);

/** Place shape the lookup needs — a subset of `City` (lib/world-cities) plus the DB flags that
 *  ride on a resolved place. `shadowed` matters: a same-name twin inside the same country
 *  (Portland, Maine behind Portland, Oregon) shares the slug and must NEVER inherit the profile
 *  written for the primary city. */
export interface CityDescPlace {
  countryCode: string;
  name: string;
  slug?: string;
  shadowed?: boolean;
}

/** Candidate keys for a place, most specific first: the DB canonical slug, then slugify(name)
 *  for places that arrived without one (live-geocoded fallbacks). */
export function cityDescKeys(place: CityDescPlace): string[] {
  const cc = place.countryCode.toLowerCase();
  const keys: string[] = [];
  if (place.slug) keys.push(`${cc}/${place.slug.toLowerCase()}`);
  const bySlugify = `${cc}/${slugify(place.name)}`;
  if (!keys.includes(bySlugify)) keys.push(bySlugify);
  return keys;
}

/** Hand-written profile for a city, localized into `lang` (falls back to English, then
 *  undefined when the city has none). The {name} placeholder is filled with the
 *  already-localized city name. A shadowed same-name twin never gets the primary's text. */
export function cityDescOverride(place: CityDescPlace, lang: string, name: string): string | undefined {
  if (place.shadowed) return undefined;
  for (const key of cityDescKeys(place)) {
    const map = OVERRIDES[key];
    if (!map) continue;
    const tmpl = map[lang] ?? map.en;
    return tmpl ? tmpl.replace(/\{name\}/g, name) : undefined;
  }
  return undefined;
}

/** Keys that carry a hand-written profile — used by the coverage test. */
export const CITY_DESC_OVERRIDE_KEYS = Object.keys(OVERRIDES);

/** Heading above the profile card. Deliberately name-free ("City profile", not "About Berlin"):
 *  a heading that embeds the city name would need the name INFLECTED in a dozen languages
 *  (Russian prepositional, Finnish elative …), and the app only has the nominative. */
export const CITY_PROFILE_HEADING: Record<string, string> = {
  en: "City profile",
  de: "Stadtporträt",
  fr: "Portrait de la ville",
  es: "Perfil de la ciudad",
  it: "Profilo della città",
  pt: "Perfil da cidade",
  nl: "Stadsprofiel",
  pl: "Profil miasta",
  ru: "Портрет города",
  uk: "Портрет міста",
  ro: "Profilul orașului",
  el: "Προφίλ της πόλης",
  sk: "Profil mesta",
  sv: "Stadsprofil",
  fi: "Kaupungin profiili",
  nb: "Byprofil",
  bg: "Профил на града",
  hr: "Profil grada",
  lv: "Pilsētas profils",
  et: "Linna profiil",
  ca: "Perfil de la ciutat",
  is: "Borgarlýsing",
  tr: "Şehir profili",
  ar: "لمحة عن المدينة",
  cs: "Profil města",
  hu: "Városprofil",
  da: "Byprofil",
  sl: "Profil mesta",
  lt: "Miesto profilis",
  fa: "نمای شهر",
  ja: "都市プロフィール",
  zh: "城市概况",
  ko: "도시 프로필",
  vi: "Hồ sơ thành phố",
};

export function cityProfileHeading(lang: string): string {
  return CITY_PROFILE_HEADING[lang] ?? CITY_PROFILE_HEADING.en;
}
