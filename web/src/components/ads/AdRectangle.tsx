import { AdUnit, type AdUnitProps } from "./AdUnit";

/**
 * Medium rectangle (~300×250 / responsive). For free grid space — a spare right
 * column or a gap between cards. Tablet + desktop by default; on mobile only if
 * the caller explicitly opts in via `className`. Never replace weather data.
 */
export function AdRectangle(props: AdUnitProps) {
  return <AdUnit format="rectangle" {...props} />;
}
