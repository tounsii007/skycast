import { ImageResponse } from "next/og";
import { LANGUAGE_CLAIM } from "@/lib/seo/i18n-seo";
import { ogIcon } from "@/lib/seo/og-icon";
import { brandIconElement } from "@/lib/seo/brand-icon";
import { OG_CARD, OG_CARD_SIZE } from "@/lib/seo/og-card-root";
export const dynamic = "force-dynamic"; // on-demand: satori-Bildgenerierung nicht beim Build prerendern

// Branded 1200×630 social card used for Open Graph + Twitter link previews.
// Generated at build time (static) and auto-wired into <head> by Next's
// file-convention metadata — absolute URLs are resolved by the framework, so no
// metadataBase guess is needed. Mirrors the app shell palette (--color-bg
// #060914, brand #4cc9ff, accent #8b7bff) so a shared link looks like the app.
//
// Shares the per-page card's furniture (accent rule, map graticule, emblem, product mark) so the
// homepage card reads as the same family — this is the one image most likely to appear NEXT TO a
// place card in a Discover feed or an image-search grid. The three feature pills replaced a
// centred "Radar · AI Copilot · Travel · Pro forecasts" line that fell apart below ~400 px wide.
// alt + size come from lib/seo/og-card-root so <head> and the renderer cannot disagree
// about the card's dimensions — a wrong width/height in the meta tag makes some scrapers skip
// the image entirely.
export const alt = OG_CARD.alt;
export const size = OG_CARD_SIZE;
export const contentType = "image/png";

const ACCENT = "#4cc9ff";
const ACCENT2 = "#8b7bff";
const PILLS: { icon: "radar" | "sun" | "pin" | "chart"; label: string }[] = [
  { icon: "radar", label: "Radar" },
  { icon: "sun", label: "AI Copilot" },
  { icon: "pin", label: "Travel" },
  { icon: "chart", label: "Pro forecasts" },
];

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          justifyContent: "center",
          padding: "72px 76px",
          position: "relative",
          backgroundColor: "#060914",
          backgroundImage:
            "radial-gradient(1000px 640px at 84% 4%, rgba(76,201,255,0.20), transparent 62%), radial-gradient(860px 560px at 2% 108%, rgba(139,123,255,0.18), transparent 60%)",
          fontFamily: "sans-serif",
        }}
      >
        {/* Same map graticule + accent rule as the per-place cards. */}
        {[1, 2, 3, 4, 5, 6, 7].map((i) => (
          <div key={`v${i}`} style={{ position: "absolute", left: i * 150, top: 0, width: 1, height: 630, display: "flex", backgroundColor: ACCENT, opacity: 0.05 }} />
        ))}
        {[1, 2, 3, 4].map((i) => (
          <div key={`h${i}`} style={{ position: "absolute", left: 0, top: i * 126, width: 1200, height: 1, display: "flex", backgroundColor: ACCENT, opacity: 0.05 }} />
        ))}
        <div style={{ position: "absolute", left: 0, top: 0, width: 1200, height: 10, display: "flex", backgroundImage: `linear-gradient(90deg, ${ACCENT}, ${ACCENT2})` }} />

        <div
          style={{
            position: "absolute",
            left: 800,
            top: 165,
            width: 300,
            height: 300,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: 150,
            border: `2px solid ${ACCENT}33`,
            backgroundImage: `radial-gradient(circle at 50% 45%, ${ACCENT}24 0%, ${ACCENT}0a 55%, rgba(0,0,0,0) 72%)`,
          }}
        >
          {ogIcon("radar", 170, ACCENT, ACCENT2)}
        </div>

        <div style={{ display: "flex", flexDirection: "column", width: 700 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              alignSelf: "flex-start",
              gap: 14,
              padding: "12px 26px",
              borderRadius: 999,
              backgroundColor: `${ACCENT}1f`,
              border: `1px solid ${ACCENT}59`,
              fontSize: 26,
              letterSpacing: "3px",
              textTransform: "uppercase",
              color: ACCENT,
            }}
          >
            Global Weather Intelligence
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 22, marginTop: 30 }}>
            <div style={{ display: "flex", width: 96, height: 96 }}>{brandIconElement(96)}</div>
            <div style={{ display: "flex", fontSize: 112, fontWeight: 700, letterSpacing: "-3px" }}>
              <span style={{ color: ACCENT }}>Weather</span>
              <span style={{ color: ACCENT2 }}>vio</span>
            </div>
          </div>

          <div style={{ display: "flex", marginTop: 30, gap: 12 }}>
            {PILLS.map((p) => (
              <div
                key={p.label}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  padding: "10px 20px",
                  borderRadius: 999,
                  backgroundColor: "rgba(255,255,255,0.055)",
                  border: "1px solid rgba(255,255,255,0.10)",
                  fontSize: 26,
                  color: "#c3d0e6",
                }}
              >
                {ogIcon(p.icon, 26, ACCENT, ACCENT2)}
                {p.label}
              </div>
            ))}
          </div>

          <div style={{ display: "flex", marginTop: 30, fontSize: 30, color: "#8b9ab5", maxWidth: 660, lineHeight: 1.35 }}>
            Live weather, global radar and professional-grade forecasts in {LANGUAGE_CLAIM}.
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      // force-dynamic keeps satori out of the BUILD; without a cache header it also kept the
      // result out of every cache. Next's default for a dynamic metadata image is
      // `max-age=0, must-revalidate`, so each of the crawlers that fetch a link preview —
      // Google, Bing, Slack, WhatsApp, X, Discord — re-rendered this card from scratch. The
      // per-page cards do not: /og/city ships `s-maxage=604800`. This is the card for the
      // HOMEPAGE, the most-shared URL on the site, so it was the worst one to leave uncached.
      // The image is a pure function of the build (brand furniture + a static claim), so a week
      // at the edge with a day in the client is safe; a deploy changes the URL's content only
      // when this file changes, and the edge cache is purged by deploy/post-deploy-cache.sh.
      headers: { "cache-control": "public, max-age=86400, s-maxage=604800, stale-while-revalidate=604800" },
    },
  );
}
