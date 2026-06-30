/**
 * The six CLDR plural categories. A language uses a subset: English has only
 * {one, other}; German the same; Slavic languages (ru/uk/pl/cs/sk/hr/sl/lt…)
 * add {few, many}; Arabic exercises the full set {zero, one, two, few, many,
 * other}. `Intl.PluralRules` knows which categories each locale actually uses
 * and which one a given `n` falls into.
 */
export type PluralForms = Partial<Record<Intl.LDMLPluralRule, string>>;

// Constructing Intl.PluralRules is not free; cache one instance per BCP-47 tag.
const RULES = new Map<string, Intl.PluralRules>();

function rulesFor(tag: string): Intl.PluralRules {
  let r = RULES.get(tag);
  if (!r) {
    try {
      r = new Intl.PluralRules(tag);
    } catch {
      r = new Intl.PluralRules("en");
    }
    RULES.set(tag, r);
  }
  return r;
}

/** The CLDR category names a value may be tagged with in a forms spec. */
const CATEGORIES: Intl.LDMLPluralRule[] = ["zero", "one", "two", "few", "many", "other"];
const CATEGORY_SET = new Set<string>(CATEGORIES);

/**
 * Parse a forms-bearing i18n value into a {@link PluralForms} map.
 *
 * The convention (shared by `lbl.activeAlerts` and `sec.statsRange` in
 * i18n-extra.ts) encodes one template per CLDR category, the categories joined
 * by " | " (spaces optional) and each prefixed by `category=`:
 *
 *   en  "one={n} active alert | other={n} active alerts"
 *   de  "one={n} Tag | other={n} Tage"
 *   ru  "one={n} день | few={n} дня | many={n} дней"
 *   ar  "zero=… | one=… | two=… | few=… | many=… | other=…"
 *
 * Tagging each part by name (rather than positionally) keeps the spec
 * unambiguous however many categories a language declares and in whatever order
 * they appear. A spec with no `category=` prefixes at all is treated as a single
 * `other` template, so a plain "{n} days" string still parses to something
 * usable (graceful degradation for any value that predates the convention).
 */
export function parsePluralForms(spec: string): PluralForms {
  const forms: PluralForms = {};
  let tagged = false;
  for (const raw of spec.split("|")) {
    const part = raw.trim();
    if (!part) continue;
    const eq = part.indexOf("=");
    if (eq > 0) {
      const cat = part.slice(0, eq).trim();
      if (CATEGORY_SET.has(cat)) {
        forms[cat as Intl.LDMLPluralRule] = part.slice(eq + 1).trim();
        tagged = true;
        continue;
      }
    }
    // Untagged fragment: only meaningful when the whole value is a bare template.
    if (!tagged && !forms.other) forms.other = part;
  }
  return forms;
}

/**
 * Pick the grammatically-correct form for `n` in `tag`'s language and substitute
 * `{n}` with the (Latin-digit) count. `forms` is a partial map of CLDR plural
 * categories to template strings; we look up the category `Intl.PluralRules`
 * returns for `n`, falling back to `forms.other` (always required in CLDR) and
 * finally to whatever form is present, so a caller that only supplies the
 * categories a language uses still renders something sensible.
 *
 * Pragmatic by design: callers pass the already-translated noun forms they need
 * (e.g. from existing i18n keys), so this adds no new translation keys — it just
 * routes `n` to the right one. For native-digit rendering, format `n` via
 * `fmtNum` and pass the result through `forms` yourself; the count here is the
 * raw number so plural selection stays correct.
 */
export function plural(tag: string, n: number, forms: PluralForms): string {
  const cat = rulesFor(tag).select(n);
  const template =
    forms[cat] ?? forms.other ?? forms.one ?? Object.values(forms)[0] ?? "{n}";
  return template.replace(/\{n\}/g, String(n));
}

/**
 * Select-and-fill a pluralized i18n value in one step, with native-digit
 * support. `spec` is a forms-bearing value (see {@link parsePluralForms}); the
 * grammatical category is chosen from the *raw* `n` (so selection stays correct
 * for Arabic/Slavic teens regardless of how the count is rendered), then `{n}`
 * is replaced by `format(n)` — pass `fmtNum(n, tag)` to get the locale's native
 * digits (Arabic-Indic for `ar`, Persian for `fa`), or omit `format` for Latin
 * digits.
 *
 * Example: `pluralFrom("ar", 3, "zero=…|one=…|two=…|few={n} يوم|…", (n) => fmtNum(n, "ar"))`
 * picks `few` for 3 and renders "3 يوم".
 */
export function pluralFrom(
  tag: string,
  n: number,
  spec: string,
  format?: (n: number) => string,
): string {
  const forms = parsePluralForms(spec);
  const cat = rulesFor(tag).select(n);
  const template =
    forms[cat] ?? forms.other ?? forms.one ?? Object.values(forms)[0] ?? "{n}";
  const rendered = format ? format(n) : String(n);
  return template.replace(/\{n\}/g, rendered);
}
