// SERVER component (no "use client"): serializes ONE locale's region-name table into the page,
// so the client resolves a country name to the string the SERVER rendered instead of asking its
// own ICU and hoping the two agree. They do not — see lib/region-dict.ts for the measurement.
//
// Mirrors components/i18n/I18nSeed exactly: an inert JSON data island the client reads
// SYNCHRONOUSLY (it is in the parsed HTML before React hydrates), keyed by locale in a data
// attribute. The reader is lib/place-i18n#localizedCountry.
//
// Emitted ONLY for a non-English route language (app/(intl)/[lang] via RootDocument). English
// pages need nothing: every browser ships English region data, and the four codes whose CLDR
// spelling differs between runtimes are pinned in lib/region-names.ts.
import { regionDict } from "@/lib/region-dict";

export function RegionSeed({ locale }: { locale: string }) {
  // Escape "<" so a country name containing a tag-like sequence can never break out of the
  // <script> element. JSON.parse decodes it back, so the payload is byte-identical.
  const json = JSON.stringify(regionDict(locale)).replace(/</g, "\\u003c");
  return (
    <script
      type="application/json"
      data-wv-regions={locale}
      // Inert JSON data island, not an executable script — type="application/json" means the
      // browser never runs it; the client parses textContent.
      dangerouslySetInnerHTML={{ __html: json }}
    />
  );
}
