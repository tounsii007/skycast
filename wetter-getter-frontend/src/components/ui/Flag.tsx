// Real SVG flags (flagcdn) — Windows does NOT render regional-indicator flag emoji
// (it shows the two country letters instead), so we never use emoji for flags.
// Plain <img> keeps it dependency-free and bypasses next/image for these tiny assets.
export function Flag({ code, className = "" }: { code: string; className?: string }) {
  const cc = (code || "").toLowerCase();
  if (cc.length !== 2) {
    return <span className={`inline-block rounded-[3px] bg-white/10 ${className}`} style={{ width: "1.35em", height: "1em" }} />;
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`https://flagcdn.com/${cc}.svg`}
      alt={code.toUpperCase()}
      loading="lazy"
      className={`inline-block rounded-[3px] object-cover shadow-[0_0_0_1px_rgba(0,0,0,0.25)] ${className}`}
      style={{ width: "1.35em", height: "1em" }}
    />
  );
}

// Locale → flag country code (language flag).
export const LOCALE_FLAG: Record<string, string> = { de: "de", en: "gb", fr: "fr", es: "es", it: "it", nl: "nl", tr: "tr", ru: "ru", el: "gr", "en-us": "us", sv: "se", nb: "no", fi: "fi", pl: "pl", pt: "pt" };
