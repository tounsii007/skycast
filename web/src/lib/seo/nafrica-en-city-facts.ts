// ── NORTH AFRICA BEYOND THE MAGHREB, IN ENGLISH ONLY ───────────────────────────────────────
//
// Stable per-city facts — governorate or district, climate type, setting, named wind, sea — for
// Egypt, Libya, Mauritania and Western Sahara. This table feeds the `en` pages and nothing else.
//
// WHY ENGLISH AND NOT THE LOCAL LANGUAGE. Arabic is the language on the ground in all four, and
// `lang-country.ts` says so. But the English page here is not the machine-translated twin of a
// foreign place that `LOCALIZED_SECONDARY_MIN_POP` was written against: English is the
// UN-PREFIXED route, it already indexes from 50,000 (`cityDataRobots`), and — measured below —
// the demand behind it is real and largely foreign. Nothing had to be opened for this work. The
// gap was never the gate, it was that 182 of the 186 cities over 50,000 had no place-specific
// English prose on any secondary view; only the four capitals did, from `capital-city-facts`.
//
// The francophone Maghreb is the sister layer, `maghreb-city-facts`, and the two are disjoint by
// construction: that one answers only to `fr` + MA/DZ/TN, this one only to `en` + EG/LY/MR/EH.
//
// ── WHAT THE SEARCH ACTUALLY ASKS, MEASURED 09.10.2026 ─────────────────────────────────────
//
// Google autocomplete (`/complete/search`, demand-ordered) and the SERP, hl=en, gl=gb/us.
//
//   THE DOMINANT MODIFIER IS THE MONTH, and this is the finding that reorganised the whole
//   layer. Not "hourly", not "tomorrow", not a 14-day horizon — MONTHS:
//
//     hurghada weather →  december · november · october · february · january · september · march
//     luxor weather    →  october · december · november · august · january · BY MONTH · february
//     cairo weather    →  BY MONTH · in december · in november · in october · in september
//     giza weather     →  october · in december · november · september · by month   (5 of 5)
//
//   Every other market measured in this project points somewhere else — France at "demain", the
//   Maghreb at long horizons, the English capitals at "hourly". Here the audience is deciding
//   WHEN TO COME, and the People-also-ask block says the same thing in words: "What is the best
//   month to visit Hurghada?", "What are the coldest months in Cairo?", "What is the hottest
//   month in Luxor?", "Is Sharm El Sheikh hot in December?", "Can you swim in Sharm in December?"
//
//   BUT IT IS A PROPERTY OF THE PLACE, NOT OF THE COUNTRY. The same probe, same day:
//
//     port said weather →  today · forecast · forecast 30 days · tomorrow        (0 of 5 months)
//     damietta weather  →  forecast · forecast 30 days · today                   (0 of 5)
//     tanta weather     →  forecast · now · yesterday · today · tomorrow         (0 of 5)
//     suez / tobruk / el arish / assiut / fayoum / kom ombo                      (0 of 5)
//     benghazi weather  →  today · 30 days · tomorrow · bbc · by month           (1 of 5)
//
//   Egypt contains both kinds. Deriving the trait from the country would have written the
//   month-and-swimming paragraph onto Tanta and Damietta, where nobody asks it. Hence `draw`,
//   curated by hand from the probe and nothing else — FOURTEEN of the 286 rows carry it.
//   (This line said "eight of the ninety-four" until 10.10.2026, and both numbers had moved
//   under it: the table grew to 286 rows and `draw` to fourteen. A count written into prose
//   has to be recounted whenever the table it counts is extended, which is why the title work
//   that followed put its own counts behind a guard instead.)
//
//   AND THE AUDIENCE IS LARGELY FOREIGN, which is why the month wins. Google Trends, interest
//   by region for "hurghada weather", twelve months to 09.10.2026:
//
//     Egypt 100 · Estonia 88 · United Kingdom 81 · Latvia 54 · Kosovo 49 · North Macedonia 45
//     Lithuania 40 · Slovenia 36 · Armenia 27 · Hungary 26 · Netherlands 25 · Romania 24
//
//   After Egypt itself the list is a roll-call of the European winter-sun markets. Someone in
//   Tallinn or Birmingham typing that query is not checking whether to take a coat this
//   afternoon; they are deciding which month to fly. (Trends normalises per country, so these
//   are shares of local search and not absolute volumes — the shape is the finding, not the
//   ranking.)
//
//   THE GOVERNORATE IS IN EVERY COMPETITOR TITLE: "Hurghada, Red Sea, Egypt", "Sharm el Sheikh,
//   South Sinai, Egypt Monthly Weather", "Luxor, Luxor, Egypt", "Nouakchott, Nouakchott Nord,
//   Mauritania", "Tripoli, Tripoli, Libya" — five of five. It appears nowhere on our pages: the
//   breadcrumb goes Home / Country / City and the City JSON-LD names only the country.
//   It is in the PROSE here, deliberately, and not in the title: a competitor carrying a token
//   is evidence that it disambiguates, not that it is searched, and the British layer already
//   measured the county to be no search modifier at all. The title waits for its own probe.
//
//   THE SEA IS THE SECOND PLACE-OWN TRAIT, and on the Red Sea it has an evergreen answer no
//   daily figure gives: the water stays swimmable all winter, which is the entire reason the
//   December-to-March travel market exists. "Can you swim in Sharm in December?" is a
//   People-also-ask question, and "Red Sea water temperature" has its own result page.
//
//   NAMED WINDS: the khamsin in Egypt (spring, hot and dust-laden, out of the south) and the
//   ghibli in Libya. Both are searched under their own names, both carry their own encyclopaedia
//   entries and current news — "Egypt braces for early Khamsin winds" — and neither appeared
//   anywhere in our copy.
//
//   THE HARMATTAN WAS NOT IN THIS TABLE when these lines were written, and the reason stands
//   recorded rather than deleted: it belongs to Mauritania, the only Mauritanian row then here
//   was Nouadhibou, and Nouadhibou's weather is governed by the cold current and the steady
//   trade wind rather than by desert air — so it got no named wind, because adding one to reach
//   a tidier set would be inventing. Since then the Mauritanian side grew to seventeen rows
//   INLAND of that coast (Kiffa, Néma, Atar, Aïoun, Kaédi, Zouérat …), where the harmattan is
//   the governing wind, and sixteen rows now carry it. Nouadhibou itself still does not, which
//   is the original finding holding rather than being overturned.

import { slugify } from "@/lib/slug";

/** The four countries this layer answers for. The Maghreb three are NOT here — they are
 *  francophone and have their own layer in French; writing English prose for them would
 *  compete with it rather than add to it. */
export const NAFRICA_EN_CC: ReadonlySet<string> = new Set(["EG", "LY", "MR", "EH"]);

/** Climate types in the words these pages need, not Köppen's.
 *
 *  Seven and not three, because three distinctions carry real weight here and a coarser scheme
 *  erases them: the NILE VALLEY is a thread of irrigated green through hyper-arid desert and its
 *  nights behave differently from the sand either side; the DELTA is humid, foggy in winter and
 *  several degrees cooler than Upper Egypt in summer; and the ATLANTIC DESERT of Nouadhibou and
 *  Dakhla sits at the latitude of the Sahara yet is held in the teens and twenties year-round by
 *  a cold current — calling any of those "desert" would make the paragraph false. */
export type ClimateNA =
  | "desert"           // hyper-arid: Cairo's desert edge, the new towns, Fayoum, Sabha, Ismailia
  | "nile-valley"      // the irrigated corridor south of Cairo: Minya to Aswan
  | "delta"            // the Nile Delta: humid, winter fog, milder summers than the valley
  | "mediterranean"    // the north coast of Egypt and Libya
  | "red-sea"          // the Red Sea and the Gulf of Suez
  | "sahel"            // the Mauritanian Sahel: a short rainy season, harmattan dust
  | "atlantic-desert"; // the cold-current Atlantic coast: Nouadhibou, Dakhla, Laayoune

export interface NaCityFacts {
  /** The governorate (EG), district (LY) or region (MR), spelled as the English-language SERP
   *  spells it — "Red Sea", not "Al Bahr al Ahmar".
   *
   *  OPTIONAL, and the omission is deliberate rather than a gap: the two Western Saharan rows
   *  carry no administrative line at all. Western Sahara is a non-self-governing territory whose
   *  administration is disputed, and naming one would be taking a position that a weather page
   *  has no business taking. The templates that need it simply drop out for those two, and the
   *  remaining ones describe the geography, which is not in dispute. */
  adm?: string;
  climate: ClimateNA;
  /** A PREPOSITIONAL phrase placing the city, ready to sit before a comma: "on the east bank of
   *  the Nile, under the cliffs of the Theban hills". Never a clause, never a verb.
   *
   *  REQUIRED in every template, and the guard enforces it. The reason is the same one the
   *  French layer measured: cities that share governorate and climate type share everything
   *  except this. Twenty-eight Delta towns here share `delta` and several share a governorate. */
  setting: string;
  /** Which sea the city stands ON — not near. "red" for the Red Sea and the Gulf of Suez, "med"
   *  for the Mediterranean, "atlantic" for the cold Atlantic.
   *
   *  The distinction is a fact of temperature and it drives the answer: the Red Sea is
   *  swimmable in January, the Mediterranean is not, and the Atlantic off Nouadhibou is colder
   *  in August than the Mediterranean is in November. Set by hand, and only for cities on the
   *  water itself — not Ajdabiya or Al Ajaylat, which are a dozen kilometres inland, and not
   *  Laayoune, whose beach is a separate settlement twenty-five kilometres away. */
  sea?: "red" | "med" | "atlantic";
  /** The named regional wind, with its article: "the khamsin", "the ghibli". Absent where there
   *  is none — the rule corrects, it does not invent. */
  wind?: string;
  /** MEASURED: does the search for this place ask about MONTHS rather than days?
   *
   *  Set only where the autocomplete probe of 09.10.2026 showed it, and never derived from the
   *  country or from the climate — Egypt holds both kinds, and the neighbouring Delta towns show
   *  zero month intent. FOURTEEN rows carry it. See the header for the figures.
   *
   *  THIS FLAG DRIVES THE PROSE POOL, NOT THE TITLE. `titleMonth` below is a different question
   *  measured a different way, and the two sets differ — deliberately. See its comment. */
  draw?: "season";
  /** MEASURED 10.10.2026: does this place's own autocomplete carry the COUNTRY as a modifier?
   *
   *  The British analogue is `ukSuffix`, and the criterion is the same one: the token appears
   *  inside the place's own top ten for the bare "<name> weather " prefix. FORTY-EIGHT of 286
   *  rows carry it (Egypt 24, Libya 20, Mauritania 4, Western Sahara 0), median rank 3 — a
   *  selective modifier, not a universal one, exactly as in Britain (42 of 476 there).
   *
   *  WHY IT IS WORTH FIVE TO EIGHT CHARACTERS OF A 49-UNIT BUDGET. These names collide with
   *  larger foreign twins, and the autocomplete says so in the same breath: "alexandria weather
   *  egypt" sits at rank 4, one line above "alexandria weather mn" and "alexandria weather va".
   *  Libya carries it hardest — 20 of 45 rows — because "Al Bayda", "Sirte" and "Zawiya" mean
   *  nothing to an English searcher without it.
   *
   *  WHAT IT IS NOT: a disambiguator we invented. Where the probe returned no country token the
   *  flag stays absent and the title spends those characters on the forecast words instead. */
  ccSuffix?: boolean;
  /** MEASURED 10.10.2026: does the search for this place ask for a MONTH, at a rank that counts?
   *
   *  The gate is a month name or a by-month form at rank 3 or better in the place's own top ten.
   *  TWELVE of 286 rows clear it, and they are a coherent set: the Red Sea and Mediterranean
   *  holiday coast (Hurghada, Sharm el-Sheikh, Dahab, Marsa Alam, Nuweiba, Safaga, Marsa Matruh,
   *  Dakhla), the Nile monuments (Luxor, Aswan) and two Cairo satellites (Giza, 6th of October).
   *
   *  WHY IT IS NOT `draw: "season"`, which is the same question asked earlier of the prose: that
   *  flag was measured on the 94 rows the table then held, and the table now holds 286. TEN rows
   *  carry both. The six that differ are the reason this is a second flag rather than a reuse:
   *  Alexandria, Al Qusayr, Ain Sukhna and Siwah carry `draw` but NOT a month at rank 3
   *  (Alexandria's first month form is rank 10; Siwah's whole list is two entries long), while
   *  6th of October City and Nuweiba carry the month and not `draw`. A prose pool and a title
   *  tail can disagree about a place without either being wrong — and both counts are behind a
   *  guard now, because the stale "eight of the ninety-four" in the header above is what a count
   *  written only into prose turns into.
   *
   *  AND THE FILTER THAT DECIDES IT, because without it this flag would be fiction: a suggestion
   *  only counts when it NAMES the place. Google autocorrects a small Egyptian name to a large
   *  Gulf one, so "Abu Tij weather " returns `abu dhabi weather by month`, "Ar Riyad weather "
   *  returns `riyadh temperature by month` and "Surman weather " returns `north sea temperature
   *  by month`. Counted blind, that put six Delta towns and one Libyan town in this set at rank
   *  2 and 3. They are Abu Dhabi, Riyadh and the North Sea. The set was 21 and is 12. */
  titleMonth?: boolean;
}

/** Keys are `<cc>/<slug>` in lower case, the slug being what slugify() makes of the name the
 *  place store holds. The first ninety-four were checked one by one against the sitemap served
 *  on 09.10.2026: ninety-four present, none missing. The table now holds 286, and on 10.10.2026
 *  all 286 were fetched from production itself — not from the sitemap but from the pages, status
 *  and robots meta read together. Result: 286 of 286 answer HTTP 200 with real content, so the
 *  key set is still sound; what the sitemap check could NOT see is in the title block of
 *  nafrica-en-city-copy, and it is that only 180 of them are indexable on the secondary views.
 *  Two more had been drafted and were dropped
 *  BY that check — `eg/al-qahirah-al-jadidah` and `ly/az-zawiyah` are absent from the sitemap
 *  because they are second spellings of `eg/new-cairo` and `ly/zawiya`, which are present.
 *
 *  FOUR MORE ARE ABSENT BY DESIGN, and they are the four largest: Cairo, Tripoli, Nouakchott
 *  and Laayoune. `capital-city-facts` already carries them, with hand-written prose on the same
 *  twenty views, and two English layers firing on one page would print two paragraphs saying
 *  much the same thing one under the other. The guard asserts the disjunction over the whole of
 *  both tables rather than over a sample, so a capital added there later cannot silently start
 *  colliding with a row here. (Three of the four also carry a hand-written portrait, so their
 *  main page was never the gap either.) */
export const NAFRICA_EN_CITIES: Readonly<Record<string, NaCityFacts>> = {
  // ── EGYPT · Cairo and its desert edge ────────────────────────────────────────────────────
  "eg/giza": { adm: "Giza", climate: "desert",
    setting: "on the west bank of the Nile, below the desert plateau that carries the pyramids", wind: "the khamsin", draw: "season", titleMonth: true },
  "eg/shubra-al-khaymah": { adm: "Qalyubia", climate: "delta",
    setting: "on the Nile immediately north of Cairo, at the head of the Delta", wind: "the khamsin" },
  "eg/madinat-an-nasr": { adm: "Cairo", climate: "desert",
    setting: "on the desert shelf east of central Cairo", wind: "the khamsin" },
  "eg/hadaiq-al-qubbah": { adm: "Cairo", climate: "desert",
    setting: "in the older northern quarters of Cairo, back from the river", wind: "the khamsin" },
  "eg/new-cairo": { adm: "Cairo", climate: "desert",
    setting: "on open desert east of the city, laid out as a planned extension", wind: "the khamsin" },
  "eg/halwan": { adm: "Cairo", climate: "desert",
    setting: "on the east bank upstream of Cairo, between the river and the limestone hills", wind: "the khamsin" },
  "eg/al-khusus": { adm: "Qalyubia", climate: "delta",
    setting: "on the northern fringe of the Cairo built-up area, where the Delta begins", wind: "the khamsin" },
  "eg/qalyub": { adm: "Qalyubia", climate: "delta",
    setting: "at the apex of the Delta, where the Nile divides", wind: "the khamsin" },
  "eg/kirdasah": { adm: "Giza", climate: "desert",
    setting: "at the edge of the cultivation west of Giza, against the desert", wind: "the khamsin" },
  "eg/al-hawamidiyah": { adm: "Giza", climate: "desert",
    setting: "on the west bank south of Giza, among the cane fields", wind: "the khamsin" },
  "eg/6th-of-october-city": { adm: "Giza", climate: "desert",
    setting: "on the desert plateau west of the Nile, as a planned city", wind: "the khamsin", titleMonth: true },
  "eg/al-ubur": { adm: "Qalyubia", climate: "desert",
    setting: "on the desert road north-east of Cairo", wind: "the khamsin" },
  "eg/al-ashir-min-ramadan": { adm: "Sharqia", climate: "desert",
    setting: "on open desert east of the Delta, on the Ismailia road", wind: "the khamsin" },

  // ── EGYPT · the Nile Delta ───────────────────────────────────────────────────────────────
  "eg/tanta": { adm: "Gharbia", climate: "delta",
    setting: "in the middle of the Delta, between the Damietta and Rosetta branches", wind: "the khamsin" },
  "eg/al-mahallah-al-kubra": { adm: "Gharbia", climate: "delta",
    setting: "in the central Delta, among the cotton fields that built its mills", wind: "the khamsin" },
  "eg/al-mansurah": { adm: "Dakahlia", climate: "delta",
    setting: "on the east bank of the Damietta branch", wind: "the khamsin" },
  "eg/talkha": { adm: "Dakahlia", climate: "delta",
    setting: "on the west bank of the Damietta branch, facing Mansoura", wind: "the khamsin" },
  "eg/zagazig": { adm: "Sharqia", climate: "delta",
    setting: "in the eastern Delta, on the Muways canal", wind: "the khamsin", ccSuffix: true },
  "eg/damanhur": { adm: "Beheira", climate: "delta",
    setting: "in the western Delta, on the Mahmoudiya canal", wind: "the khamsin" },
  "eg/shibin-al-kawm": { adm: "Monufia", climate: "delta",
    setting: "in the southern Delta, between the two branches of the Nile", wind: "the khamsin" },
  "eg/munuf": { adm: "Monufia", climate: "delta",
    setting: "in the southern Delta, on the old Rosetta-branch canal", wind: "the khamsin" },
  "eg/ashmun": { adm: "Monufia", climate: "delta",
    setting: "in the southern Delta, close to the Rosetta branch", wind: "the khamsin" },
  "eg/banha": { adm: "Qalyubia", climate: "delta",
    setting: "in the southern Delta, on the Damietta branch", wind: "the khamsin", ccSuffix: true },
  "eg/kafr-ash-shaykh": { adm: "Kafr el-Sheikh", climate: "delta",
    setting: "in the northern Delta, between the cultivation and Lake Burullus", wind: "the khamsin" },
  "eg/disuq": { adm: "Kafr el-Sheikh", climate: "delta",
    setting: "in the north-western Delta, on the Rosetta branch", wind: "the khamsin" },
  "eg/bilqas": { adm: "Dakahlia", climate: "delta",
    setting: "in the northern Delta, inland of Lake Manzala", wind: "the khamsin" },
  "eg/as-sinbillawayn": { adm: "Dakahlia", climate: "delta",
    setting: "in the central Delta, south-east of Mansoura", wind: "the khamsin" },
  "eg/mit-ghamr": { adm: "Dakahlia", climate: "delta",
    setting: "on the Damietta branch, upstream of Mansoura", wind: "the khamsin" },
  "eg/dikirnis": { adm: "Dakahlia", climate: "delta",
    setting: "in the north-eastern Delta, on the canal network behind Lake Manzala", wind: "the khamsin" },
  "eg/zefta": { adm: "Gharbia", climate: "delta",
    setting: "on the Damietta branch, at its barrage", wind: "the khamsin", ccSuffix: true },
  "eg/bilbeis": { adm: "Sharqia", climate: "delta",
    setting: "on the eastern edge of the Delta, where the cultivation meets the desert", wind: "the khamsin" },
  "eg/abu-kabir": { adm: "Sharqia", climate: "delta",
    setting: "in the eastern Delta, north of Zagazig", wind: "the khamsin" },
  "eg/faqus": { adm: "Sharqia", climate: "delta",
    setting: "in the eastern Delta, towards the desert margin", wind: "the khamsin" },
  "eg/kafr-ad-dawwar": { adm: "Beheira", climate: "delta",
    setting: "in the north-western Delta, on the canal between Alexandria and the river", wind: "the khamsin" },
  "eg/al-manzalah": { adm: "Dakahlia", climate: "delta",
    setting: "on the southern shore of Lake Manzala", wind: "the khamsin" },
  "eg/al-matariyah": { adm: "Dakahlia", climate: "delta",
    setting: "on the edge of Lake Manzala, where the fishing boats work", wind: "the khamsin" },

  // ── EGYPT · the Mediterranean and canal coasts ───────────────────────────────────────────
  "eg/alexandria": { adm: "Alexandria", climate: "mediterranean",
    setting: "on a limestone spit between the sea and Lake Mariout", sea: "med", draw: "season", ccSuffix: true },
  "eg/rosetta": { adm: "Beheira", climate: "mediterranean",
    setting: "near the mouth of the Rosetta branch, a short way up from the sea", sea: "med" },
  "eg/idku": { adm: "Beheira", climate: "mediterranean",
    setting: "between Lake Idku and the coast", sea: "med" },
  "eg/damietta": { adm: "Damietta", climate: "mediterranean",
    setting: "on the Damietta branch a short way up from its mouth", sea: "med", ccSuffix: true },
  "eg/port-said": { adm: "Port Said", climate: "mediterranean",
    setting: "at the Mediterranean mouth of the Suez Canal, between the sea and Lake Manzala", sea: "med" },
  "eg/marsa-matruh": { adm: "Matrouh", climate: "mediterranean",
    setting: "around a shallow lagoon on the north-west coast", sea: "med", draw: "season", titleMonth: true },
  "eg/arish": { adm: "North Sinai", climate: "mediterranean",
    setting: "on the northern coast of Sinai, among its palm groves", sea: "med", ccSuffix: true },
  "eg/ismailia": { adm: "Ismailia", climate: "desert",
    setting: "midway along the Suez Canal, on the shore of Lake Timsah", wind: "the khamsin", ccSuffix: true },

  // ── EGYPT · the Red Sea and the Gulf of Suez ─────────────────────────────────────────────
  "eg/hurghada": { adm: "Red Sea", climate: "red-sea",
    setting: "on the open Red Sea coast, with the Eastern Desert hills behind", sea: "red", draw: "season", titleMonth: true },
  "eg/suez": { adm: "Suez", climate: "red-sea",
    setting: "at the head of the Gulf of Suez, where the canal begins", sea: "red", ccSuffix: true },

  // ── EGYPT · the Nile valley and the Faiyum ───────────────────────────────────────────────
  "eg/al-fayyum": { adm: "Faiyum", climate: "desert",
    setting: "in a depression west of the Nile, watered by a channel from the river", wind: "the khamsin" },
  "eg/sinnuris": { adm: "Faiyum", climate: "desert",
    setting: "in the Faiyum depression, towards Lake Qarun", wind: "the khamsin" },
  "eg/bani-suwayf": { adm: "Beni Suef", climate: "nile-valley",
    setting: "on the west bank where the valley is still broad", wind: "the khamsin", ccSuffix: true },
  "eg/bush": { adm: "Beni Suef", climate: "nile-valley",
    setting: "on the west bank of the valley north of Beni Suef", wind: "the khamsin" },
  "eg/al-fashn": { adm: "Beni Suef", climate: "nile-valley",
    setting: "on the west bank at the southern end of its province", wind: "the khamsin" },
  "eg/minya": { adm: "Minya", climate: "nile-valley",
    setting: "on the west bank, with the desert cliffs close on both sides", wind: "the khamsin", ccSuffix: true },
  "eg/samalut": { adm: "Minya", climate: "nile-valley",
    setting: "on the west bank downstream of Minya", wind: "the khamsin" },
  "eg/maghaghah": { adm: "Minya", climate: "nile-valley",
    setting: "on the west bank at the northern edge of its province", wind: "the khamsin" },
  "eg/bani-mazar": { adm: "Minya", climate: "nile-valley",
    setting: "on the west bank between Maghagha and Minya", wind: "the khamsin" },
  "eg/mallawi": { adm: "Minya", climate: "nile-valley",
    setting: "on the west bank, across the river from the Amarna plain", wind: "the khamsin", ccSuffix: true },
  "eg/dayrut": { adm: "Asyut", climate: "nile-valley",
    setting: "on the west bank where the Bahr Yussef canal leaves the Nile", wind: "the khamsin" },
  "eg/manfalut": { adm: "Asyut", climate: "nile-valley",
    setting: "on the west bank downstream of Asyut", wind: "the khamsin" },
  "eg/assiut": { adm: "Asyut", climate: "nile-valley",
    setting: "on the west bank at the head of the Asyut barrage", wind: "the khamsin", ccSuffix: true },
  "eg/abnub": { adm: "Asyut", climate: "nile-valley",
    setting: "on the east bank opposite Asyut", wind: "the khamsin" },
  "eg/abu-tij": { adm: "Asyut", climate: "nile-valley",
    setting: "on the west bank upstream of Asyut", wind: "the khamsin" },
  "eg/tahta": { adm: "Sohag", climate: "nile-valley",
    setting: "on the west bank in the northern part of its province", wind: "the khamsin", ccSuffix: true },
  "eg/tima": { adm: "Sohag", climate: "nile-valley",
    setting: "on the west bank between Tahta and Sohag", wind: "the khamsin" },
  "eg/sohag": { adm: "Sohag", climate: "nile-valley",
    setting: "on the west bank where the valley narrows between two desert scarps", wind: "the khamsin", ccSuffix: true },
  "eg/akhmim": { adm: "Sohag", climate: "nile-valley",
    setting: "on the east bank facing Sohag", wind: "the khamsin" },
  "eg/girga": { adm: "Sohag", climate: "nile-valley",
    setting: "on the west bank in the great southward bend of the river", wind: "the khamsin" },
  "eg/qina": { adm: "Qena", climate: "nile-valley",
    setting: "on the east bank at the sharpest bend of the Nile", wind: "the khamsin" },
  "eg/luxor": { adm: "Luxor", climate: "nile-valley",
    setting: "on the east bank, across the river from the Theban hills", wind: "the khamsin", draw: "season", titleMonth: true },
  "eg/esna": { adm: "Luxor", climate: "nile-valley",
    setting: "on the west bank at its barrage, upstream of Luxor", wind: "the khamsin", ccSuffix: true },
  "eg/kom-ombo": { adm: "Aswan", climate: "nile-valley",
    setting: "on the east bank above a bend the temple looks down on", wind: "the khamsin", ccSuffix: true },
  "eg/aswan": { adm: "Aswan", climate: "nile-valley",
    setting: "on the east bank at the First Cataract, where the valley meets granite", wind: "the khamsin", draw: "season", titleMonth: true },

  // ── LIBYA ────────────────────────────────────────────────────────────────────────────────
  "ly/tajura": { adm: "Tripoli", climate: "mediterranean",
    setting: "on the coast immediately east of Tripoli", sea: "med", wind: "the ghibli", ccSuffix: true },
  "ly/janzur": { adm: "Tripoli", climate: "mediterranean",
    setting: "on the coast immediately west of Tripoli", sea: "med", wind: "the ghibli", ccSuffix: true },
  "ly/qasr-bin-ghashir": { adm: "Tripoli", climate: "mediterranean",
    setting: "inland on the Jefara plain south of Tripoli", wind: "the ghibli" },
  "ly/zawiya": { adm: "Zawiya", climate: "mediterranean",
    setting: "on the coastal plain west of Tripoli", sea: "med", wind: "the ghibli", ccSuffix: true },
  "ly/al-ajaylat": { adm: "Nuqat al Khams", climate: "mediterranean",
    setting: "on the Jefara plain, back from the western coast", wind: "the ghibli" },
  "ly/al-jumayl": { adm: "Nuqat al Khams", climate: "mediterranean",
    setting: "on the western coastal plain, towards the Tunisian border", wind: "the ghibli" },
  "ly/al-khums": { adm: "Murqub", climate: "mediterranean",
    setting: "on the coast beside the ruins of Leptis Magna", sea: "med", wind: "the ghibli", ccSuffix: true },
  "ly/zliten": { adm: "Murqub", climate: "mediterranean",
    setting: "on the coast among its olive groves", sea: "med", wind: "the ghibli", ccSuffix: true },
  "ly/misratah": { adm: "Misrata", climate: "mediterranean",
    setting: "on a headland where the coast turns south into the Gulf of Sirte", sea: "med", wind: "the ghibli" },
  "ly/sirte": { adm: "Sirte", climate: "mediterranean",
    setting: "at the inner bend of the Gulf of Sirte, where the desert reaches the sea", sea: "med", wind: "the ghibli", ccSuffix: true },
  "ly/ajdabiya": { adm: "Al Wahat", climate: "mediterranean",
    setting: "inland of the Gulf of Sirte, at the junction of the coast and desert roads", wind: "the ghibli", ccSuffix: true },
  "ly/benghazi": { adm: "Benghazi", climate: "mediterranean",
    setting: "on the eastern shore of the Gulf of Sirte, below the Jebel Akhdar", sea: "med", wind: "the ghibli" },
  "ly/al-bayda": { adm: "Jabal al Akhdar", climate: "mediterranean",
    setting: "high on the Jebel Akhdar, six hundred metres above the sea", wind: "the ghibli", ccSuffix: true },
  "ly/darnah": { adm: "Derna", climate: "mediterranean",
    setting: "where a wadi comes down off the Jebel Akhdar to the sea", sea: "med", wind: "the ghibli" },
  "ly/tobruk": { adm: "Butnan", climate: "mediterranean",
    setting: "around a deep natural harbour on the eastern coast", sea: "med", wind: "the ghibli", ccSuffix: true },
  "ly/sabha": { adm: "Sabha", climate: "desert",
    setting: "in the Fezzan, deep in the Sahara", wind: "the ghibli", ccSuffix: true },
  "ly/al-jadid": { adm: "Sabha", climate: "desert",
    setting: "on the edge of Sabha, in the Fezzan oases", wind: "the ghibli" },

  // ── MAURITANIA ───────────────────────────────────────────────────────────────────────────
  "mr/nouadhibou": { adm: "Dakhlet Nouadhibou", climate: "atlantic-desert",
    setting: "on a long peninsula between the open Atlantic and its bay", sea: "atlantic", ccSuffix: true },

  // ── WESTERN SAHARA ───────────────────────────────────────────────────────────────────────
  // No administrative line, by the reasoning set out on `adm` above.
  "eh/dakhla": { climate: "atlantic-desert",
    setting: "on a narrow peninsula enclosing a shallow Atlantic lagoon", sea: "atlantic", draw: "season", titleMonth: true },

  // ══ SECOND TRANCHE · 50,000 TO 100,000 (09.10.2026) ═══════════════════════════════════════
  //
  // These sit BELOW nothing: English indexes secondary views from 50,000, so every one of them
  // is a live indexable page on all twenty-one views — the same standing as the first tranche.
  // The band is simply where the long tail of the Delta and the Nile valley lives.
  //
  // HOW THE SETTINGS WERE WRITTEN, because this is the band where invention is the real danger.
  // Wave 1 of the earlier portrait campaign produced five false paragraphs and every one of them
  // was a plausible-sounding location relation. So the bearing and the distance to the nearest
  // substantially larger town were COMPUTED from the coordinates the place store already holds
  // (scratchpad/settings-gen.mjs) and the wording written around that. The distances are given
  // in words and coarsely rounded on purpose: "some twenty-five kilometres" is what a gazetteer
  // supports, "twenty-three kilometres" is not.
  //
  // `draw` was probed again rather than carried over: of eight plausible candidates in this
  // band, only Safaga came back with month intent (3 of 5 — september, december, "in 14 days").
  // Edfu, Baltim, Kharga, Sabratha, Qus, Zouerat and El Marj are all 0 of 5, and several of
  // those queries return noise rather than the place at all.

  // ── EGYPT · the Delta, second tranche ────────────────────────────────────────────────────
  "eg/al-jammaliyah": { adm: "Dakahlia", climate: "delta",
    setting: "some twenty-five kilometres south of Damietta, among the canals behind the coast", wind: "the khamsin" },
  "eg/minya-al-qamh": { adm: "Sharqia", climate: "delta",
    setting: "a short way south-west of Zagazig, in the eastern Delta", wind: "the khamsin" },
  "eg/al-qurayn": { adm: "Sharqia", climate: "delta",
    setting: "some twenty-five kilometres east of Zagazig, towards the desert margin", wind: "the khamsin" },
  "eg/awsim": { adm: "Giza", climate: "delta",
    setting: "a short way west of Shubra el-Kheima, where the cultivation meets the Giza plateau", wind: "the khamsin" },
  "eg/fuwwah": { adm: "Kafr el-Sheikh", climate: "delta",
    setting: "on the Rosetta branch north of Damanhur, among its old minarets", wind: "the khamsin" },
  "eg/el-shorouk": { adm: "Cairo", climate: "desert",
    setting: "on the desert shelf north-east of Cairo, as a planned city", wind: "the khamsin" },
  "eg/biyala": { adm: "Kafr el-Sheikh", climate: "delta",
    setting: "some twenty-five kilometres north-west of Mansoura, in the northern Delta", wind: "the khamsin" },
  "eg/samannud": { adm: "Gharbia", climate: "delta",
    setting: "on the Damietta branch just east of Mahalla el-Kubra", wind: "the khamsin" },
  "eg/al-qanatir-al-khayriyah": { adm: "Qalyubia", climate: "delta",
    setting: "at the barrages where the Nile divides into its two branches", wind: "the khamsin" },
  "eg/kafr-az-zayyat": { adm: "Gharbia", climate: "delta",
    setting: "on the Rosetta branch a short way west of Tanta", wind: "the khamsin" },
  "eg/hawsh-isa": { adm: "Beheira", climate: "delta",
    setting: "some twenty-five kilometres south-west of Damanhur, towards the desert edge", wind: "the khamsin" },
  "eg/minyat-an-nasr": { adm: "Dakahlia", climate: "delta",
    setting: "some twenty-five kilometres east of Mansoura, in the canal country", wind: "the khamsin" },
  "eg/al-khankah": { adm: "Qalyubia", climate: "delta",
    setting: "at the northern edge of the Cairo built-up area, where the Delta begins", wind: "the khamsin" },
  "eg/diyarb-najm": { adm: "Sharqia", climate: "delta",
    setting: "some twenty-five kilometres north of Zagazig, in the eastern Delta", wind: "the khamsin" },
  "eg/sirs-al-layyanah": { adm: "Monufia", climate: "delta",
    setting: "a short way south of Shibin el-Kom, in the southern Delta", wind: "the khamsin" },
  "eg/itay-al-barud": { adm: "Beheira", climate: "delta",
    setting: "some twenty-five kilometres south-east of Damanhur, in the western Delta", wind: "the khamsin" },
  "eg/shirbin": { adm: "Dakahlia", climate: "delta",
    setting: "some twenty-five kilometres north-east of Mansoura, towards Lake Manzala", wind: "the khamsin" },
  "eg/ash-shuhada": { adm: "Monufia", climate: "delta",
    setting: "a short way north-west of Shibin el-Kom, between the two branches", wind: "the khamsin" },
  "eg/mashtul-as-suq": { adm: "Sharqia", climate: "delta",
    setting: "a short way west of Bilbeis, in the eastern Delta", wind: "the khamsin" },
  "eg/basyun": { adm: "Gharbia", climate: "delta",
    setting: "some twenty-five kilometres south-west of Kafr el-Sheikh, in the central Delta", wind: "the khamsin" },
  "eg/hihya": { adm: "Sharqia", climate: "delta",
    setting: "a short way south-west of Abu Kabir, in the eastern Delta", wind: "the khamsin" },
  "eg/shibin-al-qanatir": { adm: "Qalyubia", climate: "delta",
    setting: "a short way north of the Cairo fringe, at the head of the Delta", wind: "the khamsin" },
  "eg/tala": { adm: "Monufia", climate: "delta",
    setting: "a short way south-west of Tanta, in the southern Delta", wind: "the khamsin" },
  "eg/madinat-as-sadat": { adm: "Monufia", climate: "desert",
    setting: "on the desert road between Cairo and Alexandria, as a planned city", wind: "the khamsin" },
  "eg/al-qanayat": { adm: "Sharqia", climate: "delta",
    setting: "just outside Zagazig to the north-west", wind: "the khamsin" },
  "eg/ad-dilinjat": { adm: "Beheira", climate: "delta",
    setting: "some twenty-five kilometres south of Damanhur, in the western Delta", wind: "the khamsin" },
  "eg/abu-al-matamir": { adm: "Beheira", climate: "delta",
    setting: "where the western Delta cultivation gives out against the desert", wind: "the khamsin" },
  "eg/quwaysina": { adm: "Monufia", climate: "delta",
    setting: "a short way north of Banha, in the southern Delta", wind: "the khamsin" },
  "eg/al-bajur": { adm: "Monufia", climate: "delta",
    setting: "a short way south of Shibin el-Kom, between the two branches", wind: "the khamsin" },
  "eg/abu-hummus": { adm: "Beheira", climate: "delta",
    setting: "a short way north-west of Damanhur, in the western Delta", wind: "the khamsin" },
  "eg/al-burj": { adm: "Kafr el-Sheikh", climate: "mediterranean",
    setting: "on the sand bar between Lake Burullus and the sea", sea: "med" },
  "eg/as-salihiyah-al-jadidah": { adm: "Sharqia", climate: "desert",
    setting: "on reclaimed desert east of the Delta, as a planned settlement", wind: "the khamsin" },
  "eg/nabaruh": { adm: "Dakahlia", climate: "delta",
    setting: "a short way north-west of Mansoura, on the canal network", wind: "the khamsin" },
  "eg/al-hamul": { adm: "Kafr el-Sheikh", climate: "delta",
    setting: "in the far north of the Delta, on the land reclaimed around Lake Burullus", wind: "the khamsin" },
  "eg/kawm-hamadah": { adm: "Beheira", climate: "delta",
    setting: "some twenty-five kilometres west of Tanta, in the western Delta", wind: "the khamsin" },
  "eg/dumyat-al-jadidah": { adm: "Damietta", climate: "mediterranean",
    setting: "on the coast west of the Damietta mouth, as a planned city", sea: "med" },
  "eg/al-ibrahimiyah": { adm: "Sharqia", climate: "delta",
    setting: "a short way west of Abu Kabir, in the eastern Delta", wind: "the khamsin" },
  "eg/izbat-ali-as-sayyid": { adm: "Beheira", climate: "delta",
    setting: "in the northern Beheira cultivation, back from the coastal lagoons", wind: "the khamsin" },
  "eg/tukh": { adm: "Qalyubia", climate: "delta",
    setting: "a short way south of Banha, on the Damietta branch", wind: "the khamsin" },
  "eg/baltim": { adm: "Kafr el-Sheikh", climate: "mediterranean",
    setting: "on the open Mediterranean shore north of Lake Burullus", sea: "med" },
  "eg/birkat-as-sab": { adm: "Monufia", climate: "delta",
    setting: "a short way north-east of Shibin el-Kom, in the southern Delta", wind: "the khamsin" },
  "eg/al-husayniyah": { adm: "Sharqia", climate: "delta",
    setting: "in the north-eastern Delta, where the cultivation runs out towards Lake Manzala", wind: "the khamsin" },

  // ── EGYPT · the Nile valley and the oases, second tranche ────────────────────────────────
  "eg/al-qusiyah": { adm: "Asyut", climate: "nile-valley",
    setting: "on the west bank north of Asyut, under the desert scarp", wind: "the khamsin" },
  "eg/al-minshah": { adm: "Sohag", climate: "nile-valley",
    setting: "on the east bank a short way south-east of Sohag", wind: "the khamsin" },
  "eg/abu-qurqas": { adm: "Minya", climate: "nile-valley",
    setting: "on the west bank south of Minya", wind: "the khamsin" },
  "eg/matay": { adm: "Minya", climate: "nile-valley",
    setting: "on the west bank some forty kilometres north of Minya", wind: "the khamsin" },
  // AMARNA IS ON THE OTHER BANK, and that is exactly the sentence wave 1 of the portrait
  // campaign got wrong about neighbouring Mallawi. Deir Mawas stands on the WEST bank; the
  // Amarna plain and its cliffs are across the river to the east, which is why the crossing is
  // made from here. Stated as a crossing rather than a location for that reason.
  "eg/dayr-mawas": { adm: "Minya", climate: "nile-valley",
    setting: "on the west bank at the crossing to the Amarna plain", wind: "the khamsin" },
  "eg/al-ghanayim": { adm: "Asyut", climate: "nile-valley",
    setting: "on the east bank south of Asyut", wind: "the khamsin" },
  "eg/al-badari": { adm: "Asyut", climate: "nile-valley",
    setting: "on the east bank south of Asyut, below the desert terraces", wind: "the khamsin" },
  "eg/as-sahil": { adm: "Asyut", climate: "nile-valley",
    setting: "on the east bank of the valley south of Asyut", wind: "the khamsin" },
  "eg/al-maraghah": { adm: "Sohag", climate: "nile-valley",
    setting: "on the west bank a short way north-west of Sohag", wind: "the khamsin" },
  "eg/juhaynah": { adm: "Sohag", climate: "nile-valley",
    setting: "on the west bank north-west of Sohag", wind: "the khamsin" },
  "eg/al-balyana": { adm: "Sohag", climate: "nile-valley",
    setting: "on the west bank, a short way from the temples of Abydos", wind: "the khamsin" },
  "eg/farshut": { adm: "Qena", climate: "nile-valley",
    setting: "on the west bank in the great northward bend of the river", wind: "the khamsin" },
  "eg/nag-hammadi": { adm: "Qena", climate: "nile-valley",
    setting: "on the west bank at its barrage, in the river's northward bend", wind: "the khamsin" },
  "eg/dishna": { adm: "Qena", climate: "nile-valley",
    setting: "on the east bank west of Qena", wind: "the khamsin" },
  "eg/qus": { adm: "Qena", climate: "nile-valley",
    setting: "on the east bank between Qena and Luxor", wind: "the khamsin" },
  "eg/armant": { adm: "Luxor", climate: "nile-valley",
    setting: "on the west bank a short way upstream of Luxor", wind: "the khamsin", ccSuffix: true },
  "eg/edfu": { adm: "Aswan", climate: "nile-valley",
    setting: "on the west bank beside its temple, between Luxor and Aswan", wind: "the khamsin", ccSuffix: true },
  "eg/daraw": { adm: "Aswan", climate: "nile-valley",
    setting: "on the east bank a short way below Kom Ombo", wind: "the khamsin" },
  "eg/biba": { adm: "Beni Suef", climate: "nile-valley",
    setting: "on the west bank south of Beni Suef", wind: "the khamsin", ccSuffix: true },
  "eg/sumusta-al-waqf": { adm: "Beni Suef", climate: "nile-valley",
    setting: "on the west bank at the southern end of the Beni Suef stretch", wind: "the khamsin" },
  "eg/ihnasiyah": { adm: "Beni Suef", climate: "nile-valley",
    setting: "on the west bank beside the mounds of ancient Heracleopolis", wind: "the khamsin" },
  "eg/al-wasitah": { adm: "Beni Suef", climate: "nile-valley",
    setting: "on the west bank north of Beni Suef, where the Faiyum channel turns off", wind: "the khamsin" },
  "eg/as-saff": { adm: "Giza", climate: "nile-valley",
    setting: "on the east bank upstream of Helwan, under the limestone hills", wind: "the khamsin" },
  "eg/al-badrashayn": { adm: "Giza", climate: "nile-valley",
    setting: "on the west bank among the palm groves that cover ancient Memphis", wind: "the khamsin" },
  "eg/abu-an-numrus": { adm: "Giza", climate: "desert",
    setting: "on the west bank just south of Giza, against the desert edge", wind: "the khamsin" },
  "eg/ash-shaykh-zayid": { adm: "Giza", climate: "desert",
    setting: "on the desert plateau west of Giza, as a planned city", wind: "the khamsin" },
  "eg/bulaq-abu-al-ila": { adm: "Cairo", climate: "desert",
    setting: "on the Nile in central Cairo, below the river's east bank quays", wind: "the khamsin" },
  "eg/ibshaway": { adm: "Faiyum", climate: "desert",
    setting: "in the west of the Faiyum depression, towards Lake Qarun", wind: "the khamsin" },
  "eg/itsa": { adm: "Faiyum", climate: "desert",
    setting: "in the south of the Faiyum depression", wind: "the khamsin" },
  "eg/tamiyah": { adm: "Faiyum", climate: "desert",
    setting: "in the north-east of the Faiyum depression", wind: "the khamsin" },
  // TWO SPELLINGS OF ONE OASIS, and unlike the pairs the sitemap resolved for us, BOTH of these
  // are in it and both serve a live page — the store holds them twenty-two kilometres apart and
  // the coordinate check confirms each page matches its own row. So both are written, and each
  // describes the Kharga depression from its own angle rather than inventing a difference.
  // Whether two pages should exist for one oasis is a canonical question, not a text one.
  "eg/al-kharjah": { adm: "New Valley", climate: "desert",
    setting: "in the Kharga oasis, far out in the Western Desert", wind: "the khamsin" },
  "eg/al-kharijah": { adm: "New Valley", climate: "desert",
    setting: "among the palm gardens of the Kharga depression, deep in the Western Desert", wind: "the khamsin" },
  "eg/safaga": { adm: "Red Sea", climate: "red-sea",
    setting: "on the Red Sea coast south of Hurghada, below the Eastern Desert hills", sea: "red", draw: "season", titleMonth: true },

  // ── LIBYA, second tranche ────────────────────────────────────────────────────────────────
  "ly/al-marj": { adm: "Marj", climate: "mediterranean",
    setting: "on the Jebel Akhdar plateau north-east of Benghazi", wind: "the ghibli", ccSuffix: true },
  "ly/sabratah": { adm: "Zawiya", climate: "mediterranean",
    setting: "on the coast beside the Roman theatre of Sabratha", sea: "med", wind: "the ghibli" },
  "ly/al-hurshah": { adm: "Zawiya", climate: "mediterranean",
    setting: "just west of Zawiya on the coastal plain", wind: "the ghibli" },
  "ly/surman": { adm: "Zawiya", climate: "mediterranean",
    setting: "a short way west of Zawiya, back from the shore", wind: "the ghibli", ccSuffix: true },
  "ly/msalatah": { adm: "Murqub", climate: "mediterranean",
    setting: "in the hills west of Al Khums, above the coast", wind: "the ghibli" },
  "ly/as-sawani": { adm: "Jafara", climate: "mediterranean",
    setting: "on the Jefara plain south of Tripoli", wind: "the ghibli" },
  "ly/tarhuna": { adm: "Murqub", climate: "mediterranean",
    setting: "inland on the northern edge of the Jebel Nafusa", wind: "the ghibli", ccSuffix: true },
  "ly/al-aziziyah": { adm: "Jafara", climate: "desert",
    setting: "on the Jefara plain south of Tripoli, where the desert air reaches the coast", wind: "the ghibli", ccSuffix: true },

  // ── MAURITANIA, second tranche ───────────────────────────────────────────────────────────
  // The harmattan belongs here. The first tranche carried none because its only Mauritanian row
  // was coastal Nouadhibou; these inland rows are exactly where the dry-season wind defines the
  // weather, so the gap closes by measurement rather than by tidying.
  "mr/ksar": { adm: "Nouakchott", climate: "sahel",
    setting: "in the older heart of Nouakchott, back from the dunes", wind: "the harmattan" },
  "mr/dar-naim": { adm: "Nouakchott", climate: "sahel",
    setting: "on the northern edge of Nouakchott, where the city meets the sand", wind: "the harmattan" },
  "mr/kiffa": { adm: "Assaba", climate: "sahel",
    setting: "in the Assaba hills of the southern Sahel", wind: "the harmattan", ccSuffix: true },
  "mr/kaedi": { adm: "Gorgol", climate: "sahel",
    setting: "on the Senegal River at the southern edge of the country", wind: "the harmattan", ccSuffix: true },
  "mr/nema": { adm: "Hodh Ech Chargui", climate: "sahel",
    setting: "in the far south-east, at the end of the road from the capital", wind: "the harmattan" },
  // MBERA IS THE REFUGEE CAMP, not a town — the fact-check turned it up (the Wikipedia hit is
  // UNHCR's overview of activities there). The row stays, because the weather matters more to
  // the people living there than it does almost anywhere else on this list, and the page is
  // live and indexable either way. But the prose is kept strictly geographic and climatic: no
  // visitor framing, no `draw`, nothing that would read as a destination.
  "mr/mbera": { adm: "Hodh Ech Chargui", climate: "sahel",
    setting: "in the far south-east, near the Malian border", wind: "the harmattan" },
  "mr/zouerat": { adm: "Tiris Zemmour", climate: "desert",
    setting: "beside the iron ore mountains of the northern Sahara", wind: "the harmattan" },

  // ══ THIRD TRANCHE · BELOW 50,000 (09.10.2026) ═════════════════════════════════════════════
  //
  // READ THIS BEFORE ADDING TO IT. Below 50,000 only the MAIN page indexes — measured on
  // production: `/weather/egypt/qillin` (48,233) carries no robots meta, while
  // `/air-quality/egypt/qillin` and `/uv-index/egypt/aga` both carry `noindex, follow`. The
  // twenty secondary views still render their paragraph for a reader, but they are not offered
  // to search. The return on this tranche is the main page and its FAQ, and nothing else.
  //
  // The floor below which nothing indexes at all is PRIMARY_CITY_MIN_POP = 20,000, which is also
  // where the sitemap stops. So the work pool is exactly "in the sitemap and not yet written" —
  // 103 slugs — and not some population band of our choosing.
  //
  // THE SETTINGS ARE COMPUTED, as in the second tranche. For the 66 places the nearby pool still
  // reaches (it stops at 30,000) the coordinates came from there; for the 37 below it they were
  // read from the JSON-LD of the LIVE PAGE, which is the only source that has them. Either way
  // the bearing and distance are arithmetic, not recollection.
  //
  // WHERE `adm` IS MISSING IT IS MISSING ON PURPOSE. Halayeb is claimed by both Egypt and Sudan
  // and Western Sahara's status is disputed; naming an administration there is not a weather
  // page's business. A handful of others are left out simply because I could not establish them
  // with confidence — Zafarana sits near the Suez/Red Sea boundary, Bani Walid and a few Libyan
  // and Mauritanian towns have been reassigned between districts. An omitted line costs one
  // template out of the draw; a wrong one costs the reader.

  // ── EGYPT · the Red Sea, Sinai and the Canal ─────────────────────────────────────────────
  "eg/sharm-el-sheikh": { adm: "South Sinai", climate: "red-sea",
    setting: "at the southern tip of Sinai, where the Gulf of Aqaba meets the open Red Sea", sea: "red", draw: "season", titleMonth: true },
  "eg/el-tor": { adm: "South Sinai", climate: "red-sea",
    setting: "on the Gulf of Suez under the Sinai mountains", sea: "red" },
  "eg/ras-gharib": { adm: "Red Sea", climate: "red-sea",
    setting: "on the Gulf of Suez, among the oil fields of the western shore", sea: "red" },
  "eg/al-qusayr": { adm: "Red Sea", climate: "red-sea",
    setting: "on the Red Sea coast south of Hurghada, at the end of the old desert road from the Nile", sea: "red", draw: "season", ccSuffix: true },
  "eg/ain-sukhna": { adm: "Suez", climate: "red-sea",
    setting: "on the Gulf of Suez below the Galala plateau", sea: "red", draw: "season" },
  // THREE RESORTS THAT DO NOT INDEX, and they are the strongest measured demand in the region.
  // The autocomplete probe gives Marsa Alam six of six month continuations and Dahab five of
  // six — higher than Hurghada. All three sit below PRIMARY_CITY_MIN_POP on resident
  // population, so `/weather/egypt/marsa-alam`, `/dahab` and `/nuweiba` carry `noindex, follow`
  // (checked on production). The rows are written anyway: the pages render for readers today,
  // and the day the floor learns to see something other than residents, the text is already
  // there. Worth knowing that the floor and the demand point in opposite directions here.
  "eg/marsa-alam": { adm: "Red Sea", climate: "red-sea",
    setting: "on the Red Sea coast far south of Hurghada, below the Eastern Desert hills", sea: "red", draw: "season", titleMonth: true },
  "eg/dahab": { adm: "South Sinai", climate: "red-sea",
    setting: "on the Gulf of Aqaba, between the Sinai mountains and the reef", sea: "red", draw: "season", titleMonth: true },
  "eg/nuweiba": { adm: "South Sinai", climate: "red-sea",
    setting: "on the Gulf of Aqaba, on the crossing to Aqaba", sea: "red", titleMonth: true },
  "eg/zaafarana": { climate: "red-sea",
    setting: "on the Gulf of Suez where the coast road turns inland for the Nile", sea: "red" },
  "eg/rafah": { adm: "North Sinai", climate: "mediterranean",
    setting: "on the northern Sinai coast at the Gaza border", wind: "the khamsin", ccSuffix: true },
  "eg/ash-shaykh-zuwayd": { adm: "North Sinai", climate: "mediterranean",
    setting: "on the northern Sinai coast between Arish and Rafah", wind: "the khamsin" },
  "eg/bir-al-abd": { adm: "North Sinai", climate: "mediterranean",
    setting: "on the northern Sinai coast behind the Bardawil lagoon", wind: "the khamsin" },
  "eg/al-qantarah": { adm: "Ismailia", climate: "desert",
    setting: "on the Suez Canal north of Lake Timsah", wind: "the khamsin" },
  "eg/fayid": { adm: "Ismailia", climate: "desert",
    setting: "on the Great Bitter Lake, along the canal", wind: "the khamsin" },
  "eg/abu-suweir-el-mahatta": { adm: "Ismailia", climate: "desert",
    setting: "a short way west of Ismailia on the canal road", wind: "the khamsin" },
  "eg/al-qassasin": { adm: "Ismailia", climate: "desert",
    setting: "on the sweet-water canal west of Ismailia", wind: "the khamsin" },
  "eg/at-tall-al-kabir": { adm: "Ismailia", climate: "desert",
    setting: "on the canal road where the Delta cultivation gives out", wind: "the khamsin" },

  // ── EGYPT · the Mediterranean coast and the north-west ───────────────────────────────────
  "eg/abu-qir": { adm: "Alexandria", climate: "mediterranean",
    setting: "on the headland that closes Abu Qir bay east of Alexandria", sea: "med", ccSuffix: true },
  "eg/burj-al-arab": { adm: "Alexandria", climate: "mediterranean",
    setting: "inland of the coast south-west of Alexandria" },
  "eg/burj-al-arab-al-jadidah": { adm: "Alexandria", climate: "mediterranean",
    setting: "on the desert edge south-west of Alexandria, as a planned city" },
  "eg/el-dabaa": { adm: "Matrouh", climate: "mediterranean",
    setting: "on the north-west coast between Alexandria and Marsa Matruh", sea: "med" },
  "eg/sidi-barani": { adm: "Matrouh", climate: "mediterranean",
    setting: "on the north-west coast towards the Libyan border", sea: "med" },
  "eg/siwah": { adm: "Matrouh", climate: "desert",
    setting: "in a depression below sea level in the Western Desert, among its salt lakes and palm gardens", wind: "the khamsin", draw: "season" },
  "eg/mut": { adm: "New Valley", climate: "desert",
    setting: "in the Dakhla oasis, far out in the Western Desert", wind: "the khamsin", ccSuffix: true },
  // HALAYEB IS DISPUTED between Egypt and Sudan, so this row carries no administrative line —
  // the same restraint as the Western Saharan rows. The setting names the border and nothing
  // about who administers what; the URL already says which country's tree the page sits in, and
  // the sentence has no business repeating or contesting it.
  "eg/halaib": { climate: "desert",
    setting: "on the Red Sea coast at the far southern end of the coastline, close to the Sudanese border", sea: "red" },

  // ── EGYPT · the Delta, third tranche ─────────────────────────────────────────────────────
  "eg/qillin": { adm: "Kafr el-Sheikh", climate: "delta",
    setting: "a short way south-west of Kafr el-Sheikh, in the northern Delta", wind: "the khamsin" },
  "eg/sidi-salim": { adm: "Kafr el-Sheikh", climate: "delta",
    setting: "some twenty-five kilometres north-west of Kafr el-Sheikh", wind: "the khamsin" },
  "eg/mutubas": { adm: "Kafr el-Sheikh", climate: "delta",
    setting: "on the Rosetta branch in the north-western Delta", wind: "the khamsin" },
  "eg/ar-riyad": { adm: "Kafr el-Sheikh", climate: "delta",
    setting: "a short way north of Kafr el-Sheikh, towards Lake Burullus", wind: "the khamsin" },
  "eg/sidi-ghazi": { adm: "Kafr el-Sheikh", climate: "delta",
    setting: "a short way north-east of Kafr el-Sheikh", wind: "the khamsin" },
  "eg/aga": { adm: "Dakahlia", climate: "delta",
    setting: "a short way east of Mahalla el-Kubra, in the central Delta", wind: "the khamsin", ccSuffix: true },
  "eg/mit-salsil": { adm: "Dakahlia", climate: "delta",
    setting: "in the north-eastern Delta, inland of Lake Manzala", wind: "the khamsin" },
  "eg/kafr-al-kurdi": { adm: "Dakahlia", climate: "delta",
    setting: "in the north-eastern Delta, on the canal network", wind: "the khamsin" },
  "eg/as-salahat": { adm: "Dakahlia", climate: "delta",
    setting: "some twenty-five kilometres east of Mansoura", wind: "the khamsin" },
  "eg/mahallat-damanah": { adm: "Dakahlia", climate: "delta",
    setting: "a short way east of Mansoura, among the canals", wind: "the khamsin" },
  "eg/kafr-al-battikh": { adm: "Damietta", climate: "delta",
    setting: "just west of Damietta, on the branch", wind: "the khamsin" },
  "eg/faraskur": { adm: "Damietta", climate: "delta",
    setting: "a short way upstream of Damietta on the branch", wind: "the khamsin" },
  "eg/az-zarqa": { adm: "Damietta", climate: "delta",
    setting: "in the Damietta cultivation south-west of the city", wind: "the khamsin" },
  "eg/ar-rawdah": { adm: "Damietta", climate: "delta",
    setting: "a short way south-west of Damietta", wind: "the khamsin" },
  "eg/as-sarw": { adm: "Damietta", climate: "delta",
    setting: "in the southern Damietta cultivation, back from the branch", wind: "the khamsin" },
  "eg/izbat-al-burj": { adm: "Damietta", climate: "mediterranean",
    setting: "at the mouth of the Damietta branch, where the fishing fleet lies", sea: "med" },
  "eg/as-santah": { adm: "Gharbia", climate: "delta",
    setting: "in the central Delta between Tanta and Mit Ghamr", wind: "the khamsin" },
  "eg/qutur": { adm: "Gharbia", climate: "delta",
    setting: "in the northern part of the central Delta", wind: "the khamsin" },
  "eg/kafr-saqr": { adm: "Sharqia", climate: "delta",
    setting: "in the eastern Delta north-west of Abu Kabir", wind: "the khamsin" },
  "eg/abu-hammad": { adm: "Sharqia", climate: "delta",
    setting: "in the eastern Delta north-east of Bilbeis", wind: "the khamsin" },
  "eg/awlad-saqr": { adm: "Sharqia", climate: "delta",
    setting: "in the north-eastern Delta, towards the lakes", wind: "the khamsin" },
  "eg/san-al-hajar-al-qibliyah": { adm: "Sharqia", climate: "delta",
    setting: "beside the ruin field of ancient Tanis, at the north-eastern edge of the cultivation", wind: "the khamsin" },
  "eg/munsha-at-abu-umar": { adm: "Sharqia", climate: "delta",
    setting: "in the far north-east of the Delta, towards Lake Manzala", wind: "the khamsin" },
  "eg/al-mahmudiyah": { adm: "Beheira", climate: "delta",
    setting: "on the canal that carries Nile water to Alexandria", wind: "the khamsin" },
  "eg/ar-rahmaniyah": { adm: "Beheira", climate: "delta",
    setting: "on the Rosetta branch north-east of Damanhur", wind: "the khamsin" },
  "eg/shubrakhit": { adm: "Beheira", climate: "delta",
    setting: "in the western Delta east of Damanhur", wind: "the khamsin" },
  "eg/an-nubariyah": { adm: "Beheira", climate: "desert",
    setting: "on the reclaimed land between the Delta and the desert road", wind: "the khamsin" },
  "eg/madinat-wadi-an-natrun": { adm: "Beheira", climate: "desert",
    setting: "in the Natrun depression west of the Delta, among its salt lakes and monasteries", wind: "the khamsin" },
  "eg/qaha": { adm: "Qalyubia", climate: "delta",
    setting: "at the head of the Delta north of Qalyub", wind: "the khamsin" },
  "eg/kafr-shukr": { adm: "Qalyubia", climate: "delta",
    setting: "in the southern Delta north-east of Banha", wind: "the khamsin" },
  "eg/badr": { adm: "Cairo", climate: "desert",
    setting: "on open desert east of Cairo, as a planned city", wind: "the khamsin" },

  // ── EGYPT · the Nile valley and the Faiyum, third tranche ────────────────────────────────
  "eg/al-ayyat": { adm: "Giza", climate: "nile-valley",
    setting: "on the west bank upstream of Helwan, below the pyramid fields of Dahshur and Meidum", wind: "the khamsin" },
  "eg/atfih": { adm: "Giza", climate: "nile-valley",
    setting: "on the east bank where the valley narrows south of Cairo", wind: "the khamsin" },
  "eg/yusuf-as-siddiq": { adm: "Faiyum", climate: "desert",
    setting: "in the west of the Faiyum depression, below Lake Qarun", wind: "the khamsin" },
  "eg/bani-suwayf-al-jadidah": { adm: "Beni Suef", climate: "nile-valley",
    setting: "on the desert edge east of Beni Suef, as a planned extension", wind: "the khamsin" },
  "eg/new-bani-sewif-city": { adm: "Beni Suef", climate: "nile-valley",
    setting: "on reclaimed ground at the edge of the Beni Suef cultivation", wind: "the khamsin" },
  "eg/sumusta-as-sultani": { adm: "Beni Suef", climate: "nile-valley",
    setting: "on the west bank at the southern end of the Beni Suef stretch", wind: "the khamsin" },
  "eg/al-idwah": { adm: "Minya", climate: "nile-valley",
    setting: "on the west bank at the northern edge of the Minya stretch", wind: "the khamsin" },
  "eg/bani-ubayd": { adm: "Minya", climate: "nile-valley",
    setting: "on the west bank a short way south of Minya", wind: "the khamsin" },
  "eg/an-nasiriyah": { adm: "Asyut", climate: "nile-valley",
    setting: "just north-east of Asyut, across the cultivation", wind: "the khamsin" },
  "eg/sidfa": { adm: "Asyut", climate: "nile-valley",
    setting: "on the west bank south of Asyut", wind: "the khamsin" },
  "eg/saqultah": { adm: "Sohag", climate: "nile-valley",
    setting: "on the west bank a short way north of Sohag", wind: "the khamsin" },
  "eg/dar-as-salam": { adm: "Sohag", climate: "nile-valley",
    setting: "on the east bank east of Girga", wind: "the khamsin" },
  "eg/al-waqf": { adm: "Qena", climate: "nile-valley",
    setting: "on the east bank west of Qena", wind: "the khamsin" },
  "eg/qift": { adm: "Qena", climate: "nile-valley",
    setting: "on the east bank where the desert road to the Red Sea leaves the valley", wind: "the khamsin" },
  "eg/naqadah": { adm: "Qena", climate: "nile-valley",
    setting: "on the west bank between Qena and Luxor", wind: "the khamsin" },
  "eg/at-tarif": { adm: "Luxor", climate: "nile-valley",
    setting: "on the west bank at the northern end of the Theban necropolis", wind: "the khamsin" },
  "eg/tud": { adm: "Luxor", climate: "nile-valley",
    setting: "on the east bank a short way upstream of Luxor", wind: "the khamsin" },
  "eg/al-bayadiyah": { adm: "Luxor", climate: "nile-valley",
    setting: "on the west bank just south of Luxor", wind: "the khamsin" },
  "eg/al-basaliyah-bahri": { adm: "Aswan", climate: "nile-valley",
    setting: "on the east bank between Esna and Edfu", wind: "the khamsin" },

  // ── LIBYA, third tranche ─────────────────────────────────────────────────────────────────
  "ly/qasr-al-qarabulli": { adm: "Murqub", climate: "mediterranean",
    setting: "on the coast east of Tripoli, among the olive groves", sea: "med", wind: "the ghibli" },
  "ly/az-zahra": { adm: "Jafara", climate: "mediterranean",
    setting: "on the Jefara plain a short way inland of Zawiya", wind: "the ghibli" },
  "ly/zuwarah": { adm: "Nuqat al Khams", climate: "mediterranean",
    setting: "on the western coast towards the Tunisian border", sea: "med", wind: "the ghibli" },
  "ly/sidi-bin-zinah": { adm: "Nuqat al Khams", climate: "mediterranean",
    setting: "on the far western coastal plain", wind: "the ghibli" },
  "ly/gharyan": { adm: "Jabal al Gharbi", climate: "mediterranean",
    setting: "on the northern escarpment of the Jebel Nafusa, above the Jefara plain", wind: "the ghibli", ccSuffix: true },
  "ly/yafran": { adm: "Jabal al Gharbi", climate: "mediterranean",
    setting: "on the Jebel Nafusa escarpment, among its terraces", wind: "the ghibli" },
  "ly/al-asabi-ah": { adm: "Jabal al Gharbi", climate: "mediterranean",
    setting: "on the northern slope of the Jebel Nafusa", wind: "the ghibli" },
  "ly/zintan": { adm: "Jabal al Gharbi", climate: "desert",
    setting: "on the Jebel Nafusa plateau, back from its northern edge", wind: "the ghibli", ccSuffix: true },
  "ly/nalut": { adm: "Nalut", climate: "desert",
    setting: "at the western end of the Jebel Nafusa, above the desert", wind: "the ghibli", ccSuffix: true },
  "ly/bani-walid": { climate: "desert",
    setting: "in a valley of the pre-desert south-east of Tripoli", wind: "the ghibli" },
  "ly/al-abyar": { adm: "Benghazi", climate: "mediterranean",
    setting: "on the plain east of Benghazi, below the Jebel Akhdar", wind: "the ghibli" },
  "ly/shahhat": { adm: "Jabal al Akhdar", climate: "mediterranean",
    setting: "high on the Jebel Akhdar beside the ruins of Cyrene", wind: "the ghibli", ccSuffix: true },
  "ly/al-qubbah": { adm: "Derna", climate: "mediterranean",
    setting: "on the Jebel Akhdar plateau west of Derna", wind: "the ghibli" },
  "ly/al-burayqah": { adm: "Al Wahat", climate: "desert",
    setting: "at the southern bend of the Gulf of Sirte, where the oil terminals stand", sea: "med", wind: "the ghibli" },
  "ly/hun": { adm: "Jufra", climate: "desert",
    setting: "in the Jufra oases, midway between the coast and the Fezzan", wind: "the ghibli", ccSuffix: true },
  "ly/al-ghurayfah": { climate: "desert",
    setting: "in the oases of the central Sahara, far south of the coast", wind: "the ghibli" },
  "ly/ubari": { adm: "Wadi al Hayaa", climate: "desert",
    setting: "in the Wadi al-Hayat, between the Ubari sand sea and the Messak plateau", wind: "the ghibli", ccSuffix: true },
  "ly/murzuk": { adm: "Murzuq", climate: "desert",
    setting: "on the northern edge of the Murzuq sand sea", wind: "the ghibli" },
  "ly/al-jawf": { adm: "Kufra", climate: "desert",
    setting: "in the Kufra oasis, one of the remotest inhabited places in the Sahara", wind: "the ghibli" },
  "ly/at-taj": { adm: "Kufra", climate: "desert",
    setting: "on the rise above the Kufra oasis", wind: "the ghibli" },

  // ── MAURITANIA, third tranche ────────────────────────────────────────────────────────────
  "mr/tevragh-zeina": { adm: "Nouakchott", climate: "sahel",
    setting: "in the western quarters of Nouakchott, towards the shore", wind: "the harmattan" },
  "mr/atar": { adm: "Adrar", climate: "desert",
    setting: "at the foot of the Adrar plateau, where the road to the old caravan towns begins", wind: "the harmattan", ccSuffix: true },
  "mr/boutilimitt": { adm: "Trarza", climate: "sahel",
    setting: "on the sandy plain east of the Senegal delta", wind: "the harmattan" },
  "mr/tekane": { adm: "Trarza", climate: "sahel",
    setting: "in the irrigated land north of the Senegal River", wind: "the harmattan" },
  "mr/selibaby": { adm: "Guidimaka", climate: "sahel",
    setting: "in the far south, in the greener country near the Senegal and Mali borders", wind: "the harmattan" },
  "mr/guerou": { adm: "Assaba", climate: "sahel",
    setting: "on the road east through the Assaba hills", wind: "the harmattan" },
  "mr/ayoun-el-atrous": { adm: "Hodh El Gharbi", climate: "sahel",
    setting: "on the escarpment of the eastern Sahel, on the road to Mali", wind: "the harmattan" },
  "mr/bougadoum": { adm: "Hodh Ech Chargui", climate: "sahel",
    setting: "in the far south-east, close to the Malian border", wind: "the harmattan" },
  "mr/el-ayoun": { climate: "sahel",
    setting: "in the southern Sahel, inland from the Senegal River", wind: "the harmattan" },

  // ── WESTERN SAHARA, third tranche ────────────────────────────────────────────────────────
  // No administrative line here either, for the reason given on `adm`.
  "eh/boujdour": { climate: "atlantic-desert",
    setting: "on a low cape of the Atlantic coast, south of the Saquia el-Hamra", sea: "atlantic" },
  "eh/el-marsa": { climate: "atlantic-desert",
    setting: "at the port on the Atlantic shore west of Laayoune", sea: "atlantic" },
};

/** The climate type in the words an English weather page uses. */
export const CLIMATE_NA_NAME: Readonly<Record<ClimateNA, string>> = {
  desert: "hot desert climate",
  "nile-valley": "hot desert climate of the Nile valley",
  delta: "Delta climate",
  mediterranean: "Mediterranean climate",
  "red-sea": "Red Sea desert climate",
  sahel: "Sahelian climate",
  "atlantic-desert": "cool-coast desert climate",
};

/** What the climate type DOES to the weather, in one clause. The label alone is a tag; the
 *  mechanism behind it is what is worth reading, and it does not change between crawls. No
 *  figure the page already prints, no colon, no full sentence. */
export const CLIMATE_NA_MECH: Readonly<Record<ClimateNA, string>> = {
  desert:
    "rain is close to an accident of the calendar and the day is governed by how far the temperature falls once the sun is off the sand",
  "nile-valley":
    "a thread of irrigated ground runs through open desert, so the air is dry, the sun unfiltered, and the river itself the only thing moderating the afternoon",
  delta:
    "the sea and the standing water of the lakes keep the air humid, which softens the summer against Upper Egypt and fills the winter mornings with fog",
  mediterranean:
    "the summer is the dry season and almost all the rain falls between late autumn and early spring, often in a handful of heavy days",
  "red-sea":
    "it almost never rains, the sea is warm enough to swim in every month of the year, and a steady northerly does most of the work of making the heat bearable",
  sahel:
    "the year divides into a long dry season and a short rainy one, and the dust carried down from the Sahara matters as much to a day as the temperature",
  "atlantic-desert":
    "a cold current runs along the shore and holds the air far below what the latitude would suggest, at the price of frequent sea fog and a wind that rarely drops",
};

/** THE SECOND MECHANISM — another face of the same climate.
 *
 *  Two and not one because the same city appears on twenty-one views, and the French layer
 *  measured one city closing six of six paragraphs on the same clause. A reader moving from the
 *  radar page to the pollen page read it again word for word. The alternation is taken from the
 *  RANK of the view rather than a hash: on a hash it was still four times in five. */
export const CLIMATE_NA_MECH_2: Readonly<Record<ClimateNA, string>> = {
  desert:
    "the gap between afternoon and dawn does more to a day than the season does, and dust in the air decides how hard the sun feels",
  "nile-valley":
    "the valley funnels the wind along its own axis, and the desert on either side heats and cools far faster than the cultivated strip between",
  delta:
    "winter mornings start under fog that the sun burns off late, and the humidity makes a summer afternoon feel hotter than the reading",
  mediterranean:
    "the sea keeps both extremes in check, so the hottest days come when the wind turns and blows off the land instead of the water",
  "red-sea":
    "the water holds its heat long after the air has cooled, which is why the autumn stays swimmable well past the point the days have shortened",
  sahel:
    "the rains arrive from the south in a narrow band of weeks and the rest of the year is decided by how much dust the wind is carrying",
  "atlantic-desert":
    "a few kilometres inland the same day is a different one, hotter and clearer, because the cold air is a shallow layer held against the shore",
};

/** The key `<cc>/<slug>` of a place, in the order a lookup should try it: the canonical stored
 *  slug first, then slugify(name) for places geocoded on the fly. Re-implemented here rather
 *  than imported from city-desc-overrides, which drags 22 MB of portraits behind it. */
function naKeys(cc: string, name: string, slug?: string): string[] {
  const c = cc.toLowerCase();
  const keys: string[] = [];
  if (slug) keys.push(`${c}/${slug.toLowerCase()}`);
  const bySlugify = `${c}/${slugify(name)}`;
  if (!keys.includes(bySlugify)) keys.push(bySlugify);
  return keys;
}

export interface NaCityRef {
  countryCode?: string;
  name: string;
  slug?: string;
  /** A shadowed same-name twin must never inherit the main place's row — same rule as
   *  city-desc-overrides, and for the same reason. */
  shadowed?: boolean;
}

/** The row for a place, or undefined. Answers only for EG, LY, MR and EH; the language gate
 *  belongs to the caller, which alone knows what language the page is rendering in. */
export function naCityFacts(place: NaCityRef): NaCityFacts | undefined {
  if (place.shadowed) return undefined;
  const cc = place.countryCode;
  if (!cc || !NAFRICA_EN_CC.has(cc.toUpperCase())) return undefined;
  for (const key of naKeys(cc, place.name, place.slug)) {
    const row = NAFRICA_EN_CITIES[key];
    if (row) return row;
  }
  return undefined;
}

/** True when this page should read this layer: the language IS English and the place is in one
 *  of the four countries. Both conditions, never one. */
export function isEnglishNorthAfricaPage(lang: string, countryCode?: string): boolean {
  return lang === "en" && !!countryCode && NAFRICA_EN_CC.has(countryCode.toUpperCase());
}
