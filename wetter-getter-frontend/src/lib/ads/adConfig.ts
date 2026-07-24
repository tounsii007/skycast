// Central Google AdSense configuration — ALL values come from public env vars, so nothing
// is hardcoded and the whole ad layer flips off with a single flag. Read once at module
// load; NEXT_PUBLIC_* vars are statically inlined by Next.js and are safe on server+client.
//
//   NEXT_PUBLIC_WETTERGETTER_ADSENSE_CLIENT_ID=ca-pub-xxxxxxxxxxxxxxxx
//   NEXT_PUBLIC_WETTERGETTER_ADSENSE_SLOT_BANNER=xxxxxxxxxx
//   NEXT_PUBLIC_WETTERGETTER_ADSENSE_SLOT_RECTANGLE=xxxxxxxxxx
//   NEXT_PUBLIC_WETTERGETTER_ADSENSE_SLOT_SIDEBAR=xxxxxxxxxx
//   NEXT_PUBLIC_WETTERGETTER_ADSENSE_SLOT_MOBILE=xxxxxxxxxx
//   NEXT_PUBLIC_WETTERGETTER_ADSENSE_SLOT_IN_ARTICLE=xxxxxxxxxx
//   NEXT_PUBLIC_WETTERGETTER_ADS_ENABLED=true            # false → the entire ad layer renders nothing

// Namespaced with WETTERGETTER so it never collides with the Weathervio frontend's own
// NEXT_PUBLIC_WEATHERVIO_ADSENSE_* config — both apps build from the same repo/host.
export type AdSlotKey = "banner" | "rectangle" | "sidebar" | "mobile" | "inArticle";

export const adConfig = {
  /** AdSense publisher id (ca-pub-…). Empty → real ads never render. */
  clientId: (process.env.NEXT_PUBLIC_WETTERGETTER_ADSENSE_CLIENT_ID ?? "").trim(),
  /** Master switch. Only "true" enables the layer; anything else = fully off. */
  enabled: (process.env.NEXT_PUBLIC_WETTERGETTER_ADS_ENABLED ?? "").trim() === "true",
  /** Per-format ad-unit slot ids. A missing slot → that format renders nothing (or a dev placeholder). */
  slots: {
    banner: (process.env.NEXT_PUBLIC_WETTERGETTER_ADSENSE_SLOT_BANNER ?? "").trim(),
    rectangle: (process.env.NEXT_PUBLIC_WETTERGETTER_ADSENSE_SLOT_RECTANGLE ?? "").trim(),
    sidebar: (process.env.NEXT_PUBLIC_WETTERGETTER_ADSENSE_SLOT_SIDEBAR ?? "").trim(),
    mobile: (process.env.NEXT_PUBLIC_WETTERGETTER_ADSENSE_SLOT_MOBILE ?? "").trim(),
    inArticle: (process.env.NEXT_PUBLIC_WETTERGETTER_ADSENSE_SLOT_IN_ARTICLE ?? "").trim(),
  },
} as const;

/** True only in a real production build — real AdSense must never load on localhost. */
export const isProdRuntime = process.env.NODE_ENV === "production";

/** The slot id for a format, or "" when unset. */
export function adSlot(key: AdSlotKey): string {
  return adConfig.slots[key] ?? "";
}

/** Can a REAL ad be served for this slot? (client id + slot present + enabled + production). */
export function canServeRealAd(key: AdSlotKey): boolean {
  return adConfig.enabled && isProdRuntime && !!adConfig.clientId && !!adSlot(key);
}
