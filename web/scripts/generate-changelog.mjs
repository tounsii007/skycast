#!/usr/bin/env node
// Generates web/CHANGELOG.md from the git history of the web/ directory.
//
// The project convention (see src/lib/version.ts) embeds the version in every
// commit subject as a trailing "(vX.Y.Z)" marker, e.g.
//   fix(rtl): content-direction for the remaining SEO pages (v1.3.69)
// This script groups those commits into one CHANGELOG section per version,
// newest first, in the order the versions appear in history (NOT semver order —
// the monorepo carries more than one version series, so chronology wins).
//
// Usage:  node scripts/generate-changelog.mjs        (from web/)
//         npm run changelog
//
// The output is committed, so the changelog is readable on GitHub without
// running anything; re-run after landing commits to refresh it.

import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const WEB_DIR = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const OUT_FILE = join(WEB_DIR, "CHANGELOG.md");

// %x1f (unit separator) can't appear in commit subjects; safe field delimiter.
const LOG = execFileSync(
  "git",
  ["log", "--date=short", "--format=%H%x1f%ad%x1f%s", "--", "."],
  { cwd: WEB_DIR, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 },
);

// Canonical marker is a trailing "(vX.Y.Z)", but plenty of commits carry the
// version inside a larger trailing parenthetical — "(Mobile/PWA → A+, v1.3.56)",
// "(Review R15, v1.3.51)" — so the version is matched anywhere in the subject
// (last occurrence wins) while only the bare "(vX.Y.Z)" form is stripped.
const VERSION_RE = /\(v(\d+\.\d+\.\d+)\)\s*$/;
const VERSION_ANYWHERE_RE = /\bv(\d+\.\d+\.\d+)\b(?!.*\bv\d+\.\d+\.\d+\b)/;
// conventional-commit prefix → human category (Keep-a-Changelog-ish labels)
const CATEGORY = {
  feat: "Added",
  fix: "Fixed",
  perf: "Performance",
  refactor: "Changed",
  style: "Changed",
  docs: "Docs",
  test: "Tests",
  chore: "Maintenance",
  build: "Maintenance",
  ci: "Maintenance",
};

/** @type {Map<string, {date: string, entries: {category: string, scope: string, text: string, hash: string}[]}>} */
const sections = new Map(); // insertion order = git order (newest first)

for (const line of LOG.split("\n")) {
  if (!line.trim()) continue;
  const [hash, date, subject] = line.split("\x1f");
  if (!hash || !subject) continue;

  const vMatch = subject.match(VERSION_RE) ?? subject.match(VERSION_ANYWHERE_RE);
  const version = vMatch ? vMatch[1] : "unversioned";
  const rest = subject.replace(VERSION_RE, "").trim();

  // "type(scope): text" | "type: text" | free-form
  const cc = rest.match(/^(\w+)(?:\(([^)]*)\))?(!)?:\s*(.*)$/);
  const type = cc ? cc[1].toLowerCase() : "";
  const entry = {
    category: CATEGORY[type] ?? "Changed",
    scope: cc?.[2] ?? "",
    text: cc ? cc[4] : rest,
    hash: hash.slice(0, 7),
  };

  // Pre-convention commits (no version marker) group by day so the early
  // history stays scannable instead of forming one giant flat bucket.
  const key = version === "unversioned" ? `${date} (pre-versioning)` : `v${version}`;
  if (!sections.has(key)) sections.set(key, { date, entries: [] });
  sections.get(key).entries.push(entry);
}

const md = (s) => s.replace(/([\\`*_[\]<>])/g, "\\$1");

let out = `# Changelog

All notable changes to the Weathervio web app (\`web/\`).

Generated from git history by \`scripts/generate-changelog.mjs\` — do not edit
by hand; re-run \`npm run changelog\` after landing commits. The version in each
heading is the \`(vX.Y.Z)\` marker every commit subject carries (see
\`src/lib/version.ts\` for the bump convention). Sections appear in commit order
(newest first); the monorepo hosts more than one version series, so a foreign
series occasionally interleaves where a shared file was touched.
`;

for (const [version, { date, entries }] of sections) {
  out += `\n## ${version} — ${date}\n\n`;
  for (const e of entries) {
    const scope = e.scope ? `**${md(e.scope)}:** ` : "";
    out += `- ${e.category}: ${scope}${md(e.text)} (${e.hash})\n`;
  }
}

writeFileSync(OUT_FILE, out, "utf8");
console.log(
  `CHANGELOG.md written: ${sections.size} versions, ` +
    `${[...sections.values()].reduce((n, s) => n + s.entries.length, 0)} entries.`,
);
