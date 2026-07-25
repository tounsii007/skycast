// Assemble native climate-risk HUB intro+faq translations from scratch-i18n/hub/*.json into the
// generated src/lib/seo/climate-risk-hub-l10n.ts. Run: node scripts/assemble-cr-hub-l10n.mjs
// These are injected into VIEW_INTRO_L10N / VIEW_FAQ_L10N in view-seo.ts so the /<lang>/climate-risk
// hub renders native (ViewIntro/ViewFaq) and self-canonicalises (isViewTranslated → true).
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const srcDir = resolve(here, "../scratch-i18n/hub");
const out = resolve(here, "../src/lib/seo/climate-risk-hub-l10n.ts");

const langs = readdirSync(srcDir)
  .filter((f) => f.endsWith(".json") && !["en.json", "de.json"].includes(f))
  .map((f) => f.replace(/\.json$/, ""))
  .sort();

const intro = [];
const faq = [];
for (const lang of langs) {
  const obj = JSON.parse(readFileSync(resolve(srcDir, `${lang}.json`), "utf8"));
  if (!obj.intro || !Array.isArray(obj.intro.groups) || obj.intro.groups.length !== 3) throw new Error(`${lang}: bad intro`);
  if (!Array.isArray(obj.faq) || obj.faq.length !== 4) throw new Error(`${lang}: bad faq (expected 4)`);
  intro.push(`  ${JSON.stringify(lang)}: ${JSON.stringify(obj.intro, null, 2).replace(/\n/g, "\n  ")},`);
  faq.push(`  ${JSON.stringify(lang)}: ${JSON.stringify(obj.faq, null, 2).replace(/\n/g, "\n  ")},`);
}

const body = `// GENERATED — do not edit by hand. Native climate-risk HUB intro + FAQ per SEO language,
// assembled from scratch-i18n/hub/*.json by scripts/assemble-cr-hub-l10n.mjs. English + German
// live inline in view-seo.ts (VIEW_SEO["climate-risk"]); these are merged into VIEW_INTRO_L10N /
// VIEW_FAQ_L10N at load so /<lang>/climate-risk renders native and self-canonicalises.
import type { ViewIntroContent, ViewFaqItem } from "./view-seo";

export const CR_HUB_INTRO: Record<string, ViewIntroContent> = {
${intro.join("\n")}
};

export const CR_HUB_FAQ: Record<string, ViewFaqItem[]> = {
${faq.join("\n")}
};
`;

writeFileSync(out, body, "utf8");
console.log(`Assembled hub intro+faq for ${langs.length} languages: ${langs.join(", ")}`);
