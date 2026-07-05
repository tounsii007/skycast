// Real SVG flags (flagcdn) — Windows does NOT render regional-indicator flag emoji
// (it shows the two country letters instead), so we never use emoji for flags.
// Served through our same-origin /api/flag proxy so they carry a decade-long, immutable
// Cache-Control (fetched once, then never re-requested) and img-src stays 'self'.
export function Flag({ code, className = "" }: { code: string; className?: string }) {
  const cc = (code || "").toLowerCase();
  if (cc.length !== 2) {
    return <span className={`inline-block rounded-[3px] bg-white/10 ${className}`} style={{ width: "1.35em", height: "1em" }} />;
  }
  return (
    <img
      src={`/api/flag/${cc}`}
      alt={code.toUpperCase()}
      loading="lazy"
      className={`inline-block rounded-[3px] object-cover shadow-[0_0_0_1px_rgba(0,0,0,0.25)] ${className}`}
      style={{ width: "1.35em", height: "1em" }}
    />
  );
}

// Locale → flag country code (language flag).
export const LOCALE_FLAG: Record<string, string> = { de: "de", en: "gb", fr: "fr", es: "es", it: "it", nl: "nl", tr: "tr", ru: "ru", el: "gr", "en-us": "us", sv: "se", nb: "no", fi: "fi", pl: "pl", pt: "pt" };
