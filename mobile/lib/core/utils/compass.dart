/// The wind rose, per language.
///
/// The app printed `N NNE NE …` to every reader in all thirty-four languages, out of
/// three separate hardcoded tables: a sixteen-point one in `units.dart`, an eight-point
/// one inside `severe_screen`, and four canvas labels in `metric_tiles`. The web app
/// fixed the same defect on 2026-09-27 (v1.35.70); this is the Flutter half, ported
/// from `web/src/lib/units.ts`, which carries the full per-language argument and the
/// sources. Only the decisive fact is repeated here — read that file before changing a
/// single token.
///
/// **Greek is why this is a correctness fix and not a polish one.** Greek Ν (U+039D) is
/// *νότος*, south, and is glyph-identical to Latin N, north. A Greek reader with a
/// trained reading of the rose saw our north label and read south: 180° wrong,
/// invisibly. Czech and Croatian have the same class of collision on S/V, and Lithuanian
/// R is east (*rytai*) while Latvian R is west (*rietumi*) — neighbouring languages,
/// opposite directions, which is why one of them is in this table and the other is
/// deliberately not.
///
/// The second half of the pair, [compassEnglishByChoice], is the part that keeps this
/// honest: a per-language table filled for whoever needed it and silently empty for the
/// rest looks finished while most languages fall through. Every language the app ships
/// appears in one map or the other, and `compass_rose_test` fails on any that appears in
/// neither. English is a decision that is written down, never an absence.
library;

/// The international sixteen-point rose, and the fallback.
const compassEn = [
  'N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE',
  'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW',
];

/// French *ouest* and Spanish *oeste*: O where English has W. The two languages are
/// byte-identical here, and both national services print this set.
const _compassFr = [
  'N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE',
  'S', 'SSO', 'SO', 'OSO', 'O', 'ONO', 'NO', 'NNO',
];

/// German *Ost*: O for east, W for west. DWD's own tables.
const _compassDe = [
  'N', 'NNO', 'NO', 'ONO', 'O', 'OSO', 'SO', 'SSO',
  'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW',
];

/// Dutch *zuid*: Z for south, O for east — so ZO is south-east, not "south-oost".
const _compassNl = [
  'N', 'NNO', 'NO', 'ONO', 'O', 'OZO', 'ZO', 'ZZO',
  'Z', 'ZZW', 'ZW', 'WZW', 'W', 'WNW', 'NW', 'NNW',
];

/// Swedish *öster* / *väster*: O east, V west. SMHI's set.
const _compassSv = [
  'N', 'NNO', 'NO', 'ONO', 'O', 'OSO', 'SO', 'SSO',
  'S', 'SSV', 'SV', 'VSV', 'V', 'VNV', 'NV', 'NNV',
];

/// Danish and Norwegian Bokmål, byte-identical: Ø (U+00D8) for *øst*, V for *vest*. DMI
/// and MET Norway both print this. Ø must not be folded to O by an ASCII helper — ØNØ
/// folded is ONO, which is the German rose and means something else.
const _compassDa = [
  'N', 'NNØ', 'NØ', 'ØNØ', 'Ø', 'ØSØ', 'SØ', 'SSØ',
  'S', 'SSV', 'SV', 'VSV', 'V', 'VNV', 'NV', 'NNV',
];

/// Icelandic *austur* / *vestur*: A east, V west.
const _compassIs = [
  'N', 'NNA', 'NA', 'ANA', 'A', 'ASA', 'SA', 'SSA',
  'S', 'SSV', 'SV', 'VSV', 'V', 'VNV', 'NV', 'NNV',
];

/// Romanian *est* / *vest*: E east, V west — the one rose whose eastern half is English.
const _compassRo = [
  'N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE',
  'S', 'SSV', 'SV', 'VSV', 'V', 'VNV', 'NV', 'NNV',
];

/// Czech, Slovak and Slovene share one rose: *severn*/*jih*/*východ*/*západ* — S north,
/// J south, V east, Z west. A COLLISION CLASS: S here is north, not south, and V is
/// east, not the Swedish west. English S printed to a Czech reader reads as north.
const _compassSjvz = [
  'S', 'SSV', 'SV', 'VSV', 'V', 'VJV', 'JV', 'JJV',
  'J', 'JJZ', 'JZ', 'ZJZ', 'Z', 'ZSZ', 'SZ', 'SSZ',
];

/// Croatian: as the Czech set but *istok* for east, so I where Czech has V.
const _compassHr = [
  'S', 'SSI', 'SI', 'ISI', 'I', 'IJI', 'JI', 'JJI',
  'J', 'JJZ', 'JZ', 'ZJZ', 'Z', 'ZSZ', 'SZ', 'SSZ',
];

/// Hungarian *észak* É / *kelet* K / *dél* D / *nyugat* Ny. met.hu writes "északkeleti
/// (ÉK)" itself. Two rendering hazards, neither of them about translation:
/// `Ny` MUST keep its lowercase y — Hungarian capitalises only the first letter of a
/// digraph, so an uppercasing style turns DNy into the misspelling DNY; and É is U+00C9,
/// which an ASCII-folding slug helper would turn into the non-word EK.
const _compassHu = [
  'É', 'ÉÉK', 'ÉK', 'KÉK', 'K', 'KDK', 'DK', 'DDK',
  'D', 'DDNy', 'DNy', 'NyDNy', 'Ny', 'NyÉNy', 'ÉNy', 'ÉÉNy',
];

/// Lithuanian *šiaurė* Š (U+0160) / *rytai* R / *pietūs* P / *vakarai* V. R IS EAST
/// HERE. Latvian R is west, which is why Latvian keeps English — see
/// [compassEnglishByChoice].
const _compassLt = [
  'Š', 'ŠŠR', 'ŠR', 'RŠR', 'R', 'RPR', 'PR', 'PPR',
  'P', 'PPV', 'PV', 'VPV', 'V', 'VŠV', 'ŠV', 'ŠŠV',
];

/// Russian, Cyrillic: С (U+0421) north, В (U+0412) east, Ю (U+042E) south, З (U+0417)
/// west. THE HOMOGLYPH HAZARD IS THE RISK HERE: С looks exactly like Latin C, В like B,
/// З like the digit 3. One wrong codepoint is invisible to a reader, and the guard's
/// one-script rule is what catches it.
const _compassRu = [
  'С', 'ССВ', 'СВ', 'ВСВ', 'В', 'ВЮВ', 'ЮВ', 'ЮЮВ',
  'Ю', 'ЮЮЗ', 'ЮЗ', 'ЗЮЗ', 'З', 'ЗСЗ', 'СЗ', 'ССЗ',
];

/// Greek. Exactly four codepoints are legitimate, and three have a Latin twin:
/// Β U+0392 = *βορράς*, NORTH (looks like Latin B); Α U+0391 = *ανατολή*, EAST; Ν U+039D
/// = *νότος*, SOUTH (looks exactly like Latin N, which means north); Δ U+0394 = *δύση*,
/// WEST. The National Observatory of Athens ships a MIXED-SCRIPT rose on one of its own
/// pages — ninety occurrences of Latin B beside Greek ΒΔ — which is the bug the
/// one-script guard exists for. West is Δ, not Ζ: Ζέφυρος belongs to the ancient column.
const _compassEl = [
  'Β', 'ΒΒΑ', 'ΒΑ', 'ΑΒΑ', 'Α', 'ΑΝΑ', 'ΝΑ', 'ΝΝΑ',
  'Ν', 'ΝΝΔ', 'ΝΔ', 'ΔΝΔ', 'Δ', 'ΔΒΔ', 'ΒΔ', 'ΒΒΔ',
];

/// Turkish *kuzey* K / *doğu* D / *güney* G / *batı* B, confirmed index by index against
/// the state Coğrafya 9 textbook's wind rose. Not a correctness fix — {B,D,G,K} and
/// {N,E,S,W} do not intersect — but Turkish B is west while Greek Β is north, and the
/// two are glyph-identical. No dotted/dotless-I hazard: no token contains I or ı.
const _compassTr = [
  'K', 'KKD', 'KD', 'DKD', 'D', 'DGD', 'GD', 'GGD',
  'G', 'GGB', 'GB', 'BGB', 'B', 'BKB', 'KB', 'KKB',
];

/// Japanese. JMA fills its own 風向 column with these, three-character intermediates
/// included. Order matters: NE is 北東; reversed, 東北 is Tōhoku, the region. Must not
/// share an array with Chinese, which builds the quadrants the other way round — and
/// Chinese is deliberately absent, see [compassEnglishByChoice].
const _compassJa = [
  '北', '北北東', '北東', '東北東', '東', '東南東', '南東', '南南東',
  '南', '南南西', '南西', '西南西', '西', '西北西', '北西', '北北西',
];

/// Korean, the same construction in Hangul: 북 north, 동 east, 남 south, 서 west.
const _compassKo = [
  '북', '북북동', '북동', '동북동', '동', '동남동', '남동', '남남동',
  '남', '남남서', '남서', '서남서', '서', '서북서', '북서', '북북서',
];

/// The twenty languages that get their own rose.
const compassByLang = <String, List<String>>{
  'fr': _compassFr,
  'es': _compassFr, // byte-identical, see _compassFr
  'de': _compassDe,
  'nl': _compassNl,
  'sv': _compassSv,
  'da': _compassDa,
  'nb': _compassDa, // byte-identical, see _compassDa
  'is': _compassIs,
  'ro': _compassRo,
  'cs': _compassSjvz,
  'sk': _compassSjvz,
  'sl': _compassSjvz,
  'hr': _compassHr,
  'hu': _compassHu,
  'lt': _compassLt,
  'ru': _compassRu,
  'el': _compassEl,
  'tr': _compassTr,
  'ja': _compassJa,
  'ko': _compassKo,
};

/// The fourteen languages that keep the English rose ON PURPOSE, with the reason.
///
/// Several are the national service's own choice rather than a gap: IPMA, Meteocat and
/// FMI all publish English letters in Portuguese, Catalan and Finnish text. Two are
/// refusals to invent a convention, two were proposed and then disproved at a second
/// reading, and three are genuine blockers this table cannot fix.
const compassEnglishByChoice = <String, String>{
  'en': 'The English rose is the English rose.',
  'pl': 'Polish never shortens wschód to a bare letter — its own abbreviations are '
      'multi-letter with a period (wsch., zach., pn.-wsch.) — and Polish reference works '
      'use this rose, calling the letters "skróty angielskie, albo międzynarodowe". The '
      'W=west/wschód=east fear was real-looking and unfounded.',
  'bg': 'Latin IS the documented Bulgarian recording convention: the direction "се '
      'означава с латински букви", with WNW and ESE as the published worked examples. '
      'The Cyrillic rose is also real and verified, and is available if Bulgarian is '
      'ever localised — it is simply not needed to be correct.',
  'uk': 'REJECTED AT A SECOND READING. Three mutually incompatible conventions exist '
      '(ПнПнСх, Пн-ПнСх, and a school eight-point form), one source contradicts itself, '
      'and the hydrometeorological service publishes no abbreviations at all. With no '
      'form that is simply correct Ukrainian, English is right; a Ukrainian table lists '
      'our letters under the heading "Міжнародні".',
  'it': 'No national standard to follow: Aeronautica Militare writes the words out, and '
      'the two big consumer sites disagree head-on (3bmeteo OSO, ilmeteo.it WSW). '
      'Italian est is E either way, so nothing can be misread — a switch would be a coin '
      'toss, not a fix.',
  'pt': 'IPMA PUBLISHES THE ENGLISH ROSE, and says so in Portuguese: "nos seguintes oito '
      'rumos: N, NE, E, SE, S, SW, W, NW". Independently decisive: pt-PT abbreviates '
      'leste to E and builds ENE/ESE, pt-BR uses L and builds LNE/LSE. We serve one pt, '
      'so a native rose would be wrong on four tokens for one of the two markets.',
  'ca': 'Meteocat publishes the ENGLISH rose in Catalan text and labels its sixteen-'
      'sector climate roses N/NNE/NE/ENE/… The Catalan language norm is O/SO/NO, so a '
      'purely linguistic reviewer would "correct" this and contradict the service. Note '
      'es and ca therefore diverge: never maintain them together.',
  'lv': 'REJECTED AT A SECOND READING, and the entry to read before trusting any rose. '
      'A ZAZ/ZAA/DAA/… set was proposed with the argument that Latvian composes '
      'intermediate+cardinal, so English-shaped forms cannot exist. A live Latvian '
      'observation table prints AZA, ADA, DDA, DDR, ZZR — exactly the forms declared '
      'impossible — and none of the eight proposed. All sixteen proposed tokens were '
      'pairwise distinct, so no distinctness guard would have caught it.',
  'et': 'Estonian cannot form a letter rose at all, structurally: it has separate words '
      'for the intermediate points (kirre NE, kagu SE, edel SW, loe NW), so there is '
      'nothing to compose, and the initials collide — L is lõuna AND lääs AND loe — '
      'leaving five distinct initials for eight directions. The language institute '
      'itself lists the international letters.',
  'fi': "FMI'S OWN GLOSSARY writes the English letters: \"Pääilmansuunnat ovat pohjoinen "
      '(N), itä (E), etelä (S) ja länsi (W)." The trap runs the other way here — the '
      'school set P/I/E/L has E for etelä, SOUTH, so shipping it would redefine E from '
      'east to south, ninety degrees out. The real Finnish compounds run 9-15 characters '
      '(pohjoiskoillinen), unusable beside a one-character N.',
  'zh': 'Chinese has a real sixteen-point rose, but there are TWO and we serve one zh. '
      'The mainland form prefixes the direction (北东北 NNE), Taiwan\'s CWA publishes the '
      'Japanese-style 北北東. They differ in TWELVE of sixteen positions; only the four '
      'cardinals agree. Doing this properly means splitting zh into Hans/Hant first.',
  'vi': 'KEPT ENGLISH FOR WANT OF AN ALTERNATIVE, NOT BECAUSE IT IS RIGHT. No Vietnamese '
      'service publishes a sixteen-point token, and the abbreviations exist only in '
      'geography reference material. But English is not neutral: Vietnamese coordinates '
      'use B/N for north/south, so N means SOUTH in one line and north in another. '
      'Fixing that means degrees or an arrow for vi, a call this table cannot make.',
  'ar': 'No Arabic abbreviation convention exists to adopt. Every service writes the '
      'direction out as an adjective agreeing with الرياح, and the cartographic ش/ق/ج/غ '
      'has no sixteen-point extension — spelled out, a half point would be «شمال شمال '
      'شرق», unusable in these slots. English is NOT neutral here either, which is what '
      '[compassLtr] is for.',
  'fa': 'As Arabic, with even less to build on: east and west are شرق/غرب (the same ش '
      'clash) or the literary خاور/باختر. The Iranian service\'s own domains were '
      'unreachable to the reviewers, so this is "convention not found", not "proven '
      'absent". The same bidi caveat applies.',
};

/// The rose for [lang], or English. Accepts a bare code or a BCP-47 tag.
List<String> compassRose(String? lang) =>
    compassByLang[(lang ?? '').split(RegExp('[-_]')).first] ?? compassEn;

/// The sixteen-point direction for a bearing in degrees.
String compass(num deg, String? lang) =>
    compassRose(lang)[((deg / 22.5).round()) % 16];

/// The eight-point direction, taken from the same rose so the two can never disagree.
/// The storm-motion readout wants a coarse token; it used to keep its own English
/// eight-entry table, which is how it stayed English after the sixteen-point one moved.
String compassCardinal(num deg, String? lang) =>
    compassRose(lang)[(((deg % 360) + 22.5) ~/ 45 % 8) * 2];

/// The four axis letters — north, east, south, west, in that order — for the wind-rose
/// dial. This is the one surface where width is genuinely tight, and it is also the one
/// where every language in the table above is a single character or two.
List<String> compassAxis(String? lang) {
  final r = compassRose(lang);
  return [r[0], r[4], r[8], r[12]];
}

/// Latin letters are bidi class L inside an Arabic or Persian paragraph, and UAX #9 W2
/// resolves digits after a Latin letter as European rather than Arabic numerals — so
/// "N 18" fuses into one left-to-right island and the neutrals around it can settle on
/// the wrong side. Wrap a token in left-to-right marks wherever it is concatenated into
/// a sentence rather than standing alone in its own widget.
String compassLtr(String token, String? lang) {
  final code = (lang ?? '').split(RegExp('[-_]')).first;
  if (code != 'ar' && code != 'fa') return token;
  final lrm = String.fromCharCode(0x200e);
  return '$lrm$token$lrm';
}
