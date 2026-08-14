// SERVER component (no "use client"): serializes ONE locale's complete UI dictionary
// into the page as inline JSON, so the client LocaleProvider can read it SYNCHRONOUSLY
// at hydration. This is what lets the per-locale split avoid two failure modes at once:
//   • the ~1.6 MB all-languages table no longer needs to ship in the client JS bundle;
//   • the client hydrates from the EXACT dict the server rendered with → no React
//     hydration mismatch (the i18n-server contract that server & client must agree).
//
// Emitted for `en` in the root layout (the universal fallback, always available) and
// for the route language in the [lang] layout (so a /<lang>/ page's client components
// hydrate in that language). The client reader (LocaleProvider) merges every
// `script[data-wv-i18n]` it finds into its dict map.
import { mergedDict } from "@/lib/i18n-dict";

export function I18nSeed({ locale }: { locale: string }) {
  const dict = mergedDict(locale);
  // Escape "<" so a translation value that happens to contain "</script>" (or any tag)
  // can never break out of the <script> element. JSON parsers decode < back to
  // "<", so the payload is byte-identical after JSON.parse — purely a safe-embedding step.
  const json = JSON.stringify(dict).replace(/</g, "\\u003c");
  return (
    <script
      type="application/json"
      data-wv-i18n={locale}
      // eslint-disable-next-line react/no-danger -- inert JSON data island, not executable script
      dangerouslySetInnerHTML={{ __html: json }}
    />
  );
}
