import { numRange } from "@/lib/i18n-punctuation";
// SERVER-ONLY. Der Ortsblock, den die Hubs /pollen und /air-quality ueber ihrem Verzeichnis
// zeigen — fertig gerechnet und FERTIG UEBERSETZT, damit der Browser nur noch zeichnen muss.
//
// Warum ueberhaupt: beide Hubs beschrieben bis zum 18.09.2026, was eine ANDERE Seite zeigt
// („Drei Dinge zum Pruefen: Welcher Pollen ist hoch / Heutige Risikostufe / Die naechsten
// Tage") — und keines dieser drei Dinge stand auf der Seite. Die Ortsseite daneben hat alles
// davon. Der Block zieht sie eine Ebene hoeher.
//
// Warum ueber eine Route und nicht im SSR: der Ort haengt am BESUCHER, nicht an der URL. Im
// SSR waere er fuer alle gleich (also fuer fast alle falsch) oder er machte aus einer
// statischen Hub-Seite eine dynamische. Dieselbe Begruendung wie bei HubNearby/ViewMyPlace.
//
// Warum die Strings hier und nicht im Client entstehen: ps()/pp() ziehen die SEO-Tabellen
// aller 34 Sprachen herein — die gehoeren nicht in ein Browser-Bundle. Ausserdem ist das die
// einzige Stelle, an der Hub und Ortsseite garantiert DIESELBEN Woerter benutzen.
import { getAirExtCached, getForecastCached, timezoneForCoords } from "@/lib/seo/air-cached";
import { hasAirQualityData } from "@/lib/seo/data-quality";
import { hasPollenData, isPollenCoverage } from "@/lib/pollen-region";
import { pollenRank, pollenLoad, RANK_COLOR } from "@/lib/seo/pollen-rank";
import { pollenActivityLevel, type PollenActivity } from "@/lib/seo/pollen-activities";
import { hourLoads, pollenInsights, firstRainRelief, type RainHour } from "@/lib/seo/pollen-insights";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { pp } from "@/lib/seo/pollen-product-locales";
import { pollenUi, aqiUi } from "@/lib/seo/seo-page-labels";
import { pollenHubCopy } from "@/lib/seo/pollen-hub-copy";
import { airHubCopy } from "@/lib/seo/air-hub-copy";
import { aqiBand, fmtNum } from "@/lib/units";
import { pollutantLevel, aqLevelLabel, AQ_COLORS, type Pollutant } from "@/lib/seo/fact-levels";
import { pollutantLoad } from "@/lib/seo/air-load";
import { airTrend } from "@/lib/seo/air-trend";
import { airVerdict, AIR_TOPICS, type AirTopic } from "@/lib/seo/air-guidance";
import { ACCENTS } from "@/lib/colors";
import { BCP47, type PageLang } from "@/lib/seo/i18n-seo";
import type { AirHour } from "@/lib/forecast-server";
import type { HourBar, StripRef } from "@/components/seo/HourlyBarStrip";

const round = (n: number) => Math.round(n);
const TYPES = ["grass", "birch", "mugwort", "ragweed", "olive", "alder"] as const;
// Dieselben US-AQI-Schwellen, mit denen die Ortsseite ihren Ratschlag waehlt (AirQuality.tsx).
const bandIndex = (aqi: number) => (aqi <= 50 ? 0 : aqi <= 100 ? 1 : aqi <= 150 ? 2 : aqi <= 200 ? 3 : aqi <= 300 ? 4 : 5);

export interface HubTile {
  label: string;
  value: string;
  /** Zusatzzeile (Tagesspitze, Stufe) — fehlt, wo es nichts zu sagen gibt. */
  note?: string;
  color?: string;
  /** 0–3 fuer den Balken unter der Kachel; fehlt bei reinen Zahlenkacheln. */
  level?: number;
  /** 0–1 auf der bandnormalisierten Achse (lib/seo/air-load) — der Fuellstand des
   *  Schadstoff-Messbalkens. Nur die Luftkacheln haben ihn; Pollen behalten die Segmente. */
  pos?: number;
}

// Dieselben vier Alltagsfragen wie auf der Ortsseite, in derselben Reihenfolge.
const POLLEN_ACTIVITIES: ReadonlyArray<{ key: PollenActivity; labelKey: "doJog" | "doWindows" | "doLaundry" | "doOutdoor" }> = [
  { key: "jog", labelKey: "doJog" },
  { key: "windows", labelKey: "doWindows" },
  { key: "laundry", labelKey: "doLaundry" },
  { key: "outdoor", labelKey: "doOutdoor" },
];

export interface HubPollenBlock {
  kind: "pollen";
  /** Die Ueberschrift des Blocks und die Beschriftung des Links auf die volle Ortsseite —
   *  beide nennen den Ort, also entstehen sie hier, wo sein lokalisierter Name bekannt ist. */
  title: string;
  allValues: string;
  /** Die Fliesstext-Zeile — das, was ein Pruefer (und ein Snippet) liest. */
  sentence: string;
  verdict: { label: string; tone: "good" | "mod" | "poor"; sub: string; title: string };
  stats: HubTile[];
  ampel: Array<{ label: string; value: string; tone?: "good" | "mod" | "poor" }>;
  outlookTitle: string;
  outlook: Array<{ day: string; label: string; type: string; color: string }>;
  typesTitle: string;
  types: HubTile[];
  /** Die vier "Soll ich …"-Kacheln, fertig gerechnet und beschriftet (lib/seo/pollen-activities). */
  activitiesTitle: string;
  activities: Array<{ key: PollenActivity; label: string; level: string; color: string; hint?: string }>;
}

export interface HubAirBlock {
  kind: "air-quality";
  title: string;
  allValues: string;
  sentence: string;
  headline: { label: string; color: string; usAqi: string; usLabel: string; euAqi: string | null; euLabel: string };
  dominant: { label: string; value: string; level: string; color: string };
  pollutantsTitle: string;
  pollutants: HubTile[];
  /** Der 24-Stunden-Verlauf des US-AQI — dieselben Balken wie auf der Ortsseite, hier
   *  serverseitig gerechnet und beschriftet (der Block selbst ist ein Client). */
  trend: { heading: string; bars: HourBar[]; refs: StripRef[] } | null;
  /** Der Tendenzbefund der naechsten Stunden — fertig formuliert, samt Spitzenstunde. */
  trendRead: { label: string; color: string; delta: string | null; peak: string | null };
  /** "Was das heisst": je Frage ein Wort, schon eingefaerbt (siehe lib/seo/air-guidance). */
  guidanceTitle: string;
  guidance: Array<{ topic: AirTopic; label: string; verdict: string; color: string }>;
}

/**
 * Pollen am Besucherort. `null`, wo es keine CAMS-Abdeckung oder keine Messung gibt — der
 * Block verschwindet dann, statt sechs Striche zu zeigen (dieselbe Regel, nach der die
 * Ortsseite ausserhalb Europas auf noindex steht).
 */
export async function pollenHubBlock(lat: number, lon: number, lang: PageLang, city: string): Promise<HubPollenBlock | null> {
  if (!isPollenCoverage(lat, lon)) return null;
  const ext = await getAirExtCached(lat, lon);
  if (!ext || !hasPollenData(ext)) return null;

  const bcp = BCP47[lang];
  const p = ext.current.pollen;
  const rows = TYPES.map((key) => {
    const grains = p?.[key];
    const rank = pollenRank(grains);
    return { key, label: ps(lang, `pollen.type.${key}`), grains, rank, color: RANK_COLOR[rank], riskLabel: ps(lang, `pollen.risk.${rank}`) };
  });
  // Genau die Darstellung der Ortsseite: eine POSITIVE Messung, die auf 0 rundet, steht als
  // „<1" — sonst traegt eine Kachel „gering" neben einer 0.
  const fmtGrains = (g: number): string => {
    if (g <= 0) return fmtNum(0, bcp);
    const r = round(g);
    return r === 0 ? `<${fmtNum(1, bcp)}` : fmtNum(r, bcp);
  };
  const worst = rows.reduce((a, b) => (b.rank > a.rank || (b.rank === a.rank && (b.grains ?? 0) > (a.grains ?? 0)) ? b : a), rows[0]);
  const activeCount = rows.filter((r) => r.rank >= 1).length;
  const todayPeaks = ext.pollenDays?.[0];
  const worstDailyMax = todayPeaks ? (todayPeaks[worst.key] as number | null) : null;

  const outlook = (ext.pollenDays ?? []).slice(0, 4).map((d) => {
    const top = TYPES.map((k) => ({ key: k, rank: pollenRank(d[k] ?? undefined) })).reduce((a, b) => (b.rank > a.rank ? b : a));
    return {
      day: new Intl.DateTimeFormat(bcp, { weekday: "short" }).format(new Date(`${d.key}T12:00:00`)),
      label: ps(lang, `pollen.risk.${top.rank}`),
      type: top.rank > 0 ? ps(lang, `pollen.type.${top.key}`) : "",
      color: RANK_COLOR[top.rank],
      rank: top.rank,
      key: top.key,
    };
  });

  const loads = hourLoads(ext.pollenHours ?? []);
  const insights = pollenInsights(loads);
  const hm = (iso: string) => iso.slice(11, 16);
  const peakRange = insights.peak ? numRange(hm(insights.peak.from), hm(insights.peak.to), lang) : null;
  const lowRange = insights.low ? numRange(hm(insights.low.from), hm(insights.low.to), lang) : null;
  // Regen waescht Pollen aus der Luft — die Wetter-x-Pollen-Verbindung, die diese Seite von
  // einer Konzentrationstabelle unterscheidet. Bester Aufwand: faellt die Vorhersage aus,
  // steht dort „nicht erwartet", und die Zeile im Fliesstext entfaellt.
  // Mit der echten Zone: „ab 09:00" ist eine ORTSZEIT. Ohne sie raet der MET-Norway-Pfad die
  // Zone aus dem Laengengrad, und die Entlastungsstunde stuende um Stunden daneben.
  const tz = await timezoneForCoords(lat, lon);
  const fc = await getForecastCached(lat, lon, tz);
  const rainHours: RainHour[] = (fc?.hourly ?? []).map((h) => ({ time: h.time, precipitation: h.precipitation, precipitationProbability: h.precipitationProbability }));
  // Begrenzt auf das Fenster, das dieser Block ueberhaupt kennt: ohne Grenze durchsuchte die
  // Funktion den ganzen Wetterlauf und lieferte eine Uhrzeit ohne Datum — in Bukarest stand so
  // "Regenentlastung ab 10:00" fuer einen Treffer acht Tage spaeter (siehe firstRainRelief).
  const rainReliefIso = loads[0] ? firstRainRelief(rainHours, loads[0].t, loads[loads.length - 1]?.t) : null;
  // Faellt sie auf einen anderen Tag als den Beginn der Reihe, traegt sie ihren Wochentag.
  const dayName = (iso: string) => new Intl.DateTimeFormat(bcp, { weekday: "short" }).format(new Date(`${iso.slice(0, 10)}T12:00:00`));
  const rainReliefLabel = rainReliefIso
    ? rainReliefIso.slice(0, 10) === (loads[0]?.t.slice(0, 10) ?? "")
      ? hm(rainReliefIso)
      : `${dayName(rainReliefIso)} ${hm(rainReliefIso)}`
    : null;

  const tone: "good" | "mod" | "poor" = worst.rank >= 3 ? "poor" : worst.rank === 2 ? "mod" : "good";

  // ── Der Satz ────────────────────────────────────────────────────────────────────────────
  // Drei bis vier Teilsaetze, jeder nur dann, wenn die Daten ihn tragen.
  // Der erste Teilsatz nennt den Ort. Ist er nicht aufloesbar (Ortsverzeichnis nicht
  // erreichbar), faellt er WEG — „In  sind heute 2 von 6 …" mit einer Luecke darin waere
  // schlimmer als der Satz ohne die Zahl, die die Kachel daneben ohnehin traegt.
  const parts = [
    ...(city ? [pollenHubCopy(lang, "sentActive", { city, active: fmtNum(activeCount, bcp), total: fmtNum(TYPES.length, bcp) })] : []),
    worst.rank >= 1
      ? pollenHubCopy(lang, "sentWorst", { type: worst.label, value: fmtGrains(worst.grains ?? 0), level: worst.riskLabel })
      : pollenHubCopy(lang, "sentWorstNone"),
  ];
  if (rainReliefLabel) parts.push(pollenHubCopy(lang, "sentRain", { t: rainReliefLabel }));
  else if (peakRange) parts.push(pollenHubCopy(lang, "sentPeak", { range: peakRange }));
  if (outlook.length > 1) {
    const last = outlook[outlook.length - 1];
    parts.push(
      pollenHubCopy(lang, "sentOutlook", { from: outlook[1].day, to: last.day, level: last.label, type: last.type || worst.label }),
    );
  }

  return {
    kind: "pollen",
    title: pollenHubCopy(lang, "nowTitle"),
    allValues: city ? pollenHubCopy(lang, "allValues", { city }) : ps(lang, "common.details"),
    sentence: parts.join(" "),
    verdict: {
      title: pp(lang, "ampelTitle"),
      sub: pp(lang, "ampelSub"),
      tone,
      label: tone === "good" ? pp(lang, "dayGood") : tone === "mod" ? pp(lang, "dayMod") : pp(lang, "dayPoor"),
    },
    stats: [
      { label: pp(lang, "strongestToday"), value: worst.riskLabel, note: worst.label, color: worst.color },
      { label: pp(lang, "currentLoad"), value: `${fmtGrains(worst.grains ?? 0)}/m³` },
      { label: pp(lang, "dailyMax"), value: worstDailyMax != null ? `${fmtGrains(worstDailyMax)}/m³` : "—" },
      { label: pp(lang, "activeTypes"), value: `${fmtNum(activeCount, bcp)} / ${fmtNum(TYPES.length, bcp)}` },
    ],
    ampel: [
      { label: pp(lang, "bestOutdoor"), value: lowRange ?? (insights.allLow ? pp(lang, "allDayLow") : "—"), tone: "good" },
      ...(peakRange ? [{ label: pp(lang, "worstTime"), value: peakRange, tone: "poor" as const }] : []),
      {
        label: pp(lang, "rainRelief"),
        value: rainReliefLabel ? pp(lang, "fromTime", { t: rainReliefLabel }) : pp(lang, "rainNone"),
        ...(rainReliefIso ? { tone: "good" as const } : {}),
      },
    ],
    outlookTitle: pollenUi(lang, "outlook"),
    outlook: outlook.map((d) => ({ day: d.day, label: d.label, type: d.type, color: d.color })),
    typesTitle: ps(lang, "pollen.heading"),
    // Wie auf der Ortsseite: was fliegt, steht vorn, und der Balken laeuft auf der
    // bandnormalisierten Achse — sonst sagte der Hub dieselben Zahlen in anderer Ordnung.
    types: [...rows]
      .sort((a, b) => b.rank - a.rank || (b.grains ?? 0) - (a.grains ?? 0))
      .map((r) => ({
        label: r.label,
        value: r.riskLabel,
        note: r.grains != null ? `${fmtGrains(r.grains)}/m³` : undefined,
        color: r.color,
        level: Math.max(0, Math.min(3, r.rank - 1)),
        pos: pollenLoad(r.grains),
      })),
    activitiesTitle: pp(lang, "ampelSub"),
    activities: POLLEN_ACTIVITIES.map(({ key, labelKey }) => {
      const level = pollenActivityLevel(key, worst.rank, rainReliefIso != null);
      return {
        key,
        label: pp(lang, labelKey),
        level: level === "good" ? pp(lang, "lvlGood") : level === "mod" ? pp(lang, "lvlMod") : pp(lang, "lvlPoor"),
        color: RANK_COLOR[level === "good" ? 1 : level === "mod" ? 2 : 3],
        hint: key === "windows" && rainReliefLabel
          ? pp(lang, "fromTime", { t: rainReliefLabel })
          : level !== "good" && key !== "laundry"
            ? lowRange ?? undefined
            : undefined,
      };
    }),
  };
}

/** Luftqualitaet am Besucherort. `null`, wenn die Messung fehlt. */
export async function airHubBlock(lat: number, lon: number, lang: PageLang, city: string): Promise<HubAirBlock | null> {
  const ext = await getAirExtCached(lat, lon);
  if (!ext || !hasAirQualityData(ext)) return null;

  const bcp = BCP47[lang];
  const air = ext.current;
  const band = aqiBand(air.aqi, lang);
  const euAqi = ext.euAqi;
  // Dieselbe Faltung der CAMS-Baender auf die geteilte 0–3-Rampe wie auf der Ortsseite —
  // 41 liest „maessig", nicht „hoch".
  const euLevel = (euAqi == null ? null : euAqi < 20 ? 0 : euAqi < 60 ? 1 : euAqi < 80 ? 2 : 3) as 0 | 1 | 2 | 3 | null;

  const pollutants: Array<{ label: string; value: number; p: Pollutant }> = [
    { label: "PM2.5", value: air.pm25, p: "pm25" },
    { label: "PM10", value: air.pm10, p: "pm10" },
    { label: `${ps(lang, "aqi.pollutant.ozone")} (O₃)`, value: air.ozone, p: "ozone" },
    { label: "NO₂", value: air.no2, p: "no2" },
    { label: "SO₂", value: air.so2, p: "so2" },
    { label: "CO", value: air.co, p: "co" },
    ...(air.dust > 0 ? [{ label: ps(lang, "aqi.pollutant.dust"), value: air.dust, p: "dust" as Pollutant }] : []),
  ];
  // Dieselbe Rechnung wie auf der Ortsseite: die bandnormalisierte Last entscheidet, welcher
  // Schadstoff treibt und in welcher Reihenfolge die Kacheln stehen.
  const dominant = pollutants.reduce((a, b) => (pollutantLoad(b.p, b.value) > pollutantLoad(a.p, a.value) ? b : a));
  const ranked = [...pollutants].sort((a, b) => pollutantLoad(b.p, b.value) - pollutantLoad(a.p, a.value));
  const peakOf = (sel: (h: AirHour) => number | null): number | null => {
    let m: number | null = null;
    for (const h of ext.hours) { const v = sel(h); if (v != null) m = m == null ? v : Math.max(m, v); }
    return m;
  };
  const PEAK_SEL: Record<Pollutant, (h: AirHour) => number | null> = {
    pm25: (h) => h.pm25, pm10: (h) => h.pm10, ozone: (h) => h.ozone, no2: (h) => h.no2, so2: (h) => h.so2, co: (h) => h.co, dust: () => null,
  };

  // ── Der Satz ────────────────────────────────────────────────────────────────────────────
  // Der Feinstaub-Teilsatz faellt NICHT pauschal „deutlich unter den Richtwerten" aus: er
  // vergleicht gegen den WHO-Jahresrichtwert (5 µg/m³ PM2.5) und die EU-Grenze (25), und sagt,
  // welche der drei Lagen gerade gilt. Eine Seite, die „gut" sagt, wo 30 µg/m³ stehen, ist
  // genau der Vertrauensschaden, den ein Pruefer sucht.
  // Auf dem ANGEZEIGTEN (gerundeten) Wert entschieden, nicht auf dem rohen: sonst steht
  // „5 µg/m³ — unter dem Richtwert von 5" nebeneinander. Die Mittellage sagt „zwischen",
  // behauptet an ihren Raendern also nichts Falsches.
  const pm25Shown = round(air.pm25);
  const pmVerdict = pm25Shown < 5 ? "pmWho" : pm25Shown <= 25 ? "pmEu" : "pmOver";
  const parts = [
    airHubCopy(lang, city ? "sentAqi" : "sentAqiHere", {
      city,
      band: band.label,
      aqi: fmtNum(round(air.aqi), bcp),
      ...(euAqi != null ? { eu: fmtNum(round(euAqi), bcp), euBand: aqLevelLabel(lang, euLevel ?? 0) } : { eu: "—", euBand: "—" }),
    }),
    airHubCopy(lang, "sentDominant", {
      pollutant: dominant.label,
      value: fmtNum(round(dominant.value), bcp),
      level: aqLevelLabel(lang, pollutantLevel(dominant.p, dominant.value)),
    }),
    airHubCopy(lang, "sentPm", {
      pm25: fmtNum(round(air.pm25), bcp),
      pm10: fmtNum(round(air.pm10), bcp),
      verdict: airHubCopy(lang, pmVerdict),
    }),
    ps(lang, `aqi.advice.${bandIndex(air.aqi)}`),
  ];

  // ── Der 24-Stunden-Verlauf ──────────────────────────────────────────────────────────────
  // Exakt die Rechnung der Ortsseite (components/seo/AirQuality.tsx): Hoehe gegen das Maximum
  // des Fensters, mindestens 100, damit ein ruhiger Tag keine Gebirgskette zeichnet; Farbe aus
  // dem Band des Stundenwerts; die Beschriftung fertig lokalisiert, weil der Block im Browser
  // keine Tabelle hat.
  const trendMax = Math.max(100, ...ext.hours.map((h) => h.usAqi ?? 0));
  const bars: HourBar[] = ext.hours.flatMap((h) => {
    const v = h.usAqi;
    if (v == null) return [];
    return [{
      t: h.t,
      pct: Math.max(6, Math.round((v / trendMax) * 100)),
      color: aqiBand(v, lang).color,
      label: `${h.t.slice(11, 16)} · ${ps(lang, "aqi.usAqi")} ${fmtNum(round(v), bcp)}`,
    }];
  });
  const trend = bars.length >= 2
    ? {
        heading: aqiUi(lang, "next24h"),
        bars,
        refs: [
          { pct: (50 / trendMax) * 100, label: "50", color: ACCENTS.mod },
          { pct: (100 / trendMax) * 100, label: "100", color: ACCENTS.warn },
        ] as StripRef[],
      }
    : null;

  // ── Tendenz und "Was das heisst" ────────────────────────────────────────────────────────
  // Beide kommen fertig formuliert und eingefaerbt aus dem Server: der Block im Browser hat
  // keine Sprachtabelle (siehe Kopf dieser Datei).
  const tr = airTrend(air.aqi, ext.hours);
  const trendRead = {
    label: aqiUi(lang, tr.dir === "up" ? "worsening" : tr.dir === "down" ? "improving" : "steady"),
    color: tr.dir === "up" ? ACCENTS.warn : tr.dir === "down" ? ACCENTS.good : "",
    delta: tr.dir === "flat" ? null : `${tr.delta > 0 ? "+" : "−"}${fmtNum(Math.abs(tr.delta), bcp)}`,
    peak: tr.peakTime && tr.peakValue != null
      ? `${aqiUi(lang, "peakAt").replace("{time}", tr.peakTime)} ${fmtNum(tr.peakValue, bcp)}`
      : null,
  };
  const VERDICT_LABEL = { ok: "verdictOk", limit: "verdictLimit", avoid: "verdictAvoid" } as const;
  const VERDICT_TONE = { ok: ACCENTS.good, limit: ACCENTS.warn, avoid: ACCENTS.bad } as const;
  const TOPIC_LABEL = { sensitive: "groupSensitive", sport: "groupSport", ventilation: "groupVentilation" } as const;
  const guidance = AIR_TOPICS.map((topic) => {
    const v = airVerdict(topic, bandIndex(air.aqi));
    return { topic, label: aqiUi(lang, TOPIC_LABEL[topic]), verdict: aqiUi(lang, VERDICT_LABEL[v]), color: VERDICT_TONE[v] };
  });

  return {
    kind: "air-quality",
    title: airHubCopy(lang, "nowTitle"),
    allValues: city ? airHubCopy(lang, "allValues", { city }) : ps(lang, "common.details"),
    sentence: parts.join(" "),
    headline: {
      label: band.label,
      color: band.color,
      usAqi: fmtNum(round(air.aqi), bcp),
      usLabel: ps(lang, "aqi.usAqi"),
      euAqi: euAqi != null ? fmtNum(round(euAqi), bcp) : null,
      euLabel: aqiUi(lang, "euAqi"),
    },
    dominant: {
      label: dominant.label,
      value: `${fmtNum(round(dominant.value), bcp)} µg/m³`,
      level: aqLevelLabel(lang, pollutantLevel(dominant.p, dominant.value)),
      color: AQ_COLORS[pollutantLevel(dominant.p, dominant.value)],
    },
    trend,
    trendRead,
    guidanceTitle: aqiUi(lang, "guidance"),
    guidance,
    pollutantsTitle: aqiUi(lang, "pollutants"),
    pollutants: ranked.map((pl) => {
      const level = pollutantLevel(pl.p, pl.value);
      const peak = peakOf(PEAK_SEL[pl.p]);
      return {
        label: pl.label,
        value: `${fmtNum(round(pl.value), bcp)} µg/m³`,
        note: peak != null && peak > pl.value * 1.05 ? `▲ ${fmtNum(round(peak), bcp)} · ${aqiUi(lang, "peak")}` : undefined,
        color: AQ_COLORS[level],
        level,
        pos: pollutantLoad(pl.p, pl.value),
      };
    }),
  };
}
