import { AdUnit, type AdUnitProps } from "./AdUnit";

/**
 * Inline mobile banner. Mobile only (hidden ≥ sm). Placed INLINE between content
 * sections — deliberately NOT sticky, so it never overlaps the app's bottom
 * navigation. Use after the hero, after the hourly forecast, before the FAQ or
 * before the footer; never at the very top of the page.
 */
export function AdMobileBanner(props: AdUnitProps) {
  return <AdUnit format="mobile" {...props} />;
}
