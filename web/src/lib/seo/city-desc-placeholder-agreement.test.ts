// Does anything hang off a BARE `{name}` that agrees with the name the runtime substitutes?
//
// The city profiles fill `{name}` with the already-localized city name and never inflect it.
// That is safe for the name itself — and unsafe for the word NEXT to it, because in a language
// with gender agreement the predicate agrees with its subject, and the subject here is a name
// whose gender the template cannot know. Bulgarian shipped `{name} е потънал` (masculine) on
// Москва (feminine) and `{name} е кацнал` on Найроби (neuter); the source line looks perfectly
// good, which is exactly why no other guard sees it.
//
// The safe shapes, all three already used in the corpus and none of them flagged here:
//   • a HEAD WORD before the placeholder carries the agreement — `Градът {name} е построен`,
//     `місто {name}`, Arabic `مدينة {name}`;
//   • a finite present verb, which in these languages does not agree — `{name} лежи/leży/leží`;
//   • a locative preposition, which makes the placeholder an adverbial and not the subject, so
//     `в {name} е горещо` is impersonal and correct for every city;
//   • an ATTRIBUTIVE adjective, whose gender comes from the noun it modifies and not from the
//     name — `{name} е пустинен град` is right however the name inflects, and is in fact the
//     repair this guard pushes towards.
//
// ── HOW "AGREES" IS DECIDED ────────────────────────────────────────────────────────────────
// Not from a hand-written adjective list. A list only ever measures itself: on this corpus a
// 27-word list found 48 places and a longer one 242, and neither number was the corpus. A word
// counts as agreeing here when its GENDER SIBLINGS are attested in the same language's own
// text — `расположен` agrees because `расположена` is in the corpus, `лежит` does not because
// `лежита` is nowhere. That reads the language instead of the probe, and it keeps working when
// a new batch brings new vocabulary. Only gender suffixes are paired, never plural ones, or
// `مناخ`/`مناخات` (climate/climates) would masquerade as a paradigm.
//
// Attributive is told from predicative by what comes AFTER the candidate: a preposition, a
// conjunction or the end of the clause means nothing else can be carrying the gender.
//
// ── WHAT THIS GUARD DOES NOT SEE ───────────────────────────────────────────────────────────
// Agreement also travels further than one word: to a second, conjoined participle, and to the
// clitics (`го`/`я`, `му`/`ѝ`). Six Bulgarian places were wrong only in a clitic. Those need a
// reader, not a regex; this guard covers the construction named in the brief — a congruent word
// sitting directly on the placeholder — and the counts below are floors, not totals.
//
// The ratchet also counts per language and not per place, so a batch that repairs one place and
// introduces another reads as standstill while the SET rotates underneath. Bulgarian is pinned
// by name (REPAIRED_BG at the foot of this file) for exactly that reason; a language repaired
// in future should get the same treatment rather than relying on its total alone.
//
// The count is a RATCHET, not a zero: 44 Bulgarian places were repaired and are named at the
// foot of this file, but every language keeps a measured backlog that may shrink and never grow.
// Lower a baseline when you repair a language — the failure message prints the number to write.
import { describe, it, expect } from "vitest";
import { cityDescOverride, CITY_DESC_OVERRIDE_KEYS } from "./city-desc-overrides";

/** Private-use sentinel — stands in for the substituted name, cannot occur in the prose. */
const NAME = "";

/** Letter run, Unicode-aware. `\b` in JavaScript is ASCII-only and would never match Cyrillic. */
const WORD = "[\\p{L}\\p{M}'’\\-]+";

interface Spec {
  /** Gender endings only — never plural, or noun sg/pl pairs look like a paradigm. */
  suffixes: string[];
  /** Nouns that, placed before the placeholder, take the agreement onto themselves. */
  heads: string[];
  /** Copulas that may stand between the placeholder and the predicate. */
  copulas: string[];
  /** Prepositions that make the placeholder an adverbial — then nothing agrees with it. */
  locatives: string[];
  /** Function words which, following the candidate, prove it is not attributive. */
  followers: string[];
}

const w = (s: string) => s.split(/\s+/).filter(Boolean);

const AGREEMENT: Record<string, Spec> = {
  bg: {
    suffixes: ["", "а", "о"],
    heads: w("град градът града градче село столица столицата квартал кварталът"),
    copulas: w("е си остава става"),
    locatives: w("в във на при край покрай около над под из"),
    followers: w(`и на от в във а по през с със до да между над към край за върху около под
      при покрай отвъд насред но или защото затова докато макар че като там тук почти дори
      вече само още отколкото освен въпреки заради срещу иззад`),
  },
  ru: {
    suffixes: ["", "а", "о", "ый", "ая", "ое"],
    heads: w("город Город города городе городом"),
    copulas: [],
    locatives: w("в во на у при близ под над вокруг"),
    followers: w(`и на в во а с со по от к ко у не между над из за до чем что там где почти
      около под при вокруг или но поэтому потому хотя как так лишь даже ещё вдоль сквозь`),
  },
  uk: {
    suffixes: ["", "а", "о", "ий", "е"],
    heads: w("місто Місто міста місті містом"),
    copulas: w("є"),
    locatives: w("в у на при біля під над довкола поблизу"),
    followers: w(`на а і й з із зі до в у від що та тут де за між не ніж над як там майже під
      при біля або але тому хоча поблизу крім попри вздовж понад`),
  },
  pl: {
    suffixes: ["", "a", "o"],
    // `port` is a head noun here for the same reason `miasto` is: it names the settlement and
    // brings its own gender (`{name} to port w murach`, `{name}, port i stolica Kantabrii`).
    // It has to be listed explicitly because Polish suffixes are ["", "a", "o"], so the sibling
    // test pairs the common noun `port` with the PROPER NAME `porto` — Porto Alegre in batch-19
    // plus Porto Grande in batch-25 put `porto` at two attestations and invented a paradigm that
    // does not exist. Two correct corpus paragraphs were flagged by that alone.
    heads: w("miasto Miasto miasta mieście miastem port"),
    copulas: w("jest to pozostaje"),
    locatives: w("w we na przy pod nad wokół koło"),
    followers: w(`i na w we a z ze od do nad przez po niż gdzie tu tam między nie u za znad
      pod przy albo ale więc choć jak prawie wokół wzdłuż mimo dzięki`),
  },
  cs: {
    suffixes: ["", "a", "o", "ý", "á", "é"],
    heads: w("město Město města městě městem"),
    copulas: w("je byl byla bylo zůstává"),
    locatives: w("v ve na u při pod nad kolem"),
    followers: w(`a na v ve od do s se mezi po než k ke kde tu tam z ze nad za u při pod nebo
      ale protože jak téměř kolem okolo podél přes díky`),
  },
  sk: {
    suffixes: ["", "a", "o", "ý", "á", "é"],
    heads: w("mesto Mesto mesta meste mestom"),
    copulas: w("je bol bola bolo zostáva"),
    locatives: w("v vo na pri pod nad okolo"),
    followers: w(`a na v vo od do s so medzi z zo po než kde tu tam nad pri za k ku pod alebo
      ale pretože ako takmer okolo pozdĺž cez vďaka`),
  },
  sl: {
    suffixes: ["", "a", "o"],
    heads: w("mesto Mesto mesta mestu mestom"),
    copulas: w("je ostaja"),
    locatives: w("v na pri pod nad okoli ob"),
    followers: w(`in v na pa od z s ob med do kjer kot po nad za bolj proti čez pod pri ali a
      ker kako skoraj okoli tu tam vzdolž kljub`),
  },
  hr: {
    suffixes: ["", "a", "o"],
    heads: w("grad Grad grada gradu gradom"),
    copulas: w("je ostaje"),
    locatives: w("u na pri pod nad oko kraj"),
    followers: w(`i u na a od s sa do uz između dok gdje nego prema pa za nad pod pri ili ali
      jer kao gotovo oko tu tamo preko uzduž unatoč`),
  },
  ro: {
    suffixes: ["", "ă"],
    // The GENITIVE `orașului` has to be listed beside the nominative, because Romanian puts the
    // common noun in the genitive exactly where this probe looks: `clima orașului {name}` —
    // "the climate of the city {name}". There the head is `orașului` and it owns the agreement,
    // so `aflat` in us/tallahassee is masculine for `orașului`, not for the name. Without the
    // genitive the probe saw a bare placeholder and flagged a correct paragraph. A native
    // reading of all 23 attestations of the aflat/aflată/aflate family found NONE hanging off a
    // bare {name}: every one agrees with an immediately preceding common noun.
    heads: w("orașul oraș Orașul Oraş oraşul orașului oraşului"),
    copulas: w("este e rămâne"),
    locatives: w("în la pe lângă sub peste"),
    followers: w(`de și în pe mai din la cu iar până spre între decât unde după ca sau dar
      pentru sub peste aproape prin către dinspre lângă precum deși`),
  },
  lt: {
    suffixes: ["as", "a", "is", "ė"],
    heads: w("miestas Miestas miesto mieste miestą"),
    copulas: w("yra"),
    locatives: w("prie ties netoli aplink virš po"),
    followers: w(`ir į iš su prie nuo per po už kur bet arba kaip beveik virš ties tarp aplink
      link ant apie nors todėl`),
  },
  lv: {
    suffixes: ["s", "a"],
    heads: w("pilsēta Pilsēta pilsētas pilsētā"),
    copulas: w("ir"),
    locatives: w("pie netālu ap virs zem gar"),
    followers: w(`un uz no ar pie pēc pār zem kur bet vai kā gandrīz ap starp gar virs līdz
      caur pret tomēr jo`),
  },
  el: {
    suffixes: ["ος", "η", "ο"],
    heads: w("πόλη Πόλη πόλης η ο το Η Ο Το"),
    copulas: w("είναι"),
    locatives: w("στη στο στον στην σε κοντά γύρω πάνω κάτω"),
    followers: w(`και σε στη στο στον στην από με για ως όπου αλλά ή σχεδόν γύρω πάνω κάτω
      μεταξύ προς μέσα έξω παρά ενώ καθώς`),
  },
  is: {
    suffixes: ["ur", "", "t"],
    heads: w("borgin Borgin borg bærinn Bærinn"),
    copulas: w("er"),
    locatives: w("í á við hjá undir yfir umhverfis"),
    followers: w(`og í á við frá með til um yfir undir þar en eða næstum milli hjá gegnum
      vegna þótt meðan gegn`),
  },
  ca: {
    suffixes: ["", "a"],
    heads: w("ciutat la La"),
    copulas: w("és està"),
    locatives: w("a en prop sobre sota vora"),
    followers: w(`i a de en amb per des fins on però o gairebé sobre sota entre cap vora
      durant malgrat mentre com`),
  },
  es: {
    suffixes: ["o", "a"],
    heads: w("ciudad la La"),
    copulas: w("es está"),
    locatives: w("en a cerca sobre bajo junto"),
    followers: w(`y en de a con por desde hasta donde pero o casi sobre bajo entre hacia junto
      durante aunque mientras como`),
  },
  pt: {
    suffixes: ["o", "a"],
    heads: w("cidade a A"),
    copulas: w("é está"),
    locatives: w("em no na perto sobre sob junto"),
    followers: w(`e em de a com por desde até onde mas ou quase sobre sob entre para junto no
      na durante embora enquanto como`),
  },
  it: {
    suffixes: ["o", "a"],
    heads: w("città la La"),
    copulas: w("è"),
    locatives: w("a in presso sopra sotto vicino"),
    followers: w(`e in a di con per da fino dove ma o quasi sopra sotto tra fra verso presso
      nel nella sul sulla durante benché mentre come`),
  },
  fr: {
    suffixes: ["", "e"],
    heads: w("ville la La"),
    copulas: w("est"),
    locatives: w("à en dans près sur sous autour"),
    followers: w(`et à en de du dans avec par depuis jusqu où mais ou presque sur sous entre
      vers près au aux pendant bien tandis comme`),
  },
  // The Scandinavian three mark the PREDICATIVE adjective for gender (common vs neuter), which
  // is the same hazard in a different word class: Norwegian ships `varm` 13 times and `varmt`
  // 16 times on a bare placeholder — the same stem in both genders is the proof that the
  // gender was guessed per city. German and Dutch are deliberately absent: their predicative
  // adjective does not inflect ("Die Stadt ist warm", "Der Ort ist warm").
  nb: {
    suffixes: ["", "t"],
    heads: w("byen by Byen stedet Stedet"),
    copulas: w("er blir forblir"),
    locatives: w("i på ved utenfor nær under over rundt"),
    followers: w(`og i på ved til fra med for av som men eller nesten hele året gjennom mellom
      under over mot langs etter før enn der hvor fordi selv om`),
  },
  da: {
    suffixes: ["", "t"],
    heads: w("byen by Byen"),
    copulas: w("er bliver forbliver"),
    locatives: w("i på ved uden nær under over omkring"),
    followers: w(`og i på ved til fra med for af som men eller næsten hele året gennem mellem
      under over mod langs efter før end der hvor fordi selv om`),
  },
  sv: {
    suffixes: ["", "t"],
    heads: w("staden stad Staden"),
    copulas: w("är blir förblir"),
    locatives: w("i på vid nära under över runt"),
    followers: w(`och i på vid till från med för av som men eller nästan hela året genom mellan
      under över mot längs efter före än där var eftersom trots`),
  },
  ar: {
    suffixes: ["", "ة"],
    heads: w("مدينة المدينة بمدينة ومدينة لمدينة"),
    copulas: [],
    locatives: w("في على عند قرب حول فوق تحت بين"),
    followers: w(`و في على من إلى عند بين حول فوق تحت قرب مع أو لكن حيث نحو خلال عبر طوال رغم
      بينما كما حتى منذ`),
  },
};

/**
 * Highest number of bare-placeholder agreements each language may still carry.
 *
 * Each is the measured backlog on the day the guard landed (bg after its repair), and none of
 * them is a target: those paragraphs read correctly today only because the name that happens to
 * be substituted happens to carry that gender. Repair a language, then lower its number here.
 */
const BASELINE: Record<string, number> = {
  ar: 9,
  bg: 30,
  ca: 7,
  cs: 64,
  da: 61,
  el: 1,
  // es 55 → 56 with batch 23, and the addition is this guard building a paradigm out of two
  // UNRELATED roles. `conocido` occurs exactly twice in the Spanish corpus and neither is a
  // predicative at a name: `cz/ostrava` (batch 23) has `un ancho paso natural conocido como la
  // Puerta de Moravia` and `cl/copiapo` has `un pueblo minero … conocido fuera de Chile` — both
  // attributive to a masculine common noun. That second attestation is all it took to make
  // `conocida` in co/medellin look like one half of a gender pair.
  // A native reading of all 56 found 41 of the same shape and every one of them FEMININE, none
  // masculine: Spanish agrees with the elided `ciudad`, which the RAE records as available for
  // any city name regardless of its ending. So unlike Bulgarian — where the same stem appeared
  // in both genders and the paragraphs really were guesses — the Spanish corpus is uniformly
  // RIGHT here. (Of the rest, 13 are the probe pairing the verb `descansa` with the NOUN
  // `descanso`, the same shape as the pl `port`/`porto` trap, and 2 are role errors like
  // `El Dijle atraviesa {name} repartido`, where the river carries the gender.)
  // Whether `es` belongs in this guard at all is open and wants a second reader; until then the
  // number stands, because the one place Spanish must stay careful is a place that is NOT a city
  // (`us/manhattan` writes `Distrito insular y alargado …, {name} está delimitado`).
  es: 56,
  // fr 36 → 45 with batch 23, and this is the clearest case in the table that the number is not
  // a defect count. All nine additions sit in the CORPUS, not in the batch, and a native reading
  // of every one returned FEHLALARM. The four sibling attestations the guard built the paradigm
  // from come from four unrelated roles: `pl/katowice` `sous un anticyclone installé` (attributive
  // to a masculine weather noun), `es/santiago-de-compostela` `Les nuages qui ont traversé
  // l'océan` (active perfect with avoir — invariable by rule, carries no gender at all),
  // `gb/swindon` `Un ancien bourg de marché installé` (attributive), and `id/pangkalpinang`
  // `quand la traversée vers Sumatra devient rude` — which is the NOUN.
  // The structural point, measured over all 1,645 French paragraphs: 192 carry a feminine
  // agreement at a bare {name}, and exactly ONE is masculine (`us/manhattan` `{name} est bordé`,
  // where the masculine apposition `Long arrondissement insulaire de New York` stands in front and
  // legitimately governs it). Zero uncovered masculines. That is not scatter from guessed genders
  // — which is what the guard was built for in Bulgarian, where Москва is lexically feminine and
  // Найроби neuter and the writer cannot choose — but one house rule applied throughout: French
  // toponyms carry NO gender in the lexicon, so agreement goes to the elided head `la ville`,
  // which is true for every value this placeholder can take.
  // French has exactly one countable exception: names whose masculine article is part of the name,
  // where the article governs instead (`Le Havre est situé`). In the corpus that is six places —
  // fr/le-havre, fr/le-mans, tn/le-bardo, tn/le-kram by slug, plus eg/cairo (Le Caire) and
  // za/cape-town (Le Cap) through CITY_EXONYMS. Five are already solved with a finite verb.
  // The sixth, za/cape-town, really was wrong (`Blottie` for masculine Le Cap) and is now fixed —
  // but NOT the way it was first proposed, and the reason is this guard's own threshold. Turning
  // the participle around to `Blotti` would have given `blotti` its SECOND attestation (the first
  // is tn/mahdia `le port de pêche blotti`, where it agrees with `port`), and that would have
  // retroactively made the CORRECT `mn/ulan-bator` (`{name} est blottie dans la vallée`) a finding:
  // 45 → 46. The second reader measured it before it was written. The repair therefore REMOVES the
  // agreement instead of reversing it — `Blottie entre` became `Entre`, a purely prepositional
  // opening — which is also what the house rule above actually demands: nothing that agrees may
  // hang off a bare {name}, and a masculine participle still agrees. The number stays 45; this
  // guard never saw za/cape-town at all, because it reads forward from {name} and the participle
  // stood in front of it.
  // Lower this number to 36 once that narrow check replaces the blanket one.
  fr: 45,
  hr: 31,
  // is 28 → 14 after the repair of 02.10., and the repair is NOT the one that was first proposed.
  // A second Icelandic reader rejected the neuter direction with the decisive argument: `heitt` is
  // the SAME claim with a different value. Icelandic kept the full three-gender system WITH number
  // agreement, so there is no unmarked predicative slot — and this app fills the slot with all
  // three genders and a PLURAL: its own Icelandic exonyms include Stokkhólmur (m.), Róm (f.),
  // Haag/Búkarest (n.) and Feneyjar (Venice, f. PLURAL). No singular form can be right for every
  // value. The proof was already live: se/stockholm wrote `er {name} byggð`, which renders
  // "Stokkhólmur er byggð" — a masculine name with a feminine participle, and `byggt` would have
  // been just as wrong. That is why the earlier note's "zero neuter predicatives at a place name"
  // is not a gap to be filled but the answer itself.
  // The remedy is the HEAD NOUN, which has 15 positive attestations here (`Bærinn {name} er
  // þéttbyggður`, `Borgin {name} flýtur` — the latter for Venice, where the plural name makes any
  // singular impossible) and is exactly what `is.heads` below already lists. `borg` is invariably
  // feminine, so every adjective form stayed untouched: 33 places got one word inserted, nothing
  // else. The guard sees 14 of what is left; the 5 cases with a PREPOSED participle it cannot see
  // at all, because it reads forward from {name} — the same blind spot as za/cape-town in `fr`.
  // Earlier history: is 27 → 28 with batch 23, both additions adverbial. `klífur {name} bratt frá árflötunum` and
  // `klifrar {name} bratt frá höfninni` use `bratt` as the invariable MANNER ADVERB to klífa /
  // klifra ("climbs steeply"), which Icelandic builds out of the neuter — so it asserts no
  // gender at all, and a feminine name would still take `bratt`, not `brött`. Note the reason
  // carefully: this is NOT the Scandinavian rule that a place name takes the neuter predicative.
  // A native count of all 28 found ZERO neuter predicatives at a name in Icelandic — the rule has
  // no attestation here, unlike Norwegian below. What the 28 really are: 13 genuine FEMININE
  // agreements at a bare placeholder (`er {name} heit og rök`, the real Icelandic backlog),
  // 7 attributive, 5 the preterite `reis` wrongly paired with the participle `reist`, 3 adverbial.
  // The trigger was again a 1 → 2 crossing: `brattur` occurs twice, both ATTRIBUTIVE to a
  // masculine noun (batch-22 `Brattur fjallgarður`, batch-23 `Brattur höfði`).
  is: 14,
  it: 69,
  lt: 1,
  lv: 14,
  // nb 47 → 48 with batch 23, and here the Scandinavian rule really does apply: `ligger {name}
  // åpent mot vest` is a predicative to the name, and at a bare place name Bokmål requires the
  // NEUTER. A native count of the predicative slot gives 46 neuter against 22 common gender —
  // and all 22 sit in batches 01–04 in one single template (`er {name} varm/het og fuktig`),
  // which is the known open nb backlog. From batch 05 on it is 44 neuter to 0. `åpen` never
  // occurs in that slot at all. Icelandic above looks like the same rule and is not: there the
  // reading was adverbial and the neuter predicative has no attestation whatsoever.
  // AND it STAYS 48 after the 22 Norwegian places were repaired on 02.10. — do not try to lower it.
  // The repair swapped `varm` for `varmt` and `het` for `hett`, which is the correct Bokmål at a
  // bare place name (a third reader measured 46 neuter against 22 common gender, with all 22 inside
  // batches 01–04 in one template, and 44:0 from batch 05 on). But `varmt` has `varm` as an attested
  // sibling just as `varm` had `varmt`, so the paragraph is still a hit — the guard now flags text
  // that is RIGHT. That is the same conclusion the Swedish reading reached for sv 22: what is wrong
  // there is the specification, not the text. Repairing Norwegian therefore moves the number by
  // zero, and a future attempt to "clean up" this baseline would be chasing correct paragraphs.
  // Still open, and deliberately NOT in this round: six more places in other constructions
  // (bs/nassau, kh/phnom-penh, pa/panama-city, jm/montego-bay, th/krabi, br/recife) which the
  // V2-inversion probe cannot see. They have one gate so far.
  nb: 48,
  // pl 9 → 10 with batch 25, and the addition is this guard's own blind spot, not a new defect.
  // (ro went the other way: it was raised to 40 for `jp/ishigaki` and is now back down to 35,
  // because listing the Romanian GENITIVE `orașului` in ro.heads above resolved that case
  // mechanically along with five more — `destul` in jp/ishigaki hangs off `orașului {name}`, so
  // the head was there all along and the probe simply could not see it. Six paragraphs stopped
  // being findings and none started: bg/plovdiv, cn/changsha, cn/hohhot, jp/ishigaki,
  // us/long-beach, us/tallahassee. The Romanian note below is kept because it records WHY
  // `de` must stay in ro.followers.)
  // Read in the sentence before the numbers were raised:
  //   • pl `mx/cozumel`: `{name} to niska, płaska wyspa wapienna` — `niska` is ATTRIBUTIVE to
  //     `wyspa`. The attributive filter below cannot see it: WORD excludes the comma, so `gap`
  //     comes back empty, `next` undefined, and `if (next && …)` never fires. Same shape as
  //     `ca/repentigny` in the sv backlog (`flack, lågt liggande mark`). Widening the gap to
  //     swallow punctuation would fix both and LOSE real hits — `{name} jest ciepły, wilgotny i
  //     suchy` has the same surface and does agree — so the filter stays as it is.
  //   • ro `jp/ishigaki`: `destul de înaltă ca pâraiele să se nască` — `destul de` is the fixed
  //     invariable adverbial ("enough"), and `înaltă` agrees with `partea`, not with the name.
  //     `de` has to stay in ro.followers: `{name} este ferit de vânt` is a real agreement.
  // Both paragraphs were read by two native readers each and both are correct Polish/Romanian.
  // Lower these again if the filter ever learns to look past a comma to the noun that follows.
  pl: 10,
  pt: 20,
  ro: 35,
  ru: 15,
  sk: 26,
  sl: 40,
  sv: 22,
  uk: 10,
};

/** Rebuild the place the lookup expects from a key (same shape as city-desc-overrides.test). */
function placeOf(key: string) {
  const [cc, slug] = key.split("/");
  return { countryCode: cc.toUpperCase(), name: slug, slug };
}

/** Every template of one language, with the name replaced by the sentinel. */
function templatesOf(lang: string): Array<[string, string]> {
  return CITY_DESC_OVERRIDE_KEYS.map(
    (key) => [key, cityDescOverride(placeOf(key), lang, NAME)!] as [string, string],
  );
}

/** Word counts across one language's whole corpus — the evidence the sibling test reads. */
function vocabularyOf(texts: string[]): Map<string, number> {
  const re = new RegExp(WORD, "gu");
  const voc = new Map<string, number>();
  for (const t of texts) {
    for (const m of t.toLowerCase().matchAll(re)) voc.set(m[0], (voc.get(m[0]) ?? 0) + 1);
  }
  return voc;
}

/**
 * Does `word` inflect for gender here, judged by whether its siblings are attested?
 * A sibling must appear at least twice, so one typo cannot invent a paradigm.
 */
function genderSiblings(word: string, suffixes: string[], voc: Map<string, number>): string[] {
  const lower = word.toLowerCase();
  const found = new Set<string>();
  for (const s of suffixes) {
    if (s && !lower.endsWith(s)) continue;
    const stem = s ? lower.slice(0, lower.length - s.length) : lower;
    if (stem.length < 4) continue;
    // A stem that ends at a HYPHEN means the "suffix" was a separate word, not an ending. WORD
    // includes the hyphen, so Portuguese enclisis reads as one token: `ocupa-o` / `ocupa-a` look
    // like a masculine/feminine pair, but the -o is an accusative clitic whose gender comes from
    // its antecedent earlier in the sentence and can never agree with the subject {name}.
    // 59 such forms are in the corpus, 6 of them directly after the placeholder, and the
    // structurally identical tr/kusadasi has sat there unflagged all along.
    if (stem.endsWith("-")) continue;
    for (const s2 of suffixes) {
      if (s2 === s) continue;
      const sibling = stem + s2;
      if (sibling !== lower && (voc.get(sibling) ?? 0) >= 2) found.add(sibling);
    }
  }
  return [...found];
}

/** Every bare-placeholder agreement in one language, as readable lines. Memoized: the scan
 *  rebuilds a 1,500-paragraph vocabulary per language and several tests below ask for it. */
const cache = new Map<string, string[]>();
function findingsFor(lang: string): string[] {
  const hit = cache.get(lang);
  if (hit) return hit;
  const out = scanFor(lang);
  cache.set(lang, out);
  return out;
}

function scanFor(lang: string): string[] {
  const spec = AGREEMENT[lang];
  const templates = templatesOf(lang);
  const voc = vocabularyOf(templates.map(([, t]) => t));
  const heads = new Set(spec.heads.map((h) => h.toLowerCase()));
  const locatives = new Set(spec.locatives.map((p) => p.toLowerCase()));
  const followers = new Set(spec.followers.map((f) => f.toLowerCase()));
  const copula = spec.copulas.length ? `(?:(?:${spec.copulas.join("|")})\\s+)?` : "";
  // No /g on these: a sticky lastIndex silently under-counts across repeated calls.
  const after = new RegExp(`^${NAME}[,;]?\\s+${copula}(${WORD})(\\s*)(${WORD})?`, "u");
  const before = new RegExp(`(${WORD})\\s+$`, "u");

  const out: string[] = [];
  for (const [key, text] of templates) {
    for (let at = text.indexOf(NAME); at >= 0; at = text.indexOf(NAME, at + 1)) {
      const prev = before.exec(text.slice(Math.max(0, at - 40), at))?.[1]?.toLowerCase();
      if (prev && (heads.has(prev) || locatives.has(prev))) continue;
      const m = after.exec(text.slice(at));
      if (!m) continue;
      const [, candidate, gap, next] = m;
      // Attributive — the following noun carries the gender, so the name never does.
      if (next && gap.length > 0 && !followers.has(next.toLowerCase())) continue;
      // A head noun as predicate nominative brings its own gender: `{name} е град на …` is
      // safe. It has to be skipped explicitly because Bulgarian's postposed article makes
      // град/града look exactly like a masculine/feminine pair to the sibling test.
      if (heads.has(candidate.toLowerCase())) continue;
      const siblings = genderSiblings(candidate, spec.suffixes, voc);
      if (siblings.length) {
        out.push(`${key}: "${candidate}" (siblings: ${siblings.slice(0, 3).join(", ")})`);
      }
    }
  }
  return out;
}

describe("city profiles: nothing that agrees may hang off a bare {name}", () => {
  it("the probe reaches the corpus at all", () => {
    // A probe that quietly finds nothing passes every ratchet below. Prove it can see the
    // placeholder, the vocabulary and a real paradigm before trusting any count.
    expect(CITY_DESC_OVERRIDE_KEYS.length).toBeGreaterThan(1000);
    const bg = templatesOf("bg");
    expect(bg.every(([, t]) => t.includes(NAME)), "a template lost the placeholder").toBe(true);
    const voc = vocabularyOf(bg.map(([, t]) => t));
    expect(voc.size, "Bulgarian vocabulary looks empty").toBeGreaterThan(2000);
    // горещ/гореща/горещо are all attested, so the sibling test must accept the word …
    expect(genderSiblings("горещ", AGREEMENT.bg.suffixes, voc).length).toBeGreaterThan(0);
    // … and must reject a present-tense verb, which has no gender siblings anywhere.
    expect(genderSiblings("лежи", AGREEMENT.bg.suffixes, voc)).toEqual([]);
  });

  it("every language in the table is one the site actually publishes", () => {
    // The lookup falls back to English, so "is it truthy" would pass for a typo like "cz-CZ".
    // Compare against the English instead: a real translation differs from it.
    const key = CITY_DESC_OVERRIDE_KEYS[0];
    const en = cityDescOverride(placeOf(key), "en", "X");
    for (const lang of Object.keys(AGREEMENT)) {
      const s = cityDescOverride(placeOf(key), lang, "X");
      expect(s, `${lang}: falls back to English — the language code is wrong`).not.toBe(en);
    }
    expect(Object.keys(BASELINE).sort()).toEqual(Object.keys(AGREEMENT).sort());
  });

  it("carries no more bare-placeholder agreements than its baseline, per language", () => {
    const measured: Record<string, number> = {};
    const detail: string[] = [];
    for (const lang of Object.keys(AGREEMENT)) {
      const hits = findingsFor(lang);
      measured[lang] = hits.length;
      if (hits.length > BASELINE[lang]) {
        detail.push(
          `${lang}: ${hits.length} > baseline ${BASELINE[lang]}`,
          ...hits.slice(0, 12).map((h) => `    ${h}`),
        );
      }
    }
    expect(detail.join("\n"), `measured = ${JSON.stringify(measured)}`).toBe("");
  });

  it("keeps the ratchet tight — a baseline far above the measurement must be lowered", () => {
    // Without this the numbers rot: a language gets repaired, the baseline stays, and the next
    // regression hides under the slack. The room is deliberately wide (half again, floor 5) so
    // that a batch landing from a parallel session does not turn a small improvement into a red
    // build; what it does catch is a language repaired in bulk and never re-baselined.
    const stale: string[] = [];
    for (const lang of Object.keys(AGREEMENT)) {
      const n = findingsFor(lang).length;
      const allowed = Math.max(5, Math.ceil(n * 1.5));
      if (BASELINE[lang] > allowed) {
        stale.push(`${lang}: baseline ${BASELINE[lang]}, measured ${n} — lower it`);
      }
    }
    expect(stale).toEqual([]);
  });

  it("the repaired Bulgarian places stay repaired", () => {
    // Bulgarian does not go to zero, and that is not a half-finished job: the remainder is
    // places where the construction is present but the substituted name happens to carry the
    // gender the text assumes — `Дарвин е горещ` (masculine) and `Форталеза е гореща`
    // (feminine) are both correct today. They are still exposure, which is why they sit under
    // the ratchet. What must not come back is the set below: 44 places where two native
    // readers agreed the shipped form disagreed with the name.
    const repaired = REPAIRED_BG.map((s) => `${s}:`);
    const still = findingsFor("bg").filter((hit) => repaired.some((p) => hit.startsWith(p)));
    expect(still).toEqual([]);
  });
});

/** The places repaired in v1.35.87 — see the campaign note in city-desc-overrides.ts. */
const REPAIRED_BG = [
  "ae/sharjah", "at/vienna", "bd/dhaka", "br/belo-horizonte", "br/rio-de-janeiro",
  "br/sao-paulo", "ca/calgary", "cd/lubumbashi", "cl/santiago", "cn/baoji", "cn/changsha",
  "cn/ganzhou", "cn/lanzhou", "cn/shantou", "cn/urumqi", "cn/wanzhou", "cn/yunfu", "co/cali",
  "cz/prague", "es/bilbao", "fr/nancy", "gb/glasgow", "gr/athens", "hk/new-territories",
  "hu/budapest", "id/jakarta", "in/coimbatore", "in/kolkata", "in/ludhiana", "in/pune",
  "in/vadodara", "it/milan", "ke/nairobi", "kr/daegu", "no/oslo", "pe/lima", "pk/rawalpindi",
  "ru/moscow", "se/malmo", "tr/adana", "tw/taipei", "us/san-antonio", "vn/can-tho", "za/soweto",
];
