/**
 * DER TABELLENFREIE TEIL VON `place-i18n` — und deshalb der einzige, der in ein
 * CLIENT-Buendel darf.
 *
 * WARUM DIESE DATEI EXISTIERT (gemessen am 12.10.2026, siehe docs/pagespeed-plan-2026-10-12.md,
 * Befund B2). `place-i18n` importiert auf Modulebene 1,64 MB Exonym-Quelltabellen, und 38
 * Client-Komponenten importierten `place-i18n` — darunter `shell/TopBar`, `shell/Sidebar` und
 * `shell/PageHeading`, also der Rahmen JEDER Seite. Folge: ein geteiltes Chunk von
 * **396 KB brotli / 1.269 KB roh** stand im HTML von 11 von 11 geprueften Ansichten und enthielt
 * auf 910.000 Zeichen 17 `function` — der Rest waren Staedtenamen in zehn Schriftsystemen
 * (en/zh/ja/ko/ar/fa/el/ru/uk/bg), weltweit, ausgeliefert an jeden Besucher einer Seite, die
 * genau EINEN Ortsnamen braucht. `// SERVER-ONLY` stand als Kommentar in der ersten Zeile von
 * `place-major-exonyms.ts` und war genau das: ein Kommentar, kein Waechter.
 *
 * WAS HIER STEHT, BRAUCHT KEINE TABELLE — nachgemessen, nicht vermutet:
 *
 *   • `localizedCountry` liest `region-names` (vier Pins) + `Intl.DisplayNames` + die
 *     Seed-Insel, die der Server schon heute schreibt (`components/i18n/RegionSeed`). Von den
 *     30 Client-Aufrufstellen braucht also KEINE eine Exonymtabelle.
 *   • `canonicalCityName`, `shortCityName`, `looksReversedArabic` und `placeContext` sind reine
 *     Regex- und Vergleichslogik ohne jeden Tabellenzugriff.
 *   • `normKey`, `base_lang`, `LOCATIVE`, `REGION_PREFIX/SUFFIX` und `istJaGemeindeform` sind
 *     die geteilten Bausteine, die der Server (`place-i18n`) UND der Client
 *     (`place-i18n-client`) brauchen, damit beide Seiten denselben Weg gehen.
 *
 * Die Definitionen sind hierher VERSCHOBEN, nicht kopiert: `place-i18n` importiert sie zurueck
 * und exportiert sie weiter, damit es sie nur einmal gibt. Eine zweite Fassung waere genau die
 * Falle, die `localizedCity` speist — H1, Brotkrume, JSON-LD und Titel — und die auseinander
 * laufen wuerde, ohne dass ein Test es sieht.
 *
 * WAS HIER NIE HINEIN DARF: ein Import aus `place-major-exonyms`, `place-region-exonyms`,
 * `place-russian-exonyms`, `place-mena-exonyms`, `place-ja-city-names`, `place-greek-exonyms`,
 * `place-dest-exonyms` oder `place-ch-city-names`. Diese acht tragen seit dem 12.10.2026
 * `import "server-only"`, der Build bricht also, statt sie still auszuliefern — und
 * `place-i18n-client-bundle.guard.test.ts` zaehlt den Importbaum zusaetzlich nach.
 */
import { pinnedRegionName } from "./region-names";

// The server serializes the route language's region-name table into the page
// (components/i18n/RegionSeed) so the client never has to recompute a name its own ICU may not
// have. Read lazily and cached: the data island is inert JSON that is already in the parsed
// document before React hydrates, so the very first lookup during the hydration render sees it.
//
// On the SERVER `document` is undefined and this returns undefined — there the ICU tables ARE
// the source, and the seed is built FROM them. A locale we did not seed also returns undefined
// and falls through to the same path as before, so this is purely additive.
let seededRegions: Record<string, Record<string, string>> | null = null;
function seededRegionName(cc: string, locale: string): string | undefined {
  if (typeof document === "undefined") return undefined;
  if (!seededRegions) {
    seededRegions = {};
    try {
      document.querySelectorAll<HTMLScriptElement>("script[data-wv-regions]").forEach((el) => {
        const loc = el.dataset.wvRegions;
        if (!loc || !el.textContent) return;
        try {
          seededRegions![loc] = JSON.parse(el.textContent) as Record<string, string>;
        } catch {
          /* a truncated island is not worth failing a render over — fall back to ICU */
        }
      });
    } catch {
      /* no DOM access (worker, test harness) → ICU as before */
    }
  }
  const base = locale.split("-")[0];
  return seededRegions[locale]?.[cc] ?? seededRegions[base]?.[cc];
}

const regionCache = new Map<string, Intl.DisplayNames | null>();
function regionNames(locale: string): Intl.DisplayNames | null {
  if (regionCache.has(locale)) return regionCache.get(locale)!;
  let dn: Intl.DisplayNames | null = null;
  try {
    // fallback:"none" → unknown/invalid codes return undefined (we use our own
    // fallback) instead of a localized "unknown region" placeholder.
    dn = new Intl.DisplayNames([locale, "en"], { type: "region", fallback: "none" });
  } catch {
    dn = null;
  }
  regionCache.set(locale, dn);
  return dn;
}

/** Localized country name from an ISO-3166 alpha-2 code (e.g. "DE","fr" → "Allemagne"). */
export function localizedCountry(code: string | undefined, locale: string, fallback = ""): string {
  const cc = (code || "").trim().toUpperCase();
  if (cc.length !== 2) return fallback;
  // What the SERVER rendered wins, when it sent it. Intl.DisplayNames is not a pure function of
  // (cc, locale) — it is only as good as the runtime's CLDR — so on a localized route the client
  // reads the server's own table instead of recomputing. Closes the case pinning cannot: a
  // browser with NO data for the language (Electron has none for `is`) answered in English for
  // all 255 codes where the server answered natively.
  const seeded = seededRegionName(cc, locale);
  if (seeded) return seeded;
  // Then the pins: four codes whose CLDR spelling differs between every Node and every browser,
  // which turns a hydrated country label into a #418 and — because the browse lists SORT by this
  // string — reorders whole grids. See lib/region-names.ts. (The seed already contains them; this
  // covers the English tree and anything rendered before a seed exists.)
  const pinned = pinnedRegionName(cc, locale);
  if (pinned) return pinned;
  try {
    const name = regionNames(locale)?.of(cc);
    if (name && name !== cc) return name;
  } catch {
    /* unsupported code/locale */
  }
  return fallback || cc;
}

// Trailing locative qualifier on a full canonical name ("Frankfurt am Main",
// "Frankfurt (Oder)", "Marburg an der Lahn") — stripped to recover the base city
// so it still localizes when the dataset/geocoder returns the long form.
export const LOCATIVE = /\s+(?:\(.*\)|(?:am|an der|an dem|an|ob der|im|in der|auf|bei)\s+\S.*)$/i;

// Transliteration-insensitive key: different data sources spell the same place with
// different diacritics / glottal marks ("Ḥadāʾiq al Qubbah" vs "Ḩadā'iq al Qubbah",
// "Béja" vs "Beja"). Fold to a bare ASCII-ish form so an exact-miss can still match a
// curated exonym regardless of which transliteration the source used.
export function normKey(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "") // combining marks (macron, dot-below, cedilla, acute…)
    .replace(/[ʰ-˿‘’‛ʼ'`´]/g, "") // modifier letters + apostrophe/glottal variants
    .toLowerCase()
    .replace(/[^0-9a-zß-ɏ]+/g, " ") // non-letters/digits → space (keeps ß + Latin-ext)
    .replace(/\s+/g, " ")
    .trim();
}

// Administrative-level qualifier on an English admin1 ("… Region", "… Province",
// "… Governorate", "Emirate of …") — stripped so a region named after its capital
// can reuse the (vetted) city exonym table, e.g. "Riyadh Region" → "Riyadh" → الرياض,
// "Cairo Governorate" → "Cairo" → القاهرة, "Isfahan Province" → "Isfahan" → اصفهان.
// `Municipality`, `novads` (lettisch) und `Rajons` kamen dazu, als der Navigationspfad in
// Slowenien und Lettland auffiel: die Ortsdatenbank fuehrt dort "Aizkraukle Municipality" und
// "Madonas novads", also den Ortsnamen MIT englischem bzw. lettischem Verwaltungswort. Ohne
// diese drei findet der Lookup den nackten Namen nicht, und auf einer japanischen Stadtseite
// stand "スロベニア / Urban Municipality of Maribor / Maribor".
export const REGION_SUFFIX = /\s+(Region|Department|Parish|Division|Province|Governorate|Emirate|District|Prefecture|County|State|Oblast|Voivodeship|Metropolitan City|Regional Corporation|Municipality|novads|Rajons|Rayon|City)$/i;
// `Opština` (montenegrinisch) und `Raionul` (rumaenisch/moldauisch) sind dieselbe Sache in
// der Landessprache: das Wort fuer Gemeinde bzw. Rajon vor dem Ortsnamen.
export const REGION_PREFIX = /^(Emirate of|Governorate of|Province of|Muhafazat|Mintaqat|(?:Free )?State of|Region of|Autonomous Community of|(?:Urban |City )?Municipality of|Opština|Raionul)\s+/i;

/** Base subtag of a locale ("de-AT" → "de") so a regional code finds its language's row. */
export function base_lang(locale: string): string {
  return locale.split("-")[0];
}

// ── EINE JAPANISCHE PRAEFEKTUR HEISST NIE 〜市 ─────────────────────────────────────────────────
//
// Der Rueckfall auf die Staedtetabelle unten traegt 28 der 47 Praefekturen, und das geht gut,
// solange Praefektur und Hauptstadt denselben Stamm schreiben (Aomori → 青森). Sechs Namen
// tragen ihn NICHT, und dort lieferte der Rueckfall eine bestimmte, falsche Gemeinde:
//
//     Tochigi    → 栃木市           (die Stadt Tochigi, nicht 栃木県)
//     Okinawa    → 沖縄市           (die Stadt in Mittel-Okinawa, nicht 沖縄県)
//     Yamanashi  → 山梨市           (die Stadt, nicht 山梨県)
//     Saitama    → さいたま市       (die Stadt heisst さいたま, die Praefektur 埼玉)
//     Ishikawa   → 石川（うるま市） (ein Ortsteil von うるま市 auf Okinawa — 500 km weg)
//     Mie        → 三重町（豊後大野市） (ein Ortsteil in Oita — eine ANDERE Praefektur)
//
// Ausgeliefert hat das 27 Sitemap-Seiten, und drei der sechs Faelle entstanden erst mit der
// japanischen Ortskampagne: vorher stand dort der unuebersetzte lateinische Name, danach ein
// bestimmter falscher Ort. Jede der sechs ist inzwischen durch eine kuratierte Zeile in
// `place-region-exonyms` abgedeckt (08./09.10.2026) — aber nur durch sie. Eine fehlende Zeile
// faellt lautlos auf die Gemeinde zurueck, und der SIEBTE Fall entsteht, sobald die
// Namensschicht wachst: sie fuehrt heute 73 Werte mit Verwaltungssuffix und 104 mit
// Klammerzusatz, von denen jeder einen Praefekturnamen tragen KANN.
//
// Also entscheidet es hier, strukturell: ein 〜市/〜町/〜村/〜区 und ein Klammerzusatz
// 「X（Y市）」 sind Gemeindeformen. Eine japanische Praefektur schreibt sich 〜県/〜都/〜府/〜道
// oder (Hauskonvention) blank, niemals so. Der Rueckfall wird dort verworfen, und uebrig bleibt
// der nackte Name — dieselbe Wahl, die `pick` oben schon fuer „State of Berlin" trifft: ein
// unuebersetzter Name ist besser als ein falscher Ort.
//
// GEGATET AUF `ja` + `JP`, UND DAS IST DIE ENGSTE EBENE, AUF DER DIE REGEL STIMMT:
//   • Nicht auf `ja` allein: in China IST ein 市 eine Verwaltungseinheit erster Ebene (北京市,
//     重慶市). Die ja-Tabellen schreiben sie heute ohne Suffix (北京, 重慶), aber eine Regel,
//     die auf die Sprache gilt, wuerde ihnen das Suffix verbieten, sobald es jemand eintraegt.
//   • Nicht in `localizedCity`: die Stadtzeilen SIND richtig, sie gehoeren nur der Stadt.
//   • Nicht in `place-major-exonyms`: dort stehen 113 geklammerte Werte in anderen Sprachen
//     («巴黎(德克萨斯州)»), und was fuer Japanisch richtig ist, entscheidet nicht fuer die.
export const JA_GEMEINDE_SUFFIX = /[市町村区]$/u;
export const JA_GEMEINDE_KLAMMER = /[（(][^）)]*[）)]\s*$/u;

/** Ist dieser Stadttabellen-Wert eine GEMEINDEform, die fuer eine japanische Praefektur nicht
 *  in Frage kommt? Nur fuer japanische Seiten japanischer Orte — sonst immer `false`. */
export function istJaGemeindeform(wert: string, locale: string, cc?: string): boolean {
  if (base_lang(locale) !== "ja" || (cc ?? "").toUpperCase() !== "JP") return false;
  return JA_GEMEINDE_SUFFIX.test(wert.trim()) || JA_GEMEINDE_KLAMMER.test(wert.trim());
}


/** Canonical, unambiguous city name. Some sources emit a bare, ambiguous short
 *  form (Open-Meteo admin3 "Frankfurt", a travel-data "Frankfurt") for places that
 *  have an established full name. This maps them to the disambiguated form using the
 *  region (admin1) or longitude. Currently the two German Frankfurts; extend as
 *  more ambiguous names surface. Non-matching names pass through unchanged. */
export function canonicalCityName(
  name: string | undefined,
  opts: { admin1?: string; countryCode?: string; lon?: number } = {},
): string {
  const raw = (name ?? "").trim();
  if (!raw) return raw;
  if ((opts.countryCode ?? "").toUpperCase() === "DE" && /^frankfurt$/i.test(raw)) {
    const a1 = (opts.admin1 ?? "").toLowerCase();
    if (a1.includes("brandenburg")) return "Frankfurt (Oder)";
    if (a1.includes("hess")) return "Frankfurt am Main";
    if (typeof opts.lon === "number") return opts.lon > 13 ? "Frankfurt (Oder)" : "Frankfurt am Main";
    return "Frankfurt am Main"; // the major one by default
  }
  return raw;
}

// A trailing German locational qualifier ("… an der Lahn", "… am Main", "… vor der
// Höhe", "… im Breisgau") or a parenthetical river ("Halle (Saale)", "Frankfurt (Oder)").
export const DE_QUALIFIER = /\s+\b(?:an|am|ob|vor|im|in|unter|bei|auf|nahe)\b\s+.*$/i;
export const DE_PAREN_RIVER = /\s*\((?:Oder|Saale|Elbe|Werra|Weser|Havel|Spree|Rhein|Main|Donau|Lahn|Ilm|Fulda|Aisch|Tauber)\)\s*$/i;
// A German administrative qualifier that prefixes an admin value with the bare place:
// "Kreisfreie Stadt München", "Stadt Köln", "Landkreis …", "Regierungsbezirk …".
export const DE_ADMIN_PREFIX = /^(?:kreisfreie stadt|stadtkreis|landkreis|regierungsbezirk|kreis|bezirk|stadt)\s+/i;

// The same thing in the other languages the geocoder emits — this was German-only, so an
// English row kept a qualifier that just restated the city and ate the width the region and
// country needed: "Berlin — City of Berlin, New Hampshire, United States", "Springfield —
// Township of Springfield, Missouri, …". On a 375px row that redundant prefix is ~20 of the
// characters that get ellipsised off the END, which is where the disambiguating country sits.
// Safe by construction: a stripped value is only DROPPED when it equals the city or the state,
// so a genuine parent ("Township of Manheim" for a place called Marburg) still survives.
export const ADMIN_PREFIX_INTL =
  /^(?:city|town|township|borough|village|municipality|county|parish|district|province|prefecture|canton|commune|comune|ville|municipio|gemeinde|gemeente|kommun|kommune|comuna|opstina|obec|gmina)\s+(?:of|de|di|du|des|del|van|d')?\s*/i;

/** Short form of a German city name for the compact TOP BAR: "Marburg an der Lahn" →
 *  "Marburg", "Bad Homburg vor der Höhe" → "Bad Homburg", "Halle (Saale)" → "Halle".
 *  The hero keeps the full official name; this only trims the header. No-op for a name
 *  without such a qualifier (and callers apply it only for DE places, so an English
 *  "Newcastle upon Tyne" is never touched). */
export function shortCityName(name: string | undefined): string {
  const raw = (name || "").trim();
  if (!raw) return raw;
  const short = raw.replace(DE_PAREN_RIVER, "").replace(DE_QUALIFIER, "").trim();
  return short || raw;
}

/** Detects an Arabic string whose characters are in REVERSED (visual) order — a known
 *  Open-Meteo geocoding-data corruption that affects many Arabic admin names, e.g.
 *  Mahdia's admin2 "ةيدهملا" (= "المهدية" backwards) or Sousse's "ةنيدملا ةسوس"
 *  (= "سوسة المدينة" backwards). Signal: a teh-marbuta (ة) or alef-maksura (ى) only
 *  ever occurs word-FINALLY in correct Arabic, so one immediately FOLLOWED by another
 *  Arabic letter (rather than a space or end-of-string) means the word is reversed.
 *  Correct multi-word values ("معتمدية صفاقس المدينة", "ولاية قابس") never match. */
export const REVERSED_ARABIC = /[ةى][ء-ي]/;
export function looksReversedArabic(s: string): boolean {
  return REVERSED_ARABIC.test(s);
}

/** A disambiguating locality for same-name places — e.g. searching "Höchst"
 *  returns several towns; this resolves "Frankfurt am Main" vs "Odenwaldkreis" vs
 *  "Wetteraukreis". Picks the most useful admin level BELOW the state: admin3
 *  (Kreis / city) first, then admin2 (region), then admin4 (municipality). The
 *  value is canonicalized (bare "Frankfurt" → "Frankfurt am Main") and any value
 *  equal to the place name (after canonicalization) or the state is skipped, so it
 *  never repeats what's already shown. Returns undefined when nothing distinguishes. */
export function placeContext(p: {
  name?: string;
  admin1?: string;
  admin2?: string;
  admin3?: string;
  admin4?: string;
  countryCode?: string;
}): string | undefined {
  const nameLow = (p.name ?? "").trim().toLowerCase();
  const nameShort = shortCityName(p.name).trim().toLowerCase();
  const stateLow = (p.admin1 ?? "").trim().toLowerCase();
  const reversed = (s: string) => [...s].reverse().join("");
  for (const a of [p.admin3, p.admin2, p.admin4]) {
    const raw = a?.trim();
    if (!raw) continue;
    const v = canonicalCityName(raw, { admin1: p.admin1, countryCode: p.countryCode });
    // Skip any admin value whose Arabic characters arrive in reversed (visual) order —
    // a broad Open-Meteo corruption across Arabic cities. Skipping (not returning) lets
    // a cleaner admin level (e.g. a correct admin3) still be used as the context.
    if (looksReversedArabic(v)) continue;
    const low = v.toLowerCase();
    // Skip a redundant admin value that just restates the city/state:
    //   • the whole value, or its first comma-segment  → "Berlin, Stadt"
    //   • the value after stripping a German admin qualifier → "Kreisfreie Stadt München",
    //     "Stadt Köln", "Landkreis Bonn" all reduce to the bare city.
    // Compared against the city name AND its short form, so "Kreisfreie Stadt Marburg"
    // matches "Marburg an der Lahn" too. A genuine parent ("Landkreis München" for a
    // village named Garching) survives, since its stripped form ≠ that village's name.
    const firstSeg = low.split(",")[0].trim();
    const stripped = low
      .replace(DE_ADMIN_PREFIX, "")
      .replace(ADMIN_PREFIX_INTL, "")
      .replace(DE_QUALIFIER, "")
      .replace(DE_PAREN_RIVER, "")
      .trim();
    if (
      low === nameLow || low === stateLow ||
      firstSeg === nameLow || firstSeg === stateLow ||
      stripped === nameLow || stripped === nameShort || stripped === stateLow
    ) continue;
    // Also skip a value that is the city/state name stored CHARACTER-REVERSED in ANY
    // script (belt-and-suspenders for reversals the Arabic heuristic above can't see,
    // e.g. a name with no teh-marbuta): if reversing it yields the city/state, drop it.
    const rev = reversed(low);
    if (rev === nameLow || rev === stateLow) continue;
    return v;
  }
  return undefined;
}
