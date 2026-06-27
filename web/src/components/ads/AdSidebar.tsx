import { AdUnit, type AdUnitProps } from "./AdUnit";

/**
 * Tall desktop sidebar unit (fixed 300×600). Desktop only — hidden on tablet and
 * mobile. For the right column of dashboards, map/grid pages, travel rankings,
 * country lists and comparisons, only where the layout has real spare width.
 */
export function AdSidebar(props: AdUnitProps) {
  return <AdUnit format="sidebar" {...props} />;
}
