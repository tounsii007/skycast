import type { ReactElement } from "react";
import type { OgIconName } from "./og-icon";

// ── Background motif per card type ───────────────────────────────────────────────────────────
// The emblem says WHAT the page is; the motif gives the card an atmosphere, so a fire-weather
// card feels hot and a rain-nowcast card feels wet before either word is read. Drawn on the full
// 1200×630 canvas at 4–14 % opacity, always BEHIND the text column and concentrated on the right
// half — at Discover thumbnail size the left third must stay clean enough for the place name.
//
// Motifs are keyed by the PICTOGRAM, not the kind: every kind that draws a droplet (flood, river)
// wants the same water atmosphere, and a new kind reusing an existing icon inherits its motif for
// free. Anything without a motif of its own gets the neutral concentric rings.
//
// PLACEMENT RULE (learned from the review sheet): every hard-edged element stays at x >= 616,
// i.e. right of the text column, and clear of the bottom-right brand lockup. The first attempt
// spanned the full width and its lines cut straight through the chip row and the wordmark. Only
// the soft full-canvas gradients (heat bloom, ray fan, rings) may cross the middle.
//
// Budget: <= 22 divs. Satori has no blur, so softness comes from stacking low-opacity gradients.

const A = (hex: string, alpha: string) => `${hex}${alpha}`;

function streaks(accent: string): ReactElement[] {
  // Rain: thin slanted lines drifting across the right two thirds.
  const out: ReactElement[] = [];
  const xs = [620, 680, 730, 790, 850, 900, 960, 1020, 1080, 1130, 1170];
  xs.forEach((x, i) => {
    const len = 120 + ((i * 37) % 140);
    out.push(
      <div
        key={`st${i}`}
        style={{
          position: "absolute",
          left: x,
          top: i % 2 ? 40 + ((i * 53) % 300) : 120 + ((i * 71) % 340),
          width: 4,
          height: len,
          borderRadius: 2,
          display: "flex",
          backgroundImage: `linear-gradient(180deg, ${A(accent, "00")}, ${A(accent, "9e")} 70%, ${A(accent, "1a")})`,
          transform: "rotate(16deg)",
        }}
      />,
    );
  });
  return out;
}

function embers(accent: string, accent2: string): ReactElement[] {
  // Fire: a heat bloom rising from the bottom right plus a few embers.
  const out: ReactElement[] = [
    <div key="heat" style={{ position: "absolute", left: 0, top: 0, width: 1200, height: 630, display: "flex", backgroundImage: `radial-gradient(620px 300px at 78% 112%, ${A(accent, "38")}, transparent 70%)` }} />,
    <div key="heat2" style={{ position: "absolute", left: 0, top: 0, width: 1200, height: 630, display: "flex", backgroundImage: `radial-gradient(360px 200px at 96% 96%, ${A(accent2, "2e")}, transparent 72%)` }} />,
  ];
  const pts: [number, number, number][] = [[648, 470, 9], [700, 372, 6], [764, 524, 11], [820, 296, 6], [896, 436, 9], [980, 250, 6], [1064, 476, 10], [1146, 338, 7]];
  pts.forEach(([x, y, d], i) => {
    out.push(<div key={`em${i}`} style={{ position: "absolute", left: x, top: y, width: d, height: d, borderRadius: d, display: "flex", backgroundColor: accent, opacity: 0.72 - (i % 3) * 0.16 }} />);
  });
  return out;
}

function rays(accent: string): ReactElement[] {
  // Sun / UV / solar: long rays fanning out of the emblem centre (930, 315).
  const out: ReactElement[] = [];
  for (let i = 0; i < 9; i++) {
    out.push(
      <div
        key={`ray${i}`}
        style={{
          position: "absolute",
          left: 926,
          top: 311,
          width: 8,
          height: 620,
          borderRadius: 4,
          display: "flex",
          backgroundImage: `linear-gradient(180deg, ${A(accent, "00")} 20%, ${A(accent, "6b")} 100%)`,
          transform: `rotate(${i * 40}deg)`,
          opacity: 0.5,
        }}
      />,
    );
  }
  return out;
}

function ridge(accent: string, accent2: string): ReactElement[] {
  // Mountain / summit: a ridge silhouette along the bottom right. Each peak is a PAIR of bars
  // meeting at its apex — the first attempt tilted single bars independently and read as a big X.
  const peaks: [number, number, number, number][] = [
    // [apex x, apex y, half-width, tilt]
    [700, 470, 96, 30],
    [860, 424, 118, 27],
    [1030, 452, 104, 29],
  ];
  const out: ReactElement[] = [];
  peaks.forEach(([x, y, halfW, tilt], i) => {
    const colour = i === 1 ? accent : accent2;
    const h = 300;
    out.push(
      <div key={`rgl${i}`} style={{ position: "absolute", left: x - halfW, top: y, width: 26, height: h, borderRadius: 13, display: "flex", backgroundColor: colour, opacity: 0.13, transform: `rotate(${tilt}deg)` }} />,
      <div key={`rgr${i}`} style={{ position: "absolute", left: x + halfW - 26, top: y, width: 26, height: h, borderRadius: 13, display: "flex", backgroundColor: colour, opacity: 0.13, transform: `rotate(${-tilt}deg)` }} />,
    );
  });
  return out;
}

function water(accent: string): ReactElement[] {
  // Flood / river: still-water bands with a couple of ripple rings.
  const out: ReactElement[] = [];
  [424, 462, 496, 526].forEach((y, i) => {
    out.push(
      <div
        key={`wl${i}`}
        style={{
          position: "absolute",
          left: 636 + i * 34,
          top: y,
          width: 400 - i * 70,
          height: 7,
          borderRadius: 4,
          display: "flex",
          backgroundImage: `linear-gradient(90deg, ${A(accent, "00")}, ${A(accent, "59")} 45%, ${A(accent, "00")})`,
        }}
      />,
    );
  });
  [[880, 430, 220], [720, 486, 150]].forEach(([x, y, d], i) => {
    out.push(<div key={`rp${i}`} style={{ position: "absolute", left: x, top: y, width: d, height: d / 3, borderRadius: "50%", display: "flex", border: `2px solid ${accent}`, opacity: 0.18 }} />);
  });
  return out;
}

function swell(accent: string, accent2: string): ReactElement[] {
  // Surf / beach: three broad swells stacked across the bottom.
  const out: ReactElement[] = [];
  [[410, 13], [462, 11], [516, 9]].forEach(([y, h], i) => {
    out.push(
      <div key={`swl${i}`} style={{ position: "absolute", left: 616, top: y, width: 300, height: h, borderRadius: h, display: "flex", backgroundImage: `linear-gradient(90deg, ${A(i % 2 ? accent2 : accent, "00")}, ${A(i % 2 ? accent2 : accent, "5c")})`, transform: "rotate(-5deg)" }} />,
      <div key={`swr${i}`} style={{ position: "absolute", left: 900, top: y + 14, width: 280, height: h, borderRadius: h, display: "flex", backgroundImage: `linear-gradient(90deg, ${A(i % 2 ? accent2 : accent, "5c")}, ${A(i % 2 ? accent2 : accent, "00")})`, transform: "rotate(5deg)" }} />,
    );
  });
  return out;
}

function gusts(accent: string): ReactElement[] {
  // Wind / soaring: long streamlines with rounded ends.
  const rowsY = [150, 220, 300, 380, 460];
  return rowsY.map((y, i) => (
    <div
      key={`gu${i}`}
      style={{
        position: "absolute",
        left: 620 + (i % 2 ? 60 : 0),
        top: y,
        width: 540 - (i % 3) * 110,
        height: 8,
        borderRadius: 4,
        display: "flex",
        backgroundImage: `linear-gradient(90deg, ${A(accent, "00")}, ${A(accent, "8a")}, ${A(accent, "00")})`,
      }}
    />
  ));
}

function bands(accent: string, accent2: string): ReactElement[] {
  // Air quality: haze layers thickening downwards.
  return [352, 398, 442, 484, 524].map((y, i) => (
    <div
      key={`bd${i}`}
      style={{
        position: "absolute",
        left: 640 - i * 10,
        top: y,
        // Lower bands stop short: the brand lockup owns the bottom-right corner.
        width: (i < 3 ? 440 : 300) - i * 8,
        height: 11 + i * 2,
        borderRadius: 8,
        display: "flex",
        backgroundImage: `linear-gradient(90deg, ${A(i % 2 ? accent : accent2, "00")}, ${A(i % 2 ? accent : accent2, "4d")} 40%, ${A(i % 2 ? accent : accent2, "00")})`,
        opacity: 0.85,
      }}
    />
  ));
}

function rings(accent: string): ReactElement[] {
  // Neutral fallback: concentric rings centred on the emblem — a radar sweep read.
  return [560, 700, 860, 1040].map((d, i) => (
    <div
      key={`rn${i}`}
      style={{ position: "absolute", left: 930 - d / 2, top: 315 - d / 2, width: d, height: d, borderRadius: d / 2, display: "flex", border: `1px solid ${accent}`, opacity: 0.16 - i * 0.03 }}
    />
  ));
}

function grain(accent: string): ReactElement[] {
  // Pollen / farming: a light scatter, denser to the right.
  const pts: [number, number, number][] = [
    [636, 178, 9], [676, 300, 7], [712, 118, 11], [742, 430, 8], [796, 228, 10], [828, 520, 7],
    [872, 138, 8], [912, 386, 11], [968, 522, 7], [1024, 198, 10], [1080, 402, 8], [1146, 278, 9],
  ];
  return pts.map(([x, y, d], i) => (
    <div key={`gr${i}`} style={{ position: "absolute", left: x, top: y, width: d, height: d, borderRadius: d, display: "flex", backgroundColor: accent, opacity: 0.46 - (i % 4) * 0.08 }} />
  ));
}

/** The motif layer for a card, chosen by its pictogram. Rendered behind the text column. */
export function ogMotif(icon: OgIconName, accent: string, accent2: string): ReactElement[] {
  switch (icon) {
    case "rain":
      return streaks(accent);
    case "flame":
      return embers(accent, accent2);
    case "sun":
      return rays(accent);
    case "mountain":
      return ridge(accent, accent2);
    case "droplet":
      return water(accent);
    case "wave":
      return swell(accent, accent2);
    case "wind":
      return gusts(accent);
    case "haze":
      return bands(accent, accent2);
    case "leaf":
      return grain(accent);
    case "snowflake":
      return grain(accent);
    case "thermometer":
      return embers(accent, accent2);
    default:
      return rings(accent);
  }
}
