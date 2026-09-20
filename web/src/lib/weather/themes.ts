/**
 * WETTER-THEMES — eine Farbwelt je Wetterlage, an EINER Stelle.
 *
 * Bis hierher lag die Wetterfarbe an drei Orten: `GRADIENTS` in WeatherBackground (der feste
 * Seitenhintergrund), `ACCENT_FOR_KIND` in AppShell (der `--accent-now`-Akzent) und eine Kette
 * von `kind === "rain" ? … : kind === "snow" ? …`-Ausdruecken in den Karten. Wer eine Lage
 * aendern wollte, musste alle drei finden.
 *
 * Diese Tabelle ist die vierte NICHT — sie ist die Quelle fuer den HERO, also fuer die Flaeche,
 * die das Wetter traegt. Der Seitenhintergrund bleibt, wo er ist: er liegt `fixed` hinter der
 * GANZEN Seite (samt Lese-Schleier, dessen Deckkraftwerte in contrast.test.ts festgenagelt sind),
 * waehrend ein Hero-Theme nur eine Karte einfaerbt. Zwei Flaechen mit zwei Aufgaben.
 *
 * WARUM `WeatherKind` NICHT erweitert wurde. Die Vorgabe nennt zwoelf Kategorien, darunter
 * HEAVY_RAIN, EXTREME_HEAT und COLD. Als neue `WeatherKind` haetten die drei je einen Eintrag in
 * GRADIENTS, DARK_VEIL, ACCENT_FOR_KIND, den 34 Sprachtabellen von CONDITIONS und in der
 * Flutter-App gebraucht — fuer eine Unterscheidung, die kein WMO-Code hergibt (es gibt keinen
 * Code "zu heiss"). Sie sind hier THEME-Varianten: `themeKeyFor` leitet sie aus Code + Temperatur
 * ab, `WeatherKind` bleibt bei acht.
 *
 * ZWEI OBERFLAECHEN je Theme, und das ist der Punkt, an dem die Vorgabe sich selbst widerspricht.
 * §5 sagt: Text auf einem Foto ist grundsaetzlich hell, geschuetzt von einem dunklen Verlauf.
 * §19 sagt: bei Schnee ist der Text dunkel (#10233E), weil die Flaeche hell ist. Beides stimmt —
 * aber nicht fuer dieselbe Flaeche. Ein Schneefoto ist ein unbekanntes Bild und braucht den
 * dunklen Schutz wie jedes andere; der Schnee-VERLAUF ist eine Flaeche, deren Helligkeit wir
 * selbst gewaehlt haben, und auf der dunkle Schrift richtig ist.
 *
 * Deshalb traegt jedes Theme `photo` und `fallback` getrennt. Der zweite Grund ist rechnerisch:
 * ohne eigenen Schutzverlauf saesse die Glasleiste des foto-losen Hero direkt auf dem HELLEN Ende
 * des Verlaufs — weisse Schrift auf #71D2FF sind 1,54 : 1. Gehalten von themes.contrast.test.ts.
 */
import type { WeatherKind } from "@/lib/types";

/** Welche Deko-Ebene `WeatherHeroBackground` ueber den Verlauf legt. */
export type HeroAsset = "sun" | "moon" | "clouds" | "rain" | "heavyRain" | "storm" | "snow" | "mist" | "haze";

/**
 * Eine Hero-Oberflaeche: was ueber der Grundflaeche liegt und welche Farben darauf lesbar sind.
 * Zweimal je Theme — einmal mit Foto als Grundflaeche, einmal mit dem Themenverlauf.
 */
export interface HeroSurface {
  /**
   * Die Akzentfarbe AUF dieser Oberflaeche. Sie steht nicht im Theme, sondern hier, aus genau
   * dem Grund, aus dem auch die Schriftfarbe hier steht: Schnee und Nebel tragen tags einen
   * DUNKLEN Akzent, weil ihr Verlauf hell ist — auf der dunklen Foto-Oberflaeche derselben Lage
   * waren das gemessene 2,14 : 1 (fogDay) und 2,33 : 1 (snowDay). Gehalten von
   * themes.contrast.test.ts.
   */
  accent: string;
  /**
   * Schutzverlauf ueber der Grundflaeche. IMMER von oben durchsichtig nach unten deckend: der
   * Text steht unten, und dort muss die Grundflaeche weg. Der Waechter liest die Deckkraft der
   * letzten Stufe — die Zeichenkette muss also auf `rgba(r,g,b,a) 100%)` enden.
   */
  overlay: string;
  primaryText: string;
  secondaryText: string;
  glassBackground: string;
  glassBorder: string;
  /**
   * Die Grundhelligkeit dieser Oberflaeche. `dark` = helle Schrift (der Normalfall),
   * `light` = dunkle Schrift. Nur der Schnee- und der Nebel-VERLAUF sind hell.
   */
  ink: "light" | "dark";
}

export interface WeatherTheme {
  key: WeatherThemeKey;
  /** Vollflaechiger Verlauf fuer den Hero OHNE Foto (§12/§13). */
  background: string;
  /**
   * Was mit dem FOTO selbst passiert (§21). Bewusst zurueckhaltend: ein Tagesfoto, das nachts
   * auf 30 % Helligkeit gezogen wird, sieht nicht wie Nacht aus, sondern wie ein Fehler.
   */
  photoFilter: string;
  asset: HeroAsset;
  photo: HeroSurface;
  fallback: HeroSurface;
}

export type WeatherThemeKey =
  | "clearDay"
  | "clearNight"
  | "partlyDay"
  | "partlyNight"
  | "cloudyDay"
  | "cloudyNight"
  | "fogDay"
  | "fogNight"
  | "rainDay"
  | "rainNight"
  | "heavyRainDay"
  | "heavyRainNight"
  | "thunderDay"
  | "thunderNight"
  | "snowDay"
  | "snowNight"
  | "extremeHeat"
  | "cold";

// ── Schutzverlaeufe ───────────────────────────────────────────────────────────
/** Der Verlauf der Vorgabe (§5) — dunkel, drei Stufen, unten fast deckend. */
const OVERLAY_DEEP =
  "linear-gradient(to bottom, rgba(5,15,35,0.18) 0%, rgba(5,15,35,0.42) 45%, rgba(5,15,35,0.86) 100%)";
/** Gewitter/Starkregen (§18) — Navy, deutlich dunkler. Ohne Rot: das gehoert der Warnung. */
const OVERLAY_STORM =
  "linear-gradient(to bottom, rgba(3,11,24,0.42) 0%, rgba(3,11,24,0.66) 45%, rgba(3,11,24,0.93) 100%)";
/** Hitze (§14-Familie) — warmes Dunkelbraun statt Navy, sonst kippt der Hero ins Kalte. */
const OVERLAY_HEAT =
  "linear-gradient(to bottom, rgba(40,12,2,0.20) 0%, rgba(40,12,2,0.46) 45%, rgba(30,9,2,0.88) 100%)";
/**
 * Der HELLE Schutzverlauf — nur fuer die beiden hellen Themenverlaeufe (Schnee, Nebel bei Tag).
 * Er dunkelt nicht ab, er hellt AUF, damit die dunkle Schrift aus §19 eine Flaeche hat.
 */
const OVERLAY_LIFT =
  "linear-gradient(to bottom, rgba(255,255,255,0.10) 0%, rgba(250,253,255,0.46) 45%, rgba(248,252,255,0.88) 100%)";

// ── Standard-Oberflaechen ─────────────────────────────────────────────────────
/**
 * Die Foto-Oberflaeche ist fuer fast jedes Theme dieselbe, und das ist Absicht: ueber einem
 * unbekannten Bild darf die Lesbarkeit nicht von der Wetterlage abhaengen. Nur die Lagen mit
 * eigenem Verlauf (Gewitter, Starkregen, Hitze) weichen ab — dort traegt schon der Schutz die
 * Atmosphaere.
 */
const PHOTO_STD: HeroSurface = {
  // Platzhalter: jede Lage ueberschreibt ihn beim Spread (siehe WEATHER_THEMES).
  accent: "#FFFFFF",
  overlay: OVERLAY_DEEP,
  primaryText: "#FFFFFF",
  secondaryText: "rgba(255,255,255,0.78)",
  glassBackground: "rgba(10,24,44,0.46)",
  glassBorder: "rgba(255,255,255,0.20)",
  ink: "dark",
};
const PHOTO_STORM: HeroSurface = {
  ...PHOTO_STD,
  overlay: OVERLAY_STORM,
  glassBackground: "rgba(3,12,26,0.56)",
  glassBorder: "rgba(157,175,255,0.22)",
};
const PHOTO_HEAT: HeroSurface = {
  ...PHOTO_STD,
  overlay: OVERLAY_HEAT,
  glassBackground: "rgba(48,16,3,0.48)",
  glassBorder: "rgba(255,225,180,0.24)",
};

export const WEATHER_THEMES: Record<WeatherThemeKey, WeatherTheme> = {
  // ── Klar (§14) ──────────────────────────────────────────────────────────────
  clearDay: {
    key: "clearDay",
    background: "linear-gradient(165deg, #0878D8 0%, #18A8F2 46%, #71D2FF 100%)",
    // Etwas heller, waermer, gesaettigter — §21, in Zahlen, die ein Foto noch Foto lassen.
    photoFilter: "brightness(1.06) saturate(1.12) contrast(1.02)",
    asset: "sun",
    photo: { ...PHOTO_STD, accent: "#FFC928" },
    fallback: {
      accent: "#FFC928",
      overlay: OVERLAY_DEEP,
      primaryText: "#FFFFFF",
      secondaryText: "rgba(255,255,255,0.80)",
      glassBackground: "rgba(255,255,255,0.16)",
      glassBorder: "rgba(255,255,255,0.28)",
      ink: "dark",
    },
  },
  clearNight: {
    key: "clearNight",
    background: "linear-gradient(170deg, #06152E 0%, #0A2448 52%, #123B68 100%)",
    photoFilter: "brightness(0.62) saturate(0.78) contrast(1.04)",
    asset: "moon",
    photo: { ...PHOTO_STD, accent: "#4AA8FF" },
    fallback: {
      accent: "#4AA8FF",
      overlay: OVERLAY_DEEP,
      primaryText: "#F7FAFF",
      secondaryText: "rgba(247,250,255,0.76)",
      glassBackground: "rgba(8,25,50,0.58)",
      glassBorder: "rgba(120,175,255,0.20)",
      ink: "dark",
    },
  },

  // ── Teils bewoelkt (§15 — "keine graue langweilige Oberflaeche") ────────────
  partlyDay: {
    key: "partlyDay",
    background: "linear-gradient(165deg, #3979B8 0%, #6EA4D3 48%, #B7D5EB 100%)",
    photoFilter: "brightness(1.02) saturate(1.04)",
    asset: "clouds",
    photo: { ...PHOTO_STD, accent: "#4BB8FF" },
    fallback: {
      accent: "#4BB8FF",
      overlay: OVERLAY_DEEP,
      primaryText: "#FFFFFF",
      secondaryText: "rgba(255,255,255,0.80)",
      glassBackground: "rgba(15,45,75,0.30)",
      glassBorder: "rgba(255,255,255,0.24)",
      ink: "dark",
    },
  },
  partlyNight: {
    key: "partlyNight",
    background: "linear-gradient(170deg, #071A32 0%, #0E2A4C 52%, #17416B 100%)",
    photoFilter: "brightness(0.60) saturate(0.76)",
    asset: "moon",
    photo: { ...PHOTO_STD, accent: "#779CFF" },
    fallback: {
      accent: "#779CFF",
      overlay: OVERLAY_DEEP,
      primaryText: "#F7FAFF",
      secondaryText: "rgba(247,250,255,0.76)",
      glassBackground: "rgba(8,25,50,0.56)",
      glassBorder: "rgba(120,175,255,0.18)",
      ink: "dark",
    },
  },

  // ── Bedeckt ─────────────────────────────────────────────────────────────────
  cloudyDay: {
    key: "cloudyDay",
    background: "linear-gradient(165deg, #2F4666 0%, #52708F 50%, #8AA6C0 100%)",
    photoFilter: "brightness(0.96) saturate(0.88)",
    asset: "clouds",
    photo: { ...PHOTO_STD, accent: "#7FB6E6" },
    fallback: {
      accent: "#7FB6E6",
      overlay: OVERLAY_DEEP,
      primaryText: "#FFFFFF",
      secondaryText: "rgba(255,255,255,0.78)",
      glassBackground: "rgba(15,35,60,0.38)",
      glassBorder: "rgba(255,255,255,0.22)",
      ink: "dark",
    },
  },
  cloudyNight: {
    key: "cloudyNight",
    background: "linear-gradient(170deg, #060F1F 0%, #0C1B30 52%, #152841 100%)",
    photoFilter: "brightness(0.56) saturate(0.70)",
    asset: "clouds",
    photo: { ...PHOTO_STD, accent: "#6E93C4" },
    fallback: {
      accent: "#6E93C4",
      overlay: OVERLAY_DEEP,
      primaryText: "#F2F6FD",
      secondaryText: "rgba(242,246,253,0.74)",
      glassBackground: "rgba(8,20,38,0.60)",
      glassBorder: "rgba(120,160,210,0.18)",
      ink: "dark",
    },
  },

  // ── Nebel (§20 — "Kontrast besonders sorgfaeltig behandeln") ────────────────
  fogDay: {
    key: "fogDay",
    background: "linear-gradient(165deg, #71808D 0%, #A8B2BA 50%, #D8DEE2 100%)",
    photoFilter: "brightness(1.02) saturate(0.62) contrast(0.92)",
    asset: "mist",
    photo: { ...PHOTO_STD, accent: "#8FA6B8" },
    fallback: {
      accent: "#2C5C80",
      overlay: OVERLAY_LIFT,
      primaryText: "#10233E",
      secondaryText: "rgba(16,35,62,0.76)",
      glassBackground: "rgba(255,255,255,0.34)",
      glassBorder: "rgba(16,35,62,0.16)",
      ink: "light",
    },
  },
  fogNight: {
    key: "fogNight",
    background: "linear-gradient(170deg, #12171F 0%, #1D242F 52%, #2C3542 100%)",
    photoFilter: "brightness(0.58) saturate(0.50) contrast(0.94)",
    asset: "mist",
    photo: { ...PHOTO_STD, accent: "#8FA6B8" },
    fallback: {
      accent: "#8FA6B8",
      overlay: OVERLAY_DEEP,
      primaryText: "#F2F5F9",
      secondaryText: "rgba(242,245,249,0.74)",
      glassBackground: "rgba(14,20,30,0.60)",
      glassBorder: "rgba(160,180,200,0.16)",
      ink: "dark",
    },
  },

  // ── Regen (§17) ─────────────────────────────────────────────────────────────
  rainDay: {
    key: "rainDay",
    background: "linear-gradient(165deg, #071A2E 0%, #123753 50%, #27556D 100%)",
    photoFilter: "brightness(0.82) saturate(0.86) contrast(1.02)",
    asset: "rain",
    photo: { ...PHOTO_STD, accent: "#35A9FF" },
    fallback: {
      accent: "#35A9FF",
      overlay: OVERLAY_DEEP,
      primaryText: "#F4F9FF",
      secondaryText: "rgba(244,249,255,0.78)",
      glassBackground: "rgba(5,25,45,0.55)",
      glassBorder: "rgba(120,180,230,0.20)",
      ink: "dark",
    },
  },
  rainNight: {
    key: "rainNight",
    background: "linear-gradient(170deg, #04101F 0%, #0A2338 52%, #14384C 100%)",
    photoFilter: "brightness(0.54) saturate(0.72)",
    asset: "rain",
    photo: { ...PHOTO_STD, accent: "#4CC9F0" },
    fallback: {
      accent: "#4CC9F0",
      overlay: OVERLAY_DEEP,
      primaryText: "#F4F9FF",
      secondaryText: "rgba(244,249,255,0.76)",
      glassBackground: "rgba(4,18,34,0.62)",
      glassBorder: "rgba(110,165,215,0.18)",
      ink: "dark",
    },
  },
  heavyRainDay: {
    key: "heavyRainDay",
    background: "linear-gradient(165deg, #05121F 0%, #0C2A40 50%, #1A4257 100%)",
    photoFilter: "brightness(0.72) saturate(0.80) contrast(1.04)",
    asset: "heavyRain",
    photo: { ...PHOTO_STORM, accent: "#28A8FF" },
    fallback: {
      accent: "#28A8FF",
      overlay: OVERLAY_STORM,
      primaryText: "#F4F9FF",
      secondaryText: "rgba(244,249,255,0.78)",
      glassBackground: "rgba(4,20,36,0.60)",
      glassBorder: "rgba(110,170,220,0.20)",
      ink: "dark",
    },
  },
  heavyRainNight: {
    key: "heavyRainNight",
    background: "linear-gradient(170deg, #030C16 0%, #071C2C 52%, #0F2E3F 100%)",
    photoFilter: "brightness(0.50) saturate(0.68)",
    asset: "heavyRain",
    photo: { ...PHOTO_STORM, accent: "#28A8FF" },
    fallback: {
      accent: "#28A8FF",
      overlay: OVERLAY_STORM,
      primaryText: "#F4F9FF",
      secondaryText: "rgba(244,249,255,0.76)",
      glassBackground: "rgba(3,14,26,0.66)",
      glassBorder: "rgba(100,155,205,0.18)",
      ink: "dark",
    },
  },

  // ── Gewitter (§18) ──────────────────────────────────────────────────────────
  // Die Blitzfarbe ist ein AKZENT, keine Warnfarbe. Rot (#FF4D55) faellt bewusst NICHT in
  // dieses Theme: es gehoert der amtlichen Warnung, und ein Gewitter im Wettercode ist keine.
  thunderDay: {
    key: "thunderDay",
    background: "linear-gradient(165deg, #030B18 0%, #07182C 50%, #0B2744 100%)",
    photoFilter: "brightness(0.62) saturate(0.74) contrast(1.08)",
    asset: "storm",
    photo: { ...PHOTO_STORM, accent: "#9DAFFF" },
    fallback: {
      accent: "#9DAFFF",
      overlay: OVERLAY_STORM,
      primaryText: "#F5F7FF",
      secondaryText: "rgba(245,247,255,0.78)",
      glassBackground: "rgba(3,12,26,0.62)",
      glassBorder: "rgba(157,175,255,0.22)",
      ink: "dark",
    },
  },
  thunderNight: {
    key: "thunderNight",
    background: "linear-gradient(170deg, #02070F 0%, #05121F 52%, #081D33 100%)",
    photoFilter: "brightness(0.46) saturate(0.66) contrast(1.06)",
    asset: "storm",
    photo: { ...PHOTO_STORM, accent: "#C3C9FF" },
    fallback: {
      accent: "#C3C9FF",
      overlay: OVERLAY_STORM,
      primaryText: "#F5F7FF",
      secondaryText: "rgba(245,247,255,0.76)",
      glassBackground: "rgba(2,9,18,0.68)",
      glassBorder: "rgba(157,175,255,0.20)",
      ink: "dark",
    },
  },

  // ── Schnee (§19) ────────────────────────────────────────────────────────────
  snowDay: {
    key: "snowDay",
    background: "linear-gradient(165deg, #BFD9EE 0%, #DCEAF5 50%, #F6FBFF 100%)",
    photoFilter: "brightness(1.04) saturate(0.80) contrast(0.98)",
    asset: "snow",
    photo: { ...PHOTO_STD, accent: "#62A9E8" },
    fallback: {
      accent: "#2A6096",
      overlay: OVERLAY_LIFT,
      primaryText: "#10233E",
      secondaryText: "rgba(16,35,62,0.76)",
      glassBackground: "rgba(255,255,255,0.35)",
      glassBorder: "rgba(16,35,62,0.14)",
      ink: "light",
    },
  },
  snowNight: {
    key: "snowNight",
    background: "linear-gradient(170deg, #0A1526 0%, #14243D 52%, #223755 100%)",
    photoFilter: "brightness(0.60) saturate(0.70)",
    asset: "snow",
    photo: { ...PHOTO_STD, accent: "#62A9E8" },
    fallback: {
      accent: "#62A9E8",
      overlay: OVERLAY_DEEP,
      primaryText: "#F4F9FF",
      secondaryText: "rgba(244,249,255,0.76)",
      glassBackground: "rgba(10,22,40,0.58)",
      glassBorder: "rgba(150,190,235,0.20)",
      ink: "dark",
    },
  },

  // ── Abgeleitete Lagen ───────────────────────────────────────────────────────
  // Kein WMO-Code sagt "zu heiss" oder "zu kalt"; beide kommen aus der Temperatur und stehen
  // nur bei KLAREM oder teils bewoelktem Himmel, wo sonst clearDay/partlyDay staende. Bei Regen
  // oder Gewitter behaelt die Lage ihre eigene Farbwelt — eine Hitzewelle mit Gewitter ist ein
  // Gewitter.
  extremeHeat: {
    key: "extremeHeat",
    background: "linear-gradient(165deg, #B4480E 0%, #E3762A 44%, #FFB55C 100%)",
    photoFilter: "brightness(1.05) saturate(1.16) sepia(0.08)",
    asset: "haze",
    photo: { ...PHOTO_HEAT, accent: "#FFD95A" },
    fallback: {
      accent: "#FFD95A",
      overlay: OVERLAY_HEAT,
      primaryText: "#FFFFFF",
      secondaryText: "rgba(255,255,255,0.82)",
      glassBackground: "rgba(60,20,4,0.42)",
      glassBorder: "rgba(255,225,180,0.26)",
      ink: "dark",
    },
  },
  cold: {
    key: "cold",
    background: "linear-gradient(165deg, #123A63 0%, #2D6E9E 48%, #8FC4E4 100%)",
    photoFilter: "brightness(0.98) saturate(0.84) contrast(1.02)",
    asset: "haze",
    photo: { ...PHOTO_STD, accent: "#6FD6FF" },
    fallback: {
      accent: "#6FD6FF",
      overlay: OVERLAY_DEEP,
      primaryText: "#F4FAFF",
      secondaryText: "rgba(244,250,255,0.80)",
      glassBackground: "rgba(10,30,55,0.46)",
      glassBorder: "rgba(160,205,235,0.22)",
      ink: "dark",
    },
  },
};

/** Ab hier gilt der Himmel als "extrem heiss" (§13 EXTREME_HEAT). */
export const EXTREME_HEAT_C = 35;
/** Ab hier gilt er als "kalt" (§13 COLD). */
export const COLD_C = -5;
/** WMO-Codes, die STARKEN Regen meinen (65/67 heftig, 82 "violent showers"). */
const HEAVY_RAIN_CODES = new Set([65, 67, 82]);

export interface ThemeInput {
  /** WMO-Wettercode (Open-Meteo). */
  code: number;
  /** Die daraus abgeleitete Lage — durchgereicht, damit der Aufrufer nicht zweimal mappt. */
  kind: WeatherKind;
  isDay: boolean;
  /** Lufttemperatur in °C. Fehlt sie, entfallen die abgeleiteten Lagen. */
  temperature?: number;
}

/**
 * Die Theme-Kennung fuer eine Lage.
 *
 * Reihenfolge ist Absicht: erst die Lagen mit EIGENER Atmosphaere (Gewitter, Schnee, Regen,
 * Nebel), dann die temperaturabgeleiteten. Sonst bekaeme ein Gewitter bei 36 °C die Hitzefarben
 * und saehe aus wie ein Sonnentag.
 */
export function themeKeyFor({ code, kind, isDay, temperature }: ThemeInput): WeatherThemeKey {
  switch (kind) {
    case "thunder":
      return isDay ? "thunderDay" : "thunderNight";
    case "snow":
      return isDay ? "snowDay" : "snowNight";
    case "rain":
    case "drizzle":
      if (HEAVY_RAIN_CODES.has(code)) return isDay ? "heavyRainDay" : "heavyRainNight";
      return isDay ? "rainDay" : "rainNight";
    case "fog":
      return isDay ? "fogDay" : "fogNight";
    case "cloudy":
      return isDay ? "cloudyDay" : "cloudyNight";
    case "clear":
    case "partly": {
      // Nur bei Tag: eine Hitzewelle um Mitternacht ist ein Gefuehl, keine Farbwelt — und die
      // Nachtpalette traegt die Uhrzeit besser als ein oranger Verlauf im Dunkeln.
      if (isDay && typeof temperature === "number" && Number.isFinite(temperature)) {
        if (temperature >= EXTREME_HEAT_C) return "extremeHeat";
        if (temperature <= COLD_C) return "cold";
      }
      if (kind === "clear") return isDay ? "clearDay" : "clearNight";
      return isDay ? "partlyDay" : "partlyNight";
    }
  }
}

/** Das Theme selbst. */
export function weatherTheme(input: ThemeInput): WeatherTheme {
  return WEATHER_THEMES[themeKeyFor(input)];
}

/** Die Oberflaeche, die fuer diese Grundflaeche gilt. */
export function heroSurface(theme: WeatherTheme, hasPhoto: boolean): HeroSurface {
  return hasPhoto ? theme.photo : theme.fallback;
}
