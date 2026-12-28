// JMA (Japan Meteorological Agency) — official Japanese warnings. The bosai warning
// feed is keyless JSON but Japanese-only, so we classify off the numeric warning CODE
// (not text) and route by prefecture: the place's admin1 → JMA office code. Hokkaidō
// and Okinawa are split across several forecast offices, picked by nearest centroid to
// the user's lat/lon. Granularity is prefecture/office level (the feed's areas carry no
// geometry, so finer point-matching isn't possible keylessly).
// Attribution: "Source: Japan Meteorological Agency".
import { distanceKm } from "../../travel";
import { cachedText } from "../http";
import { WarningSourceError } from "../source-error";
import { finalize, type Severity, type Warn, type WarnCtx, type WarnKind } from "../types";

const FEED = (office: string) => `https://www.jma.go.jp/bosai/warning/data/warning/${office}.json`;

/** Normalize an admin1 / prefecture name: strip diacritics, lower-case, keep letters. */
const norm = (s: string): string =>
  (s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z]/g, "");

// Normalized prefecture name → JMA office code (most are <pref>0000). Hokkaido and
// Okinawa are handled separately below (one admin1, several offices).
const PREF_OFFICE: Record<string, string> = {
  aomori: "020000", iwate: "030000", miyagi: "040000", akita: "050000", yamagata: "060000",
  fukushima: "070000", ibaraki: "080000", tochigi: "090000", gunma: "100000", gumma: "100000",
  saitama: "110000", chiba: "120000", tokyo: "130000", kanagawa: "140000", niigata: "150000",
  toyama: "160000", ishikawa: "170000", fukui: "180000", yamanashi: "190000", nagano: "200000",
  gifu: "210000", shizuoka: "220000", aichi: "230000", mie: "240000", shiga: "250000",
  kyoto: "260000", osaka: "270000", hyogo: "280000", nara: "290000", wakayama: "300000",
  tottori: "310000", shimane: "320000", okayama: "330000", hiroshima: "340000", yamaguchi: "350000",
  tokushima: "360000", kagawa: "370000", ehime: "380000", kochi: "390000", fukuoka: "400000",
  saga: "410000", nagasaki: "420000", kumamoto: "430000", oita: "440000", miyazaki: "450000",
  kagoshima: "460100",
};

// Hokkaido (7 offices) and Okinawa (4 offices): nearest centroid to the user wins.
const SUB_OFFICES: Record<string, Array<{ office: string; lat: number; lon: number }>> = {
  hokkaido: [
    { office: "011000", lat: 45.4, lon: 141.7 }, // Sōya / Wakkanai
    { office: "012000", lat: 43.77, lon: 142.36 }, // Kamikawa·Rumoi / Asahikawa
    { office: "013000", lat: 43.83, lon: 144.0 }, // Okhotsk / Abashiri
    { office: "014100", lat: 42.98, lon: 144.38 }, // Kushiro·Nemuro·Tokachi
    { office: "015000", lat: 42.32, lon: 140.97 }, // Iburi·Hidaka / Muroran
    { office: "016000", lat: 43.06, lon: 141.35 }, // Ishikari·Sorachi·Shiribeshi / Sapporo
    { office: "017000", lat: 41.77, lon: 140.73 }, // Oshima·Hiyama / Hakodate
  ],
  okinawa: [
    { office: "471000", lat: 26.2, lon: 127.7 }, // Okinawa main island
    { office: "472000", lat: 25.83, lon: 131.23 }, // Daitō
    { office: "473000", lat: 24.8, lon: 125.3 }, // Miyako
    { office: "474000", lat: 24.34, lon: 124.16 }, // Yaeyama / Ishigaki
  ],
};

function officeFor(ctx: WarnCtx): string | null {
  const key = norm(ctx.admin1);
  if (key in PREF_OFFICE) return PREF_OFFICE[key];
  for (const [pref, offices] of Object.entries(SUB_OFFICES)) {
    if (key.includes(pref)) {
      let best = offices[0];
      let bestKm = Infinity;
      for (const o of offices) {
        const km = distanceKm(ctx.lat, ctx.lon, o.lat, o.lon);
        if (km < bestKm) [best, bestKm] = [o, km];
      }
      return best.office;
    }
  }
  return null;
}

interface CodeInfo {
  en: string;
  kind: WarnKind;
  tier: Severity;
  emergency?: boolean;
}

// JMA numeric warning code → English label, localizable kind, and tier.
// 注意報 Advisory (10–30) · 警報 Warning (02–09) · 特別警報 Emergency Warning (32–39).
const CODES: Record<string, CodeInfo> = {
  "02": { en: "Blizzard Warning", kind: "snowice", tier: "warning" },
  "03": { en: "Heavy Rain Warning", kind: "rain", tier: "warning" },
  "04": { en: "Flood Warning", kind: "flood", tier: "warning" },
  "05": { en: "Storm Warning", kind: "wind", tier: "warning" },
  "06": { en: "Heavy Snow Warning", kind: "snowice", tier: "warning" },
  "07": { en: "High Waves Warning", kind: "coast", tier: "warning" },
  "08": { en: "Storm Surge Warning", kind: "coast", tier: "warning" },
  "09": { en: "Landslide Warning", kind: "other", tier: "warning" },
  "10": { en: "Heavy Rain Advisory", kind: "rain", tier: "advisory" },
  "12": { en: "Heavy Snow Advisory", kind: "snowice", tier: "advisory" },
  "13": { en: "Snowstorm Advisory", kind: "snowice", tier: "advisory" },
  "14": { en: "Lightning Advisory", kind: "thunderstorm", tier: "advisory" },
  "15": { en: "Strong Wind Advisory", kind: "wind", tier: "advisory" },
  "16": { en: "High Waves Advisory", kind: "coast", tier: "advisory" },
  "17": { en: "Snowmelt Advisory", kind: "snowice", tier: "advisory" },
  "18": { en: "Flood Advisory", kind: "flood", tier: "advisory" },
  "19": { en: "Storm Surge Advisory", kind: "coast", tier: "advisory" },
  "20": { en: "Dense Fog Advisory", kind: "fog", tier: "advisory" },
  "21": { en: "Dry Air Advisory", kind: "other", tier: "advisory" },
  "22": { en: "Avalanche Advisory", kind: "avalanche", tier: "advisory" },
  "23": { en: "Low Temperature Advisory", kind: "cold", tier: "advisory" },
  "24": { en: "Frost Advisory", kind: "cold", tier: "advisory" },
  "25": { en: "Icing Advisory", kind: "snowice", tier: "advisory" },
  "26": { en: "Snow Accretion Advisory", kind: "snowice", tier: "advisory" },
  "29": { en: "Landslide Advisory", kind: "other", tier: "advisory" },
  "32": { en: "Blizzard Emergency Warning", kind: "snowice", tier: "warning", emergency: true },
  "33": { en: "Heavy Rain Emergency Warning", kind: "rain", tier: "warning", emergency: true },
  "35": { en: "Storm Emergency Warning", kind: "wind", tier: "warning", emergency: true },
  "36": { en: "Heavy Snow Emergency Warning", kind: "snowice", tier: "warning", emergency: true },
  "37": { en: "High Waves Emergency Warning", kind: "coast", tier: "warning", emergency: true },
  "38": { en: "Storm Surge Emergency Warning", kind: "coast", tier: "warning", emergency: true },
  "39": { en: "Landslide Emergency Warning", kind: "other", tier: "warning", emergency: true },
};

/** Future-proof fallback for an unmapped code (JMA may add codes without notice). */
function infoForCode(code: string): CodeInfo {
  if (CODES[code]) return CODES[code];
  const n = Number(code);
  if (Number.isFinite(n)) {
    if (n >= 32) return { en: "Emergency Warning", kind: "other", tier: "warning", emergency: true };
    if (n <= 9) return { en: "Weather Warning", kind: "other", tier: "warning" };
    return { en: "Weather Advisory", kind: "other", tier: "advisory" };
  }
  return { en: "Weather Advisory", kind: "other", tier: "advisory" };
}

const iconForKind: Record<WarnKind, string> = {
  thunderstorm: "⛈️", wind: "🌬️", snowice: "❄️", fog: "🌫️", heat: "🥵", cold: "🥶",
  flood: "🌊", coast: "🌊", fire: "🔥", avalanche: "🏔️", rain: "🌧️", other: "⚠️",
};

interface JmaArea {
  warnings?: { code?: string; status?: string }[];
}
interface JmaFeed {
  areaTypes?: { areas?: JmaArea[] }[];
}

export async function jma(ctx: WarnCtx): Promise<Warn[]> {
  const office = officeFor(ctx);
  if (!office) throw new WarningSourceError("unsupported");
  const feed = JSON.parse(await cachedText(FEED(office), { signal: ctx.signal })) as JmaFeed;

  // Active (発表 issued / 継続 ongoing) warnings across the office's sub-prefecture
  // areas, de-duplicated by code with the highest tier kept.
  const ACTIVE = new Set(["発表", "継続"]);
  const byCode = new Map<string, CodeInfo>();
  for (const area of feed.areaTypes?.[0]?.areas ?? []) {
    for (const w of area.warnings ?? []) {
      if (!w.code || !ACTIVE.has(w.status ?? "")) continue;
      if (!byCode.has(w.code)) byCode.set(w.code, infoForCode(w.code));
    }
  }

  const area = ctx.admin1 || ctx.name;
  const out: Warn[] = [];
  for (const [code, info] of byCode) {
    out.push({
      id: `jma-${office}-${code}`,
      severity: info.tier,
      icon: iconForKind[info.kind],
      title: info.en,
      detail: area,
      source: "JMA",
      kind: info.kind,
      area,
    });
  }
  return finalize(out);
}
