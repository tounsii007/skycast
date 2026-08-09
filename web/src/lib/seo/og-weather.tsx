import { ImageResponse } from "next/og";

// Shared renderer for the DYNAMIC per-city social cards used by the weather routes'
// opengraph-image / twitter-image files. Kept free of the ~50 MB WORLD_PLACES dataset
// (locations.ts) so it stays a light, pure view: the route files resolve the city and
// pass plain strings in. Palette mirrors the app shell + the static brand card
// (opengraph-image.tsx) so a shared /weather/<city> link looks native to the product.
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

// Long city names (e.g. "Nizhny Novgorod", CJK strings) must not overflow the card —
// step the headline size down as the name grows.
function headlineSize(name: string): number {
  const n = name.length;
  if (n <= 10) return 128;
  if (n <= 16) return 104;
  if (n <= 24) return 82;
  return 64;
}

export function renderWeatherOg({
  cityName,
  country,
  eyebrow,
  subtitle,
}: {
  cityName: string;
  country: string;
  /** Small uppercase kicker above the city, e.g. "Weather forecast". */
  eyebrow: string;
  /** Feature line under the country, e.g. "16-day · hourly · air quality · radar". */
  subtitle: string;
}): ImageResponse {
  // Sanitize every text field up front so an Arabic/Hebrew value can never reach Satori.
  const safeCity = ogSafe(cityName, "Weathervio");
  const safeCountry = ogSafe(country);
  const safeEyebrow = ogSafe(eyebrow, "Weathervio");
  const safeSubtitle = ogSafe(subtitle);
  const res = new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "96px",
          backgroundColor: "#060914",
          backgroundImage:
            "radial-gradient(1100px 700px at 82% -8%, rgba(76,201,255,0.22), transparent 60%), radial-gradient(900px 600px at 6% 118%, rgba(139,123,255,0.20), transparent 60%)",
          fontFamily: "sans-serif",
          color: "#e6edf7",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "18px",
            fontSize: 28,
            letterSpacing: "6px",
            textTransform: "uppercase",
            color: "#9fb2d0",
          }}
        >
          <div
            style={{
              width: 16,
              height: 16,
              borderRadius: 8,
              backgroundImage: "linear-gradient(135deg, #4cc9ff, #8b7bff)",
            }}
          />
          {safeEyebrow}
        </div>

        <div
          style={{
            display: "flex",
            marginTop: 26,
            fontSize: headlineSize(safeCity),
            fontWeight: 700,
            letterSpacing: "-2px",
            lineHeight: 1.02,
            color: "#ffffff",
          }}
        >
          {safeCity}
        </div>

        <div style={{ display: "flex", marginTop: 14, fontSize: 44, fontWeight: 500, color: "#4cc9ff" }}>
          {safeCountry}
        </div>

        <div style={{ display: "flex", marginTop: 42, fontSize: 28, color: "#7d8aa3" }}>{safeSubtitle}</div>

        <div
          style={{
            display: "flex",
            marginTop: "auto",
            alignItems: "center",
            gap: "14px",
            fontSize: 30,
            fontWeight: 600,
          }}
        >
          <span style={{ color: "#4cc9ff" }}>Weather</span>
          <span style={{ color: "#8b7bff", marginLeft: -12 }}>vio</span>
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
