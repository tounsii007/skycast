// French contraction at the placeholder boundary.
//
// THE DEFECT. Every localized template fills its `{city}` / `{country}` slot by plain string
// substitution, which is right in English and wrong in French, because the word IN FRONT of the
// slot changes shape according to the name that lands in it:
//
//   "Climat de {city}"                 → "Climat de Amsterdam"          (shipped)   → d'Amsterdam
//   "Historique météo de {city}"       → "Historique météo de Oslo"     (shipped)   → d'Oslo
//   "Météo des aéroports en {country}" → "… en Portugal"                (shipped)   → au Portugal
//   "tous les aéroports de {country}"  → "… de Portugal"                (shipped)   → du Portugal
//   "… que {city}"                     → "… que Amsterdam"                          → qu'Amsterdam
//   "à {city}"                         → "à Le Caire"                               → au Caire
//
// All six were live on weathervio.com in September 2026. The first two alone run on every
// vowel-initial city — roughly one page in eight of the largest pool on the site.
//
// WHY IT IS FIXED HERE AND NOT IN THE TEXT. The correct form is not a property of the template
// and not a property of the value: it is a property of the PAIR, and only the code that joins
// them knows both. Rewriting the French templates into apposition ("{city} : climat") would
// dodge the problem for titles and mangle every sentence that has the name in the middle.
//
// TWO RULES, both exact rather than clever:
//
//   ELISION  A short list of function words loses its final vowel before a word that begins with
//            one. It is applied ONLY where the next word came out of a placeholder, so no line of
//            authored prose can be touched by it. Never before h — French keeps "de Hambourg",
//            "de Helsinki", "le Havre" — and never before y ("de Yokohama").
//
//   ARTICLE  A country name in French carries an article, and the preposition fuses with it:
//            au Portugal, aux États-Unis, en France, en Iran, à Cuba. Which one it is cannot be
//            derived from the spelling (le Mexique against la Belgique, le Suriname against la
//            Suisse), so the 248 countries this site serves are listed below by hand. A name that
//            is NOT in the table is left exactly as it was: the rule can correct, never invent.
//
// The same article rule covers place names that carry their own article — Le Caire, Le Havre,
// La Haye, Les Sables-d'Olonne — which is where "à Le Caire" came from.

/** What a country name does to the word in front of it.
 *  m = le · f = la · p = les · n = no article, locative "à" · e = no article, locative "en" */
type Art = "m" | "f" | "p" | "n" | "e";

/** The 248 countries served, by the French name Intl.DisplayNames("fr") returns for the code.
 *  Hand-classified: the spelling does not decide it (le Mexique / la Belgique, le Zimbabwe /
 *  la Zambie, le Suriname / la Suisse), and a wrong row here is a wrong sentence on a hub page. */
const COUNTRY: Record<string, Art> = {
  // — Africa —
  "Afrique du Sud": "f", "Algérie": "f", "Angola": "m", "Bénin": "m", "Botswana": "m",
  "Burkina Faso": "m", "Burundi": "m", "Cameroun": "m", "Cap-Vert": "m", "Comores": "p",
  "Congo-Brazzaville": "m", "Congo-Kinshasa": "m", "Côte d’Ivoire": "f", "Djibouti": "n",
  "Égypte": "f", "Érythrée": "f", "Eswatini": "m", "Éthiopie": "f", "Gabon": "m", "Gambie": "f",
  "Ghana": "m", "Guinée": "f", "Guinée-Bissau": "f", "Guinée équatoriale": "f", "Kenya": "m",
  "Lesotho": "m", "Liberia": "m", "Libye": "f", "Madagascar": "n", "Malawi": "m", "Mali": "m",
  "Maroc": "m", "Maurice": "n", "Mauritanie": "f", "Mayotte": "n", "Mozambique": "m",
  "Namibie": "f", "Niger": "m", "Nigeria": "m", "Ouganda": "m", "République centrafricaine": "f",
  "Rwanda": "m", "Sahara occidental": "m", "Sainte-Hélène": "n",
  "Sao Tomé-et-Principe": "n", "Sénégal": "m", "Seychelles": "p", "Sierra Leone": "f",
  "Somalie": "f", "Soudan": "m", "Soudan du Sud": "m", "Tanzanie": "f", "Tchad": "m", "Togo": "m",
  "Tunisie": "f", "Zambie": "f", "Zimbabwe": "m",
  // — Americas —
  "Anguilla": "n", "Antigua-et-Barbuda": "n", "Argentine": "f", "Aruba": "n", "Bahamas": "p",
  "Barbade": "f", "Belize": "m", "Bermudes": "p", "Bolivie": "f", "Brésil": "m", "Canada": "m",
  "Îles Caïmans": "p", "Chili": "m", "Colombie": "f", "Costa Rica": "m", "Cuba": "n",
  "Curaçao": "n", "Dominique": "f", "République dominicaine": "f", "Équateur": "m",
  "Salvador": "m", "Îles Malouines": "p", "Groenland": "m", "Grenade": "f", "Guadeloupe": "f",
  "Guatemala": "m", "Guyane française": "f", "Guyana": "m", "Haïti": "e", "Honduras": "m",
  "Jamaïque": "f", "Martinique": "f", "Mexique": "m", "Montserrat": "n", "Nicaragua": "m",
  "Panama": "m", "Paraguay": "m", "Pérou": "m", "Porto Rico": "n", "Saint-Barthélemy": "n",
  "Saint-Christophe-et-Niévès": "n", "Sainte-Lucie": "n", "Saint-Martin": "n",
  "Saint-Martin (partie néerlandaise)": "n", "Saint-Pierre-et-Miquelon": "n",
  "Saint-Vincent-et-les Grenadines": "n", "Suriname": "m", "Trinité-et-Tobago": "n",
  "Îles Turques-et-Caïques": "p", "États-Unis": "p", "Îles Vierges britanniques": "p",
  "Îles Vierges des États-Unis": "p", "Îles mineures éloignées des États-Unis": "p",
  "Uruguay": "m", "Venezuela": "m", "Pays-Bas caribéens": "p",
  // — Asia —
  "Afghanistan": "m", "Arabie saoudite": "f", "Arménie": "f", "Azerbaïdjan": "m",
  "Bahreïn": "n", "Bangladesh": "m", "Bhoutan": "m", "Brunei": "m", "Cambodge": "m",
  "Chine": "f", "Chypre": "n", "Corée du Nord": "f", "Corée du Sud": "f", "Géorgie": "f",
  "R.A.S. chinoise de Hong Kong": "n", "Inde": "f", "Indonésie": "f", "Irak": "m", "Iran": "m",
  "Israël": "e", "Japon": "m", "Jordanie": "f", "Kazakhstan": "m", "Kirghizstan": "m",
  "Koweït": "m", "Laos": "m", "Liban": "m", "R.A.S. chinoise de Macao": "n", "Malaisie": "f",
  "Maldives": "p", "Mongolie": "f", "Myanmar (Birmanie)": "m", "Népal": "m", "Oman": "n",
  "Ouzbékistan": "m", "Pakistan": "m", "Territoires palestiniens": "p", "Philippines": "p",
  "Qatar": "m", "Singapour": "n", "Sri Lanka": "m", "Syrie": "f", "Tadjikistan": "m",
  "Taïwan": "n", "Thaïlande": "f", "Timor oriental": "m", "Turkménistan": "m", "Turquie": "f",
  "Émirats arabes unis": "p", "Viêt Nam": "m", "Yémen": "m",
  // — Europe —
  "Albanie": "f", "Îles Åland": "p", "Allemagne": "f", "Andorre": "f", "Autriche": "f",
  "Belgique": "f", "Biélorussie": "f", "Bosnie-Herzégovine": "f", "Bulgarie": "f",
  "Croatie": "f", "Danemark": "m", "Espagne": "f", "Estonie": "f", "Îles Féroé": "p",
  "Finlande": "f", "France": "f", "Gibraltar": "n", "Grèce": "f", "Guernesey": "n",
  "Hongrie": "f", "Islande": "f", "Irlande": "f", "Île de Man": "n", "Italie": "f",
  "Jersey": "n", "Kosovo": "m", "Lettonie": "f", "Liechtenstein": "m", "Lituanie": "f",
  "Luxembourg": "m", "Macédoine du Nord": "f", "Malte": "n", "Moldavie": "f", "Monaco": "n",
  "Monténégro": "m", "Norvège": "f", "Pays-Bas": "p", "Pologne": "f", "Portugal": "m",
  "Roumanie": "f", "Russie": "f", "Saint-Marin": "n", "Serbie": "f", "Slovaquie": "f",
  "Slovénie": "f", "Suède": "f", "Suisse": "f", "Svalbard et Jan Mayen": "n", "Tchéquie": "f",
  "Ukraine": "f", "Royaume-Uni": "m", "État de la Cité du Vatican": "m",
  // — Oceania & the poles —
  "Samoa américaines": "p", "Antarctique": "m", "Australie": "f", "Île Christmas": "n",
  "Îles Cocos": "p", "Îles Cook": "p", "Fidji": "p", "Polynésie française": "f",
  "Terres australes françaises": "p", "Territoire britannique de l’océan Indien": "m",
  "Guam": "n", "Kiribati": "p", "Îles Marshall": "p", "Micronésie": "f", "Nauru": "n",
  "Nouvelle-Calédonie": "f", "Nouvelle-Zélande": "f", "Niue": "n", "Île Norfolk": "n",
  "Îles Mariannes du Nord": "p", "Palaos": "p", "Papouasie-Nouvelle-Guinée": "f",
  "Îles Pitcairn": "p", "Samoa": "p", "Îles Salomon": "p", "Tokelau": "p", "Tonga": "p",
  "Tuvalu": "p", "Vanuatu": "m", "Wallis-et-Futuna": "n",
  "Géorgie du Sud-et-les Îles Sandwich du Sud": "n",
};

/** Continents and the macro-regions the hubs group by, same classification. */
const REGION: Record<string, Art> = {
  "Europe": "f", "Afrique": "f", "Asie": "f", "Océanie": "f", "Antarctique": "m",
  // The ski and beach hubs group the New World as one plural continent: "aux Amériques".
  "Amériques": "p",
  "Amérique du Nord": "f", "Amérique du Sud": "f", "Amérique centrale": "f",
  "Moyen-Orient": "m", "Proche-Orient": "m", "Caraïbes": "p", "Balkans": "p",
  "Scandinavie": "f", "Asie du Sud-Est": "f", "Asie centrale": "f", "Asie de l’Est": "f",
  "Afrique du Nord": "f", "Afrique de l’Ouest": "f", "Afrique de l’Est": "f",
  "Afrique australe": "f", "Amérique latine": "f",
};

/** True when the name opens on a vowel sound, so an eliding word in front of it loses its own.
 *  `h` is excluded on purpose: French treats it as a consonant in place names (de Hambourg,
 *  de Helsinki, le Havre), and so is `y` (de Yokohama) and the semivowel in "Ouagadougou" is
 *  not — "d'Ouagadougou" is the standard form, so `ou` stays in. */
const startsWithVowel = (s: string): boolean => /^[aeiouàâäéèêëîïôöùûüAEIOUÀÂÄÉÈÊËÎÏÔÖÙÛÜ]/.test(s);

/** The article a place name carries in its own spelling, and the stem the preposition fuses with.
 *
 *  Only the MASCULINE and PLURAL articles fuse — au Caire, au Havre, aux Sables-d'Olonne, du Mans.
 *  The feminine article does not, and neither does the elided one: the form is "à La Haye", "de
 *  La Havane", "à L'Aquila", never "en Haye". Those are therefore reported as the article-less
 *  class, with the name kept whole. "Leeds" and "Las Vegas" do not match — the article has to be
 *  a word of its own. */
function ownArticle(value: string): [Art, string] | null {
  if (/^Les\s/.test(value)) return ["p", value.replace(/^Les\s+/, "")];
  if (/^Le\s/.test(value)) return ["m", value.replace(/^Le\s+/, "")];
  if (/^(?:La\s|L['’])/.test(value)) return ["n", value];
  return null;
}

/** Keep the case of the word being rewritten: a template may open a title with it. */
const matchCase = (model: string, s: string): string =>
  model[0] === model[0].toUpperCase() && model[0] !== model[0].toLowerCase()
    ? s[0].toUpperCase() + s.slice(1)
    : s;

/** Function words that drop their final vowel in front of one. `si` is deliberately absent:
 *  it elides only before "il"/"ils", which is never a place name. `ce` is absent too — it does
 *  not elide, it changes to "cet", and that is handled on its own below. */
const ELIDABLE = /(^|[\s("'«»—– ])(de|que|le|la|ne|se|me|te|je|jusque|lorsque|puisque|quoique)([  ])$/i;

/** Prepositions whose shape depends on the article of the name that follows. */
const PREP = /(^|[\s("'«»—– ])(en|à|au|aux|de|du|des|pour|dans)([  ])$/i;

/** Join `head` (template text up to the slot) with `value`, fixing the word in between. */
function joinFr(head: string, value: string): string {
  const v = value.trim();
  if (!v || !/^[\p{L}]/u.test(v)) return head + value;

  // 1. A country whose article the table knows, or a name that carries its own article. The
  //    table is asked first: "La Réunion" is a country AND opens on an article, and only the
  //    table knows that the right form is "à La Réunion" rather than "en Réunion".
  const known = COUNTRY[v] ?? REGION[v];
  const own = known ? null : ownArticle(v);
  const art: Art | null = known ?? (own ? own[0] : null);
  const prep = PREP.exec(head);
  if (art && prep) {
    const [, lead, word, gap] = prep;
    const base = head.slice(0, head.length - (word.length + gap.length));
    const bare = own ? own[1] : v;
    const vowel = startsWithVowel(bare);
    const w = word.toLowerCase();
    const put = (replacement: string, name = bare) => base + matchCase(word, replacement) + (replacement.endsWith("'") ? "" : gap) + name;
    // "in" — en France, au Portugal, aux Pays-Bas, à Cuba, en Iran, en Haïti
    if (w === "en" || w === "à" || w === "au" || w === "aux") {
      if (art === "p") return put("aux");
      if (art === "m") return vowel ? put("en") : put("au");
      if (art === "f") return put("en");
      if (art === "e") return put("en");
      return put("à");
    }
    // "of" — de France, du Portugal, des Pays-Bas, d'Allemagne, de Cuba
    if (w === "de" || w === "du" || w === "des") {
      if (art === "p") return put("des");
      if (vowel) return put("d'");
      if (art === "m") return put("du");
      return put("de");
    }
    // Everything else keeps the preposition and gains the article — pour la France, pour l'Iran.
    if (w === "pour" || w === "dans") {
      if (art === "n" || art === "e") return base + word + gap + bare;
      const a = art === "p" ? "les " : vowel ? "l'" : art === "m" ? "le " : "la ";
      return base + word + gap + a + bare;
    }
    void lead;
  }

  // 2. "ce" does not elide, it changes shape — cet Adriatique, cet Oslo.
  const ce = /(^|[\s("'«»—– ])(ce)([  ])$/i.exec(head);
  if (ce && startsWithVowel(v)) {
    const base = head.slice(0, head.length - (ce[2].length + ce[3].length));
    return base + matchCase(ce[2], "cet") + ce[3] + value.trimStart();
  }

  // 3. Plain elision in front of a vowel — de → d', que → qu', le/la → l'.
  const el = ELIDABLE.exec(head);
  if (el && startsWithVowel(v)) {
    const [, , word, gap] = el;
    const base = head.slice(0, head.length - (word.length + gap.length));
    return base + word.slice(0, -1) + "'" + value.trimStart();
  }

  return head + value;
}

/**
 * Fill `{token}` slots in a FRENCH template, contracting the word in front of each slot.
 *
 * Drop-in for `tpl.replace(/\{(\w+)\}/g, …)`: with no French word in front of a slot it does
 * exactly the same thing. Call it only for `lang === "fr"`; every other language substitutes
 * plainly, and several of them would be damaged by an apostrophe appearing out of nowhere.
 *
 * `keepMissing` mirrors whichever behaviour the accessor had before — the fillers in this
 * directory disagree about whether an absent variable leaves `{city}` on the page or erases it,
 * and that is not this function's decision to change.
 */
export function frInterpolate(
  tpl: string,
  vars: Record<string, string | number | undefined>,
  keepMissing = true,
): string {
  let out = "";
  let last = 0;
  const re = /\{(\w+)\}/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(tpl))) {
    const raw = vars[m[1]];
    out += tpl.slice(last, m.index);
    last = m.index + m[0].length;
    if (raw == null) { out += keepMissing ? m[0] : ""; continue; }
    out = joinFr(out, String(raw));
  }
  return out + tpl.slice(last);
}

/**
 * The place name AS `frInterpolate` LEFT IT in `done` — the value to hand `clampTitle` as `keep`.
 *
 * ── WHY A TITLE NEEDS THIS ────────────────────────────────────────────────────────────────────
 *
 * `clampTitle` protects `keep` only when it can find it: `keepArg && s.includes(keepArg)`. A
 * `keep` that is not in the string is DISCARDED, and the clamp then cuts with no name protection
 * at all — which is the one thing a per-place title cannot afford, because two places that lose
 * their name ship the identical <title>.
 *
 * And this interpolator does change the name, in exactly one way: `ownArticle` reads a leading
 * "Le "/"Les " as the name's own article and hands the preposition the bare form, because that
 * is what French requires — "à Le Kram" is not French, "au Kram" is. So the caller's label
 * ("Le Kram") is no longer a substring of the title ("Qualité de l'air au Kram — …").
 *
 * Measured 09.10.2026 over the 223 Maghreb places: 2 of them (tn/le-kram, tn/le-bardo) were
 * clamped with `keep` silently dropped. The feminine and elided articles do NOT fuse — the form
 * stays "à La Haye", "à L'Aquila" — so those names go in whole and need nothing here; that is
 * why this asks the FINISHED STRING instead of guessing from the label.
 *
 * Generalised: `keep` must be the form the interpolator INSERTS, never the form the caller
 * passed. The same trap cost Greek 64 of 253 cards, where `seOnoma` inserts the accusative.
 */
export function frKeep(done: string, label: string): string {
  if (done.includes(label)) return label;
  const own = ownArticle(label);
  return own && done.includes(own[1]) ? own[1] : label;
}

/** The article table, for the guard test and for callers that need the class directly. */
export const FR_COUNTRY_ARTICLE: Readonly<Record<string, Art>> = COUNTRY;
export const FR_REGION_ARTICLE: Readonly<Record<string, Art>> = REGION;
