import { ImageResponse } from "next/og";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { ReactElement } from "react";
import { OG_KINDS, type OgKind } from "./og-kind";
import { ogIcon } from "./og-icon";
import { brandIconElement } from "./brand-icon";

// Shared renderer for the DYNAMIC per-city social cards used by the weather routes'
// opengraph-image / twitter-image files. Kept free of the ~50 MB WORLD_PLACES dataset
// (locations.ts) so it stays a light, pure view: the route files resolve the city and
// pass plain strings in. Palette mirrors the app shell + the static brand card
// (opengraph-image.tsx) so a shared /weather/<city> link looks native to the product.
//
// LAYOUT — a 1200×630 card is seen at ~300 px wide in Google Discover, image search and the
// Search Console "my content" list, so it is built around what survives that downscale:
//   • the place name, set as large as it will fit, on the left half;
//   • the country's real flag beside the country name — the fastest "this is my place" signal
//     there is, and the only piece of hard data on the card;
//   • a per-page-type emblem on the right half (which used to be EMPTY dark space) plus the
//     matching accent colour, so a fire-weather card and a rain-nowcast card are told apart
//     before a single word is read;
//   • a fixed brand lockup bottom-right and a fixed accent rule along the top, so a reader who
//     sees several of our cards in one feed recognises the second one.
// Sub-30 px text is decoration at thumbnail size and is treated as such: the chip row carries the
// page's own subject labels, never anything a reader must read to understand the card.
export const OG_SIZE = { width: 1200, height: 630 };
export const OG_CONTENT_TYPE = "image/png";

// next/og (Satori) ships only a Latin/CJK-capable default font — Arabic-script and Hebrew
// glyphs are absent, so a localized ar/fa/ur/he title makes the render THROW ("failed to
// pipe response" → 5xx; confirmed live: /og/view?title=<arabic> → 502 while CJK/Cyrillic
// render fine). Strip those runs and fall back to the brand so the card ALWAYS renders a
// valid PNG instead of erroring. (A fully native-script card would need a bundled Noto Sans
// Arabic/Hebrew font passed via `fonts` — a follow-up.) ASCII-only source (RegExp string) so
// the ranges can't be mangled by editor/encoding. Covers Hebrew/Arabic/Syriac/Thaana/NKo/
// Samaritan/Mandaic/Arabic-Ext + the Hebrew/Arabic presentation forms; leaves CJK, Cyrillic,
// Greek, Latin untouched.
const OG_UNSUPPORTED = new RegExp("[\\u0590-\\u08FF\\uFB1D-\\uFDFF\\uFE70-\\uFEFF]", "g");
export function ogSafe(s: string, fallback = ""): string {
  const stripped = (s || "").replace(OG_UNSUPPORTED, "").replace(/\s+/g, " ").trim();
  return stripped || fallback;
}

// Long place names (e.g. "Nizhny Novgorod", CJK strings) must not overflow the left column —
// step the headline size down as the name grows. Sized against the 640 px text column, not the
// full card, because the emblem owns the right half.
function headlineSize(name: string): number {
  const n = name.length;
  if (n <= 9) return 118;
  if (n <= 14) return 96;
  if (n <= 20) return 78;
  if (n <= 30) return 60;
  return 48;
}

// ── Country flag ─────────────────────────────────────────────────────────────────────────────
// The bundled /public/flags/<cc>.svg set (the same 252 files the site's <Flag> component serves).
// Satori cannot fetch a URL mid-render without adding a network round-trip — and a failed fetch
// takes the whole card down with it — so the file is read from disk and inlined as a data URI.
// Reads are memoised: a card is rendered per crawl of ~5 M URLs, and the file never changes.
const FLAG_CACHE = new Map<string, string | null>();
function flagDataUri(cc: string): string | null {
  const code = (cc || "").toLowerCase();
  if (!/^[a-z]{2}$/.test(code)) return null;
  const hit = FLAG_CACHE.get(code);
  if (hit !== undefined) return hit;
  let uri: string | null = null;
  try {
    // Only ever reached from the /og/* route handlers, which run on the Node tier — hence the
    // plain node:fs import rather than a fetch of our own static asset.
    const svg = readFileSync(join(process.cwd(), "public", "flags", `${code}.svg`));
    uri = `data:image/svg+xml;base64,${svg.toString("base64")}`;
  } catch {
    // Unknown code, or a runtime without the public/ tree — the card simply omits the flag.
    uri = null;
  }
  FLAG_CACHE.set(code, uri);
  return uri;
}

/** Faint map-graticule lines — texture that reads as "a map" at full size and as a subtle
 *  vignette in a thumbnail, at a cost of eleven divs. */
function graticule(accent: string): ReactElement[] {
  const lines: ReactElement[] = [];
  for (let i = 1; i <= 7; i++) {
    lines.push(
      <div
        key={`v${i}`}
        style={{ position: "absolute", left: i * 150, top: 0, width: 1, height: 630, display: "flex", backgroundColor: accent, opacity: 0.05 }}
      />,
    );
  }
  for (let i = 1; i <= 4; i++) {
    lines.push(
      <div
        key={`h${i}`}
        style={{ position: "absolute", left: 0, top: i * 126, width: 1200, height: 1, display: "flex", backgroundColor: accent, opacity: 0.05 }}
      />,
    );
  }
  return lines;
}

export function renderWeatherOg({
  cityName,
  country,
  eyebrow,
  subtitle,
  kind = "weather",
  countryCode,
  chips = [],
}: {
  cityName: string;
  country: string;
  /** Small kicker above the place name, e.g. "Rain nowcast" — already localized by the caller. */
  eyebrow: string;
  /** Optional free-text line under the place, used by the app-view cards (/og/view). */
  subtitle?: string;
  /** Page type → accent pair + pictogram. Defaults to the generic city-weather look. */
  kind?: OgKind;
  /** ISO-2 country code; renders the bundled flag beside the country name. */
  countryCode?: string;
  /** Up to three short subject labels for this page type, already localized. */
  chips?: string[];
}): ImageResponse {
  // Sanitize every text field up front so an Arabic/Hebrew value can never reach Satori.
  const safeCity = ogSafe(cityName, "Weathervio");
  const safeCountry = ogSafe(country);
  const safeEyebrow = ogSafe(eyebrow, "Weathervio");
  const safeSubtitle = ogSafe(subtitle ?? "");
  const safeChips = chips.map((c) => ogSafe(c)).filter(Boolean).slice(0, 3);
  const spec = OG_KINDS[kind] ?? OG_KINDS.weather;
  const { accent, accent2 } = spec;
  const flag = countryCode ? flagDataUri(countryCode) : null;
  // On a COUNTRY card the place name already is the country, so the flag stands alone in that
  // row — at the small "beside the country name" size it would read as a stray pixel block.
  const flagW = safeCountry ? 60 : 88;
  const flagH = safeCountry ? 42 : 62;

  const res = new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "72px 76px",
          position: "relative",
          backgroundColor: "#060914",
          backgroundImage: `radial-gradient(1000px 640px at 84% 4%, ${accent}2e, transparent 62%), radial-gradient(860px 560px at 2% 108%, ${accent2}26, transparent 60%)`,
          fontFamily: "sans-serif",
          color: "#e6edf7",
        }}
      >
        {graticule(accent)}

        {/* Fixed brand signature: the same accent rule sits on every card, whatever the crop. */}
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: 1200,
            height: 10,
            display: "flex",
            backgroundImage: `linear-gradient(90deg, ${accent}, ${accent2})`,
          }}
        />

        {/* Emblem — the page type, legible at any thumbnail size, filling what used to be
            600 px of empty background. */}
        <div
          style={{
            position: "absolute",
            left: 790,
            top: 168,
            width: 300,
            height: 300,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: 150,
            border: `2px solid ${accent}33`,
            backgroundImage: `radial-gradient(circle at 50% 45%, ${accent}24 0%, ${accent}0a 55%, rgba(0,0,0,0) 72%)`,
          }}
        >
          {ogIcon(spec.icon, 156, accent, accent2)}
        </div>

        {/* ── Left column: kicker, place, country, chips ── */}
        <div style={{ display: "flex", flexDirection: "column", width: 700 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              alignSelf: "flex-start",
              gap: 14,
              padding: "12px 26px 12px 18px",
              borderRadius: 999,
              backgroundColor: `${accent}1f`,
              border: `1px solid ${accent}59`,
              fontSize: 28,
              letterSpacing: "3px",
              textTransform: "uppercase",
              color: accent,
            }}
          >
            {ogIcon(spec.icon, 34, accent, accent2)}
            {safeEyebrow}
          </div>

          <div
            style={{
              display: "flex",
              marginTop: 30,
              fontSize: headlineSize(safeCity),
              fontWeight: 700,
              letterSpacing: "-2px",
              lineHeight: 1.02,
              color: "#ffffff",
            }}
          >
            {safeCity}
          </div>

          {safeCountry || flag ? (
            <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 20 }}>
              {flag ? (
                <div
                  style={{
                    display: "flex",
                    width: flagW,
                    height: flagH,
                    borderRadius: 7,
                    overflow: "hidden",
                    border: "1px solid rgba(255,255,255,0.22)",
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={flag} width={flagW} height={flagH} alt="" />
                </div>
              ) : null}
              {safeCountry ? (
                <div style={{ display: "flex", fontSize: 42, fontWeight: 500, color: accent }}>{safeCountry}</div>
              ) : null}
            </div>
          ) : null}

          {safeSubtitle ? (
            <div style={{ display: "flex", marginTop: 26, fontSize: 30, color: "#8b9ab5", lineHeight: 1.3 }}>
              {safeSubtitle}
            </div>
          ) : null}

          {safeChips.length ? (
            <div style={{ display: "flex", marginTop: 30, gap: 12 }}>
              {safeChips.map((c) => (
                <div
                  key={c}
                  style={{
                    display: "flex",
                    padding: "9px 20px",
                    borderRadius: 999,
                    backgroundColor: "rgba(255,255,255,0.055)",
                    border: "1px solid rgba(255,255,255,0.10)",
                    fontSize: 26,
                    color: "#a9b8d0",
                  }}
                >
                  {c}
                </div>
              ))}
            </div>
          ) : null}
        </div>

        {/* Brand lockup — same corner, same colours on every card, whatever the kind's accent. */}
        <div
          style={{
            position: "absolute",
            right: 76,
            bottom: 62,
            display: "flex",
            alignItems: "center",
            gap: 16,
          }}
        >
          <div style={{ display: "flex", width: 54, height: 54 }}>{brandIconElement(54)}</div>
          <div style={{ display: "flex", fontSize: 34, fontWeight: 600 }}>
            <span style={{ color: "#4cc9ff" }}>Weather</span>
            <span style={{ color: "#8b7bff" }}>vio</span>
          </div>
        </div>
      </div>
    ),
    OG_SIZE,
  );
  // City/country cards are effectively immutable — let the CDN + social scrapers
  // cache them hard so we never re-render the same card on repeated shares/crawls.
  res.headers.set("Cache-Control", "public, max-age=86400, s-maxage=604800, stale-while-revalidate=604800");
  return res;
}
