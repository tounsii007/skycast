// Minimal, backward-compatible ICU MessageFormat interpolation for the app's t() strings.
//
// The app's t(key) returns a RAW template; callers interpolate {var} placeholders
// themselves. This adds ONE shared formatter that understands both the plain `{var}`
// substitution the codebase already uses AND ICU `{var, plural, …}` blocks, so a string
// can pick the grammatically-correct form per language (e.g. Russian один день / два дня /
// пять дней) instead of a single hard-coded plural. Locale plural CATEGORIES come from the
// platform's `Intl.PluralRules`, so every CLDR language is handled without a hand table.
//
// Supported syntax (a deliberate ICU subset — no select/selectordinal, no nesting of
// plurals): `{name}` and `{name, plural, =0 {…} one {…} few {…} many {…} other {…}}`.
// Inside a plural branch, `#` renders the number (localized), and plain `{name}` still
// substitutes. A template with none of this behaves exactly like the old interp().

type Params = Record<string, string | number>;

const prCache = new Map<string, Intl.PluralRules>();
function rules(locale: string): Intl.PluralRules {
  let r = prCache.get(locale);
  if (!r) {
    try {
      r = new Intl.PluralRules(locale);
    } catch {
      r = new Intl.PluralRules("en");
    }
    prCache.set(locale, r);
  }
  return r;
}

const nfCache = new Map<string, Intl.NumberFormat>();
function fmtN(locale: string, n: number): string {
  let f = nfCache.get(locale);
  if (!f) {
    try {
      f = new Intl.NumberFormat(locale);
    } catch {
      f = new Intl.NumberFormat("en");
    }
    nfCache.set(locale, f);
  }
  return f.format(n);
}

/** CLDR plural category for `n` in `locale` (e.g. "one" | "few" | "many" | "other"). */
export function selectPlural(locale: string, n: number): Intl.LDMLPluralRule {
  return rules(locale).select(n);
}

/** Read a `{ … }` block starting at `open` (index of `{`); returns [innerText, indexAfterClose]. */
function readBlock(s: string, open: number): [string, number] {
  let depth = 0;
  for (let i = open; i < s.length; i++) {
    if (s[i] === "{") depth++;
    else if (s[i] === "}") {
      depth--;
      if (depth === 0) return [s.slice(open + 1, i), i + 1];
    }
  }
  // Unbalanced — treat the rest as the block content (defensive; never throws).
  return [s.slice(open + 1), s.length];
}

/** Parse the branch list of a plural block: `=0 {…} one {…} other {…}` → {"=0":"…", one:"…"}. */
function parseBranches(s: string): Record<string, string> {
  const out: Record<string, string> = {};
  let i = 0;
  while (i < s.length) {
    while (i < s.length && /\s/.test(s[i])) i++;
    if (i >= s.length) break;
    // Category token: read until whitespace or `{`.
    let j = i;
    while (j < s.length && !/\s/.test(s[j]) && s[j] !== "{") j++;
    const cat = s.slice(i, j).trim();
    while (j < s.length && /\s/.test(s[j])) j++;
    if (s[j] !== "{") break; // malformed → stop
    const [inner, next] = readBlock(s, j);
    if (cat) out[cat] = inner;
    i = next;
  }
  return out;
}

/**
 * Format `template` with `params`, honouring ICU plural blocks for `locale`. Plain
 * `{var}` substitution and non-ICU templates are unchanged, so this is a safe drop-in
 * for the existing interp(). Missing params render as an empty string (like interp).
 */
export function icuFormat(template: string, params: Params, locale = "en"): string {
  let out = "";
  let i = 0;
  while (i < template.length) {
    const ch = template[i];
    if (ch === "{") {
      const [inner, next] = readBlock(template, i);
      i = next;
      const comma = inner.indexOf(",");
      if (comma === -1) {
        // Simple {name}
        const name = inner.trim();
        out += name in params ? String(params[name]) : "";
        continue;
      }
      const name = inner.slice(0, comma).trim();
      const rest = inner.slice(comma + 1).trim();
      // Only `plural` is supported; anything else falls back to the raw param.
      if (!rest.startsWith("plural")) {
        out += name in params ? String(params[name]) : "";
        continue;
      }
      const branchSrc = rest.slice(rest.indexOf(",") + 1);
      const branches = parseBranches(branchSrc);
      const raw = params[name];
      const n = typeof raw === "number" ? raw : Number(raw);
      const exact = `=${n}`;
      const cat = exact in branches ? exact : selectPlural(locale, n);
      const chosen = branches[cat] ?? branches.other ?? "";
      // Within the branch: `#` → localized number, and nested {vars} still substitute.
      const num = Number.isFinite(n) ? fmtN(locale, n) : String(raw ?? "");
      out += icuFormat(chosen.split("#").join(num), params, locale);
      continue;
    }
    out += ch;
    i++;
  }
  return out;
}
