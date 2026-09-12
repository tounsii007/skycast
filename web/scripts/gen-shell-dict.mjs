// Regenerates src/lib/i18n-shell.ts — the app-shell slice of the UI dictionary.
//
// The shell (AppShell's nav/footer/search) renders ABOVE the /<lang>/ layout, so it has no
// route dictionary in scope and, during SSR, no client dictionaries either. Without this slice
// its keys render as raw text ("nav.overview") in the served HTML of every page. See the
// generated file's header for the full rationale.
//
//   node scripts/gen-shell-dict.mjs                       # against a local dev server
//   BASE=https://weathervio.com node scripts/gen-shell-dict.mjs
//
// Values come from /api/i18n/<locale>, which serves mergedDict() — the same source the page
// seeds from — so the slice can never disagree with the full table. Run this after adding a
// t("…") call to any shell component, or that key will render raw on the server again.
import { readFile, writeFile, readdir } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const SRC = join(HERE, "..", "src");
const OUT = join(SRC, "lib", "i18n-shell.ts");
const BASE = process.env.BASE ?? "http://127.0.0.1:3000";

// Kept in sync with LOCALES in src/lib/i18n.tsx (base subtags only — regional codes resolve
// onto their base at lookup time, so shipping them again would only duplicate bytes).
const LANGS = "en de fr es it pt nl pl ru uk ro el cs sk hu sv da fi nb bg hr sl lt lv et ca is tr ar fa ja zh ko vi".split(" ");

/** Components that render in the SHELL — i.e. outside the /<lang>/ layout. */
const SHELL_GLOBS = [join(SRC, "components", "shell")];
const SHELL_FILES = [
  join(SRC, "components", "seo", "SeoFooter.tsx"),
  join(SRC, "components", "seo", "LegalLinks.tsx"),
  // The branded 404 renders with NO LocaleProvider above it on a localized URL; it reads its five
  // strings from this slice by the path's language (see NotFoundView).
  join(SRC, "components", "seo", "NotFoundView.tsx"),
];

async function walk(dir) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...(await walk(p)));
    else if (/\.tsx?$/.test(e.name) && !/\.test\./.test(e.name)) out.push(p);
  }
  return out;
}

const files = [];
for (const d of SHELL_GLOBS) files.push(...(await walk(d)));
for (const f of SHELL_FILES) files.push(f);

const keys = new Set();
for (const f of files) {
  const src = await readFile(f, "utf8").catch(() => "");
  for (const m of src.matchAll(/\bt\("([a-zA-Z0-9]+\.[a-zA-Z0-9]+)"\)/g)) keys.add(m[1]);
  // Nav tables hold their labels as data (`key: "navg.forecast"`) and render them via t(item.key),
  // which the call scan above cannot see.
  for (const m of src.matchAll(/\bkey:\s*"([a-zA-Z0-9]+\.[a-zA-Z0-9]+)"/g)) keys.add(m[1]);
}
// UNION with the keys already in the file. The static scan only sees literal t("…") calls in
// the shell components themselves; several shell keys arrive indirectly (nav tables in lib/,
// sub-components of the footer) and were established empirically from the served HTML. Losing
// them would silently reintroduce raw keys, so the existing set is authoritative and the scan
// can only ADD to it.
const prevForKeys = await readFile(OUT, "utf8").catch(() => "");
const SHELL_START = "export const SHELL_DICT: Record<string, ShellDict> = ";
const sIdx = prevForKeys.indexOf(SHELL_START);
if (sIdx >= 0) {
  const from = sIdx + SHELL_START.length;
  const json = prevForKeys.slice(from, prevForKeys.indexOf(";", from));
  for (const k of Object.keys(JSON.parse(json).en ?? {})) keys.add(k);
}
const KEYS = [...keys].sort();
if (!KEYS.length) throw new Error("no shell keys found — did the shell move?");

const dict = {};
for (const lang of LANGS) {
  const res = await fetch(`${BASE}/api/i18n/${lang}`);
  if (!res.ok) throw new Error(`GET /api/i18n/${lang} → ${res.status} (is ${BASE} running?)`);
  const full = await res.json();
  const missing = KEYS.filter((k) => !full[k]);
  // English is the universal fallback: a key missing THERE is missing everywhere, which means
  // a shell component references a key no table defines. Fail loudly rather than ship a hole.
  if (lang === "en" && missing.length) throw new Error(`keys absent from the en table: ${missing.join(", ")}`);
  dict[lang] = Object.fromEntries(KEYS.filter((k) => full[k]).map((k) => [k, full[k]]));
}

// PAGE_EN_DICT keys are preserved from the existing file: they are the keys ENGLISH page
// components render during SSR, which cannot be derived from the shell scan above. Adding a
// route whose client copy renders raw keys means appending them here (measure with:
// curl <route> | grep -oE '>[a-z0-9]+[.][a-zA-Z0-9]+<'). Values are always refreshed.
const prev = await readFile(OUT, "utf8").catch(() => "");
const pageMatch = prev.match(/export const PAGE_EN_DICT: ShellDict = (\{.*?\});/s);
const PAGE_KEYS = pageMatch ? Object.keys(JSON.parse(pageMatch[1])) : [];
if (!PAGE_KEYS.length) throw new Error("PAGE_EN_DICT keys missing — refusing to drop them");
const enFull = await (await fetch(`${BASE}/api/i18n/en`)).json();
const pageDict = Object.fromEntries(PAGE_KEYS.filter((k) => enFull[k]).map((k) => [k, enFull[k]]));

const header = await readFile(OUT, "utf8")
  .then((s) => s.slice(0, s.indexOf("export const SHELL_DICT")))
  .catch(() => "");
if (!header) throw new Error(`cannot read the existing header from ${OUT}`);

const body = JSON.stringify(dict, null, 0);
const tail = `;

/**
 * Shell-scope lookup: exact locale, then its base subtag (de-AT → de), then English.
 * Returns undefined when the key is not a shell key, so callers keep their own fallback.
 */
export function shellString(code: string, key: string): string | undefined {
  const base = code.split("-")[0];
  return SHELL_DICT[code]?.[key] ?? SHELL_DICT[base]?.[key] ?? SHELL_DICT.en?.[key];
}
`;

const PAGE_MARKER = "// PAGE-content keys";
const pageStart = prev.indexOf(PAGE_MARKER);
const pageEnd = prev.indexOf("export const PAGE_EN_DICT");
if (pageStart < 0 || pageEnd < 0) {
  throw new Error("PAGE_EN_DICT block not found — refusing to write a file that would drop it");
}
const pageBlock = prev.slice(pageStart, pageEnd);

const parts = [
  header + "export const SHELL_DICT: Record<string, ShellDict> = " + body + ";",
  "",
  pageBlock + "export const PAGE_EN_DICT: ShellDict = " + JSON.stringify(pageDict) + ";",
  tail.slice(tail.indexOf("/**")),
];

await writeFile(OUT, parts.join("\n"), "utf8");
console.log(
  `i18n-shell.ts: ${KEYS.length} shell keys x ${LANGS.length} languages + ${PAGE_KEYS.length} English page keys`,
);
