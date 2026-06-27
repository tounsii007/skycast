import { AdUnit, type AdUnitProps } from "./AdUnit";

/**
 * Wide leaderboard banner (responsive, ~728×90 → full-width). Hidden on mobile
 * by default — use {@link AdMobileBanner} there. Place BETWEEN content sections
 * (e.g. after the hourly forecast, after the 15-day grid, before the footer),
 * never over weather data, maps, navigation or the hero.
 */
export function AdBanner(props: AdUnitProps) {
  return <AdUnit format="banner" {...props} />;
}
