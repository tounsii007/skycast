// Share payload for the compare page. Pure (name-based, brand-suffixed) so it is
// unit-tested without the i18n/DOM layer; the caller adds the URL (location.href)
// and falls back to clipboard when navigator.share is unavailable.
export function compareShareText(aName: string, bName: string): { title: string; text: string } {
  const pair = `${aName} vs ${bName}`;
  return { title: pair, text: `${pair} — Weathervio` };
}
