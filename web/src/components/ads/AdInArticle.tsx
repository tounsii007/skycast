import { AdUnit, type AdUnitProps } from "./AdUnit";

/**
 * Native-style in-article (fluid) unit for text & SEO pages — city/country
 * weather, comparisons, best-time-to-visit, news, explainers and FAQ blocks.
 * Designed to sit calmly between paragraphs/sections on every viewport.
 */
export function AdInArticle(props: AdUnitProps) {
  return <AdUnit format="in-article" {...props} />;
}
