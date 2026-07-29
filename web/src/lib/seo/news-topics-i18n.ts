import type { PageLang } from "@/lib/seo/i18n-seo";
import { NEWS_TOPICS_LOCALES } from "@/lib/seo/news-topics-locales";

// The set of languages with a native weather-news (news.*) dictionary. English is always available
// inline; a language here gets a real indexable /<lang>/weather-news/<topic> twin and joins the
// hreflang cluster. A language NOT here canonicalises onto the English URL.
export const NEWS_TRANSLATED = new Set<PageLang>(Object.keys(NEWS_TOPICS_LOCALES) as PageLang[]);

export function hasNewsLocale(lang: string): boolean {
  return NEWS_TRANSLATED.has(lang as PageLang);
}
