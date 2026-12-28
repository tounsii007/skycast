import { ImageResponse } from "next/og";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { ReactElement } from "react";
import { OG_KINDS, type OgKind } from "./og-kind";
import { ogIcon } from "./og-icon";
import { ogMotif } from "./og-motif";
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
//
// DEPTH comes only from gradients and hairlines: Satori has no blur filter, so every "glow" here
// is a radial-gradient and every edge highlight a 1–2 px div. `weatherOgCard` returns the element
// (rather than only the finished PNG) so a review sheet can render several cards side by side at
// thumbnail scale — which is how this layout was judged.
export const OG_SIZE = { width: 1200, height: 630 };
export const OG_CONTENT_TYPE = "image/png";

// Legacy renderers that use Satori without script fonts still need this fallback.
// renderWeatherOg preserves Arabic/Persian through nativeOgText instead: joined
// glyphs are shaped with the bundled font before Satori composes the card.
// ASCII-only source (RegExp string) so
// the ranges can't be mangled by editor/encoding. Covers Hebrew/Arabic/Syriac/Thaana/NKo/
// Samaritan/Mandaic/Arabic-Ext + the Hebrew/Arabic presentation forms; leaves CJK, Cyrillic,
// Greek, Latin untouched.
const OG_UNSUPPORTED = new RegExp("[\\u0590-\\u08FF\\uFB1D-\\uFDFF\\uFE70-\\uFEFF]", "g");
export function ogSafe(s: string, fallback = ""): string {
  const stripped = (s || "").replace(OG_UNSUPPORTED, "").replace(/\s+/g, " ").trim();
  return stripped || fallback;
}

// Long place names (e.g. "Nizhny Novgorod", CJK strings) must not overflow the left column —
// step the headline size down as the name grows. Sized against the 680 px text column, not the
// full card, because the emblem owns the right half. Two lines are allowed (lineHeight 0.98), so
// the step-down stays gentle: "Nizhny Novgorod" reads far better at 104 px over two lines than
// at 60 px on one.
function headlineSize(name: string): number {
  const n = name.length;
  if (n <= 10) return 122;
  if (n <= 16) return 104;
  if (n <= 24) return 84;
  if (n <= 34) return 66;
  return 52;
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

/** Faint map graticule — texture that reads as "a map" at full size and as a subtle vignette in a
 *  thumbnail. Every third line is brighter, the way a real graticule marks its major parallels. */
function graticule(accent: string): ReactElement[] {
  const lines: ReactElement[] = [];
  for (let i = 1; i <= 9; i++) {
    lines.push(
      <div
        key={`v${i}`}
        style={{ position: "absolute", left: i * 120, top: 0, width: 1, height: 630, display: "flex", backgroundColor: accent, opacity: i % 3 === 0 ? 0.08 : 0.035 }}
      />,
    );
  }
  for (let i = 1; i <= 6; i++) {
    lines.push(
      <div
        key={`h${i}`}
        style={{ position: "absolute", left: 0, top: i * 90, width: 1200, height: 1, display: "flex", backgroundColor: accent, opacity: i % 3 === 0 ? 0.08 : 0.035 }}
      />,
    );
  }
  return lines;
}

export interface WeatherOgCardProps {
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
}

export interface OgTextImage { src: string; width: number; height: number }
export interface OgTextImages {
  title: OgTextImage;
  eyebrow: OgTextImage;
  country?: OgTextImage;
  subtitle?: OgTextImage;
  chips: OgTextImage[];
}

function TextImage({image}: {image: OgTextImage}) {
  // The text has already been shaped into a transparent PNG by the native font engine.
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={image.src} width={image.width} height={image.height} alt="" />;
}

/** The card as an element. `renderWeatherOg` turns it into the PNG; the review sheet scales it. */
export function weatherOgCard({
  cityName,
  country,
  eyebrow,
  subtitle,
  kind = "weather",
  countryCode,
  chips = [],
}: WeatherOgCardProps, textImages?: OgTextImages): ReactElement {
  const safeCity = ogSafe(cityName, "Weathervio");
  const safeCountry = ogSafe(country);
  const safeEyebrow = ogSafe(eyebrow, "Weathervio");
  const safeSubtitle = ogSafe(subtitle ?? "");
  const safeChips: Array<string | OgTextImage> = textImages?.chips ?? chips.map((c) => ogSafe(c)).filter(Boolean).slice(0, 3);
  const spec = OG_KINDS[kind] ?? OG_KINDS.weather;
  const { accent, accent2 } = spec;
  const flag = countryCode ? flagDataUri(countryCode) : null;
  // On a COUNTRY card the place name already is the country, so the flag stands alone in that
  // row — at the small "beside the country name" size it would read as a stray pixel block.
  const hasCountry = Boolean(safeCountry || textImages?.country);
  const flagW = hasCountry ? 60 : 92;
  const flagH = hasCountry ? 42 : 64;

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        padding: "76px 76px 72px",
        position: "relative",
        backgroundColor: "#05080f",
        fontFamily: "sans-serif",
        color: "#e6edf7",
      }}
    >
      {/* ── Ground: two accent blooms, a diagonal light sweep and a bottom vignette, each its own
             layer so the strongest light sits opposite the headline. ── */}
      <div style={{ position: "absolute", left: 0, top: 0, width: 1200, height: 630, display: "flex", backgroundImage: `radial-gradient(760px 520px at 88% -6%, ${accent}33, transparent 68%)` }} />
      <div style={{ position: "absolute", left: 0, top: 0, width: 1200, height: 630, display: "flex", backgroundImage: `radial-gradient(680px 460px at -4% 106%, ${accent2}2b, transparent 66%)` }} />
      {ogMotif(spec.icon, accent, accent2)}
      {graticule(accent)}
      <div style={{ position: "absolute", left: 0, top: 0, width: 1200, height: 630, display: "flex", backgroundImage: "linear-gradient(118deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0) 38%)" }} />
      <div style={{ position: "absolute", left: 0, top: 330, width: 1200, height: 300, display: "flex", backgroundImage: "linear-gradient(180deg, rgba(3,6,12,0) 0%, rgba(3,6,12,0.72) 100%)" }} />
      {/* SCRIMS — the motif is decoration and must never cost legibility. A soft scrim over the
          left column keeps the place name on quiet ground whatever the motif does behind it, and a
          second one seats the brand lockup: without them the haze bands ran straight through the
          wordmark and the ray fan crossed the country line. */}
      <div style={{ position: "absolute", left: 0, top: 0, width: 800, height: 630, display: "flex", backgroundImage: "linear-gradient(90deg, rgba(5,8,15,0.93) 0%, rgba(5,8,15,0.66) 46%, rgba(5,8,15,0) 100%)" }} />
      <div style={{ position: "absolute", left: 760, top: 380, width: 440, height: 250, display: "flex", backgroundImage: "radial-gradient(400px 230px at 80% 84%, rgba(4,7,13,0.99) 0%, rgba(4,7,13,0.78) 46%, rgba(4,7,13,0) 74%)" }} />

      {/* Fixed brand signature: the same accent rule on every card, whatever the crop, with a soft
          bleed under it so it reads as light rather than as a sticker. */}
      <div style={{ position: "absolute", left: 0, top: 0, width: 1200, height: 8, display: "flex", backgroundImage: `linear-gradient(90deg, ${accent}, ${accent2})` }} />
      <div style={{ position: "absolute", left: 0, top: 8, width: 1200, height: 26, display: "flex", backgroundImage: `linear-gradient(180deg, ${accent}22, transparent 100%)` }} />

      {/* ── Emblem: an outer ring, a glass disc and the page type's pictogram. ── */}
      <div style={{ position: "absolute", left: 690, top: 75, width: 480, height: 480, display: "flex", backgroundImage: `radial-gradient(circle at 50% 50%, ${accent}26 0%, ${accent}0d 42%, rgba(0,0,0,0) 66%)` }} />
      <div style={{ position: "absolute", left: 762, top: 147, width: 336, height: 336, display: "flex", borderRadius: 168, border: `1px solid ${accent}29` }} />
      <div
        style={{
          position: "absolute",
          left: 794,
          top: 179,
          width: 272,
          height: 272,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          borderRadius: 136,
          border: `1px solid ${accent}5c`,
          backgroundImage: `radial-gradient(circle at 50% 20%, rgba(255,255,255,0.10) 0%, ${accent}2e 46%, rgba(255,255,255,0.02) 76%)`,
        }}
      >
        {ogIcon(spec.icon, 148, accent, accent2)}
      </div>
      {/* top edge highlight — the one cue that makes a flat circle read as glass */}
      <div style={{ position: "absolute", left: 852, top: 180, width: 156, height: 2, display: "flex", borderRadius: 1, backgroundImage: "linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,0.42), rgba(255,255,255,0))" }} />

      {/* ── Left column: kicker, place, rule, country, chips ── */}
      <div style={{ display: "flex", flexDirection: "column", width: 680 }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            alignSelf: "flex-start",
            gap: 13,
            padding: "11px 24px 11px 16px",
            borderRadius: 999,
            backgroundImage: `linear-gradient(120deg, ${accent}2b, ${accent}12)`,
            border: `1px solid ${accent}4d`,
            fontSize: 27,
            letterSpacing: textImages ? 0 : "3px",
            textTransform: "uppercase",
            color: accent,
          }}
        >
          {ogIcon(spec.icon, 32, accent, accent2)}
          {textImages ? <TextImage image={textImages.eyebrow} /> : safeEyebrow}
        </div>

        <div
          style={{
            display: "flex",
            marginTop: 28,
            fontSize: headlineSize(safeCity),
            fontWeight: 700,
            letterSpacing: textImages ? 0 : "-2.5px",
            lineHeight: 0.98,
            color: "#ffffff",
            maxWidth: 680,
          }}
        >
          {textImages ? <TextImage image={textImages.title} /> : safeCity}
        </div>

        {/* short accent rule: structure between the name and its context line, without a divider */}
        <div style={{ display: "flex", marginTop: 24, width: 84, height: 4, borderRadius: 2, backgroundImage: `linear-gradient(90deg, ${accent}, ${accent}00)` }} />

        {hasCountry || flag ? (
          <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 20 }}>
            {flag ? (
              <div
                style={{
                  display: "flex",
                  width: flagW,
                  height: flagH,
                  borderRadius: 8,
                  overflow: "hidden",
                  border: "1px solid rgba(255,255,255,0.26)",
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={flag} width={flagW} height={flagH} alt="" />
              </div>
            ) : null}
            {hasCountry ? (
              <div style={{ display: "flex", fontSize: 42, fontWeight: 500, color: "#cfe0f5" }}>{textImages?.country ? <TextImage image={textImages.country} /> : safeCountry}</div>
            ) : null}
          </div>
        ) : null}

        {safeSubtitle || textImages?.subtitle ? (
          <div style={{ display: "flex", marginTop: 24, fontSize: 30, color: "#93a3bd", lineHeight: 1.3, maxWidth: 640 }}>
            {textImages?.subtitle ? <TextImage image={textImages.subtitle} /> : safeSubtitle}
          </div>
        ) : null}

        {safeChips.length ? (
          <div style={{ display: "flex", marginTop: 28, gap: 11 }}>
            {safeChips.map((c, i) => (
              <div
                key={i}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  padding: "9px 18px 9px 14px",
                  borderRadius: 999,
                  backgroundColor: "rgba(255,255,255,0.05)",
                  border: "1px solid rgba(255,255,255,0.11)",
                  fontSize: 25,
                  color: "#aebbd1",
                  whiteSpace: "nowrap",
                  flexShrink: 0,
                }}
              >
                <div style={{ display: "flex", width: 9, height: 9, borderRadius: 5, backgroundColor: accent }} />
                {typeof c === "string" ? c : <TextImage image={c} />}
              </div>
            ))}
          </div>
        ) : null}
      </div>

      {/* Brand lockup — same corner, same colours on every card, whatever the kind's accent. */}
      <div style={{ position: "absolute", right: 76, bottom: 60, display: "flex", alignItems: "center", gap: 15 }}>
        <div style={{ display: "flex", width: 52, height: 52 }}>{brandIconElement(52)}</div>
        <div style={{ display: "flex", fontSize: 33, fontWeight: 600 }}>
          <span style={{ color: "#4cc9ff" }}>Weather</span>
          <span style={{ color: "#8b7bff" }}>vio</span>
        </div>
      </div>
    </div>
  );
}

export function renderWeatherOg(props: WeatherOgCardProps): Response {
  const arabic = /[\u0600-\u06ff\u0750-\u077f\u08a0-\u08ff]/u.test(
    [props.cityName, props.country, props.eyebrow, props.subtitle, ...(props.chips ?? [])].join(" "),
  );
  // Satori's OpenType engine cannot shape this font's contextual substitutions.
  // Pango/HarfBuzz (via sharp) shapes the native text first; Satori keeps drawing
  // the existing card layout, accents, pictogram and brand around those images.
  const res = arabic
    ? new Response(new ReadableStream<Uint8Array>({
        async start(controller) {
          try {
            const {nativeOgText} = await import("./og-native-text");
            const image = new ImageResponse(weatherOgCard(props, await nativeOgText(props)), OG_SIZE);
            controller.enqueue(new Uint8Array(await image.arrayBuffer()));
            controller.close();
          } catch (error) { controller.error(error); }
        },
      }), {headers: {"content-type": OG_CONTENT_TYPE}})
    : new ImageResponse(weatherOgCard(props), OG_SIZE);
  // City/country cards are effectively immutable — let the CDN + social scrapers
  // cache them hard so we never re-render the same card on repeated shares/crawls.
  res.headers.set("Cache-Control", "public, max-age=86400, s-maxage=604800, stale-while-revalidate=604800");
  return res;
}
