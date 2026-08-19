import { ImageResponse } from "next/og";
import { weatherOgCard } from "@/lib/seo/og-weather";
import { ogKindLabel, ogKindChips, isOgKind, type OgKind } from "@/lib/seo/og-kind";

// DESIGN-REVIEW sheet — six real cards, rendered through the SAME view the /og/city route uses and
// scaled to the size Discover actually shows them at. This is the instrument the card layout was
// judged with: motif placement, chip wrapping and thumbnail legibility are all invisible in a
// single full-size render and obvious here.
//
// DEV-ONLY: it 404s in production. A public route that renders six cards per request is a free
// CPU sink for a crawler, and it is a tool, not a product surface.
//   /og/sheet?scale=3   → 3 cols × 2 rows of 400×210 (thumbnail legibility test)
//   /og/sheet?scale=2   → 2 cols × 2 rows of 600×315 (detail check)
const SAMPLES: { kind: OgKind; city: string; country: string; cc: string }[] = [
  { kind: "nowcast", city: "Nampula", country: "Mozambique", cc: "mz" },
  { kind: "fire", city: "Tolmezzo", country: "Italy", cc: "it" },
  { kind: "uv", city: "Sydney", country: "Australia", cc: "au" },
  { kind: "summit", city: "Zugspitze", country: "Germany", cc: "de" },
  { kind: "aqi", city: "Delhi", country: "India", cc: "in" },
  { kind: "flood", city: "Nizhny Novgorod", country: "Russia", cc: "ru" },
];

export function GET(req: Request): Response {
  if (process.env.NODE_ENV === "production") return new Response("Not found", { status: 404 });
  const { searchParams } = new URL(req.url);
  const div = Math.max(2, Math.min(4, Number(searchParams.get("scale") || 3)));
  const cols = div === 2 ? 2 : 3;
  const w = 1200 / div;
  const h = 630 / div;
  const only = searchParams.get("k");
  const samples = only && isOgKind(only) ? SAMPLES.map((s) => ({ ...s, kind: only as OgKind })) : SAMPLES;
  const rows = Math.ceil(samples.length / cols);
  const lang = "en";

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexWrap: "wrap", backgroundColor: "#000", gap: 8, padding: 8 }}>
        {samples.map((s) => (
          <div key={s.kind + s.city} style={{ width: w, height: h, display: "flex", overflow: "hidden", position: "relative" }}>
            <div style={{ width: 1200, height: 630, display: "flex", transform: `scale(${1 / div})`, transformOrigin: "top left" }}>
              {weatherOgCard({
                cityName: s.city,
                country: s.country,
                countryCode: s.cc,
                kind: s.kind,
                eyebrow: ogKindLabel(s.kind, lang),
                chips: ogKindChips(s.kind, lang),
              })}
            </div>
          </div>
        ))}
      </div>
    ),
    { width: cols * w + (cols + 1) * 8, height: rows * h + (rows + 1) * 8 },
  );
}
