// The collapse label of the app's one disclosure button (components/ui/DisclosureButton).
//
// Until v1.26.10 every open list closed with "act.close" — "Schließen" / "Close" — which is the
// word of a dialog, not of a list folding back to its first rows. The hourly table had already
// authored the right phrase in all 34 languages ("Weniger anzeigen", "Afficher moins", "折りたたむ",
// "收起" …); every other disclosure now reads it from there, so there is ONE collapse word app-wide
// and no new translation to keep in sync.
import { hourlyTableStrings } from "./hourly-table-i18n";

/** "Show less" in the page language (a BCP47 tag like "de-DE" resolves to its base). */
export function showLessLabel(code: string): string {
  return hourlyTableStrings(code).showLess;
}
