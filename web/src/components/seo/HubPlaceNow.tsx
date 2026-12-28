"use client";

// ── Der Ortsblock auf den Hubs /pollen und /air-quality ────────────────────────────────────
//
// Befund 18.09.2026: beide Hubs BESCHRIEBEN, was die Ortsseite zeigt, und zeigten selbst
// nichts. Dieser Block holt die Ortsseite eine Ebene hoeher: Allergiker-Ampel, Kacheln,
// 4-Tage-Ausblick und alle sechs Pollenarten — bzw. US-AQI, Europaeischer AQI, der treibende
// Schadstoff und alle sechs Messgroessen — fuer den Ort des Besuchers, mit einer
// Fliesstext-Zeile darueber, die dieselben Zahlen ausspricht.
//
// CLIENT, weil das Ergebnis am BESUCHER haengt und nicht an der URL: im SSR waere es fuer
// alle gleich oder machte aus der statischen Hub-Seite eine dynamische (dieselbe Begruendung
// wie HubNearby/ViewMyPlace). Gerechnet und uebersetzt wird trotzdem auf dem Server
// (/api/hubs/place) — hier liegt kein einziges Wort und keine einzige Schwelle.
//
// Solange kein Ort feststeht, steht an derselben Stelle der „Mein Standort"-Knopf; waehrend
// des Ladens ein Geruest in Blockhoehe. In keinem der drei Zustaende springt das Layout.
import { ViewRecovery } from "./ViewRecovery";
import { WeatherExample } from "@/components/weather/WeatherExample";
import { IconTile } from "@/components/ui/IconTile";
import { useEffect, useState } from "react";
import Link from "next/link";
import { LocateFixed, Loader2, TrendingUp, TrendingDown, Minus, Clock3, HeartPulse, Footprints, Wind, Shirt, Sun, type LucideIcon } from "lucide-react";
import { useLocation } from "@/lib/location-context";
import { useGeolocate } from "@/lib/use-geolocate";
import { myLocationLabel } from "@/lib/my-location-label";
import { coarsenCoord } from "@/lib/geo-relocalize";
import { Skeleton } from "@/components/ui/Skeleton";
import { LevelBar } from "@/components/seo/LevelBar";
import { PollutantMeter } from "@/components/seo/PollutantMeter";
import { HourlyBarStrip } from "@/components/seo/HourlyBarStrip";
import { RANK_COLOR } from "@/lib/seo/pollen-rank";
import { viewTheme } from "@/lib/seo/view-theme";
import { tint } from "@/lib/colors";
import { SEO_LANGS, type PageLang } from "@/lib/seo/i18n-seo";
import type { HubAirBlock, HubPollenBlock, HubTile } from "@/lib/seo/hub-place-block";

type Block = HubPollenBlock | HubAirBlock;

export function HubPlaceNow({ kind, lang: langProp }: { kind: "pollen" | "air-quality"; lang: string }) {
  const lang: PageLang = (SEO_LANGS as readonly string[]).includes(langProp) ? (langProp as PageLang) : "en";
  const { place, resolved, setPlace } = useLocation();
  const { locate, status } = useGeolocate();
  const theme = viewTheme(kind);
  const locating = status === "locating";

  const [block, setBlock] = useState<Block | null>(null);
  const [failed, setFailed] = useState(false);
  const [retryNonce, setRetryNonce] = useState(0);

  const lat = resolved ? place?.latitude : undefined;
  const lon = resolved ? place?.longitude : undefined;

  useEffect(() => {
    if (lat == null || lon == null) return;
    const ctrl = new AbortController();
    const reset = requestAnimationFrame(() => { setFailed(false); setBlock(null); });
    const timeout = setTimeout(() => ctrl.abort(), 15000);
    let active = true;
    // Name und Laenderkennung des GEWAEHLTEN Ortes gehen mit: ohne sie loeste die Route den
    // Namen aus den Koordinaten auf und traf dabei den naechsten Datensatz statt den Ort der
    // Ueberschrift — „Südviertel" statt „Marburg an der Lahn". Begruendung in der Route.
    const q = new URLSearchParams({
      kind,
      lat: String(coarsenCoord(lat)),
      lon: String(coarsenCoord(lon)),
      lang,
    });
    if (place?.name) q.set("name", place.name);
    if (place?.countryCode) q.set("cc", place.countryCode);
    fetch(`/api/hubs/place?${q.toString()}`, { signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((j: { block?: Block | null }) => {
        if (!active) return;
        setFailed(!j.block);
        setBlock(j.block ?? null);
      })
      .catch(() => {
        if (!active) return;
        // Ein Fehlschlag darf den Hub nicht beschaedigen: der Block verschwindet still, der
        // Rest der Seite (Kalender/Grenzwerte, Staedtelisten, FAQ) traegt sie ohnehin.
        setFailed(true);
      });
    return () => { active = false; cancelAnimationFrame(reset); clearTimeout(timeout); ctrl.abort(); };
  }, [kind, lat, lon, lang, place?.name, place?.countryCode, retryNonce]);

  if (failed && lat != null && lon != null) return (
    <div className="space-y-3">
      <ViewRecovery lang={lang} segment={kind} />
      <WeatherExample place={{ latitude: lat, longitude: lon, timezone: place?.timezone }}
        onRetry={() => setRetryNonce(n => n + 1)} />
    </div>
  );

  // Ziel des „alle Werte"-Links: derselbe Segmenttausch, den ViewMyPlace macht — aus dem
  // kanonischen /weather/<land>/<ort> der Ortsaufloesung wird /<kind>/<land>/<ort>. Kein
  // seoPath ⇒ kein Link: ein aus dem Namen geratener Slug landet bei Gleichnamigen falsch.
  const prefix = lang === "en" ? "" : `/${lang}`;
  const href = place?.seoPath ? `${prefix}${place.seoPath.replace("/weather/", `/${kind}/`)}` : null;

  if (lat == null || lon == null) {
    return (
      <section className="rounded-3xl glass p-5">
        <button
          type="button"
          onClick={() => { void locate().then((p) => { if (p) setPlace(p); }); }}
          aria-busy={locating}
          disabled={locating}
          className="flex w-full items-center gap-3 rounded-2xl text-start text-sm font-semibold text-ink-soft transition hover:text-ink active:scale-[0.99] disabled:opacity-70"
        >
          <IconTile icon={locating ? Loader2 : LocateFixed} color={theme.accent} size="lg" iconClassName={locating ? "animate-spin" : undefined} />
          <span>{myLocationLabel(lang)}</span>
        </button>
      </section>
    );
  }

  if (!block) {
    return (
      <section className="rounded-3xl glass p-5">
        <Skeleton className="h-5 w-56 rounded-lg" />
        <Skeleton className="mt-3 h-16 w-full rounded-2xl" />
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-16 rounded-2xl" />)}
        </div>
      </section>
    );
  }

  return (
    <section className="rounded-3xl glass p-5" aria-label={block.title}>
      <h2 className="text-sm font-semibold text-ink">{block.title}</h2>

      {/* Der Satz. Er steht ueber den Kacheln, weil er die Kacheln ausspricht — fuer einen
          Screenreader, fuer ein Snippet und fuer jeden, der lieber liest als entziffert. */}
      <p className="mt-2 text-sm leading-relaxed text-ink-soft">{block.sentence}</p>

      {block.kind === "pollen" ? <PollenBody block={block} /> : <AirBody block={block} />}

      {href && (
        <Link href={href} className="mt-4 inline-flex min-h-8 items-center text-sm font-medium text-accent hover:underline">
          {block.allValues} →
        </Link>
      )}
    </section>
  );
}

function Tiles({ tiles, cols = "grid-cols-2 sm:grid-cols-3 lg:grid-cols-6" }: { tiles: HubTile[]; cols?: string }) {
  return (
    <dl className={`mt-3 grid gap-2 ${cols}`}>
      {tiles.map((t) => (
        <div key={t.label} className="metric-tile flex flex-col px-3 py-2.5">
          <dt className="text-[11px] font-medium text-ink-dim">{t.label}</dt>
          <dd className="mt-1 flex flex-wrap items-baseline gap-x-2">
            <span className="text-sm font-semibold" style={t.color ? { color: t.color } : undefined}>{t.value}</span>
            {t.note && <span className="tnum text-[11px] text-ink-dim">{t.note}</span>}
          </dd>
          {t.pos != null && t.color && t.level != null
            ? <PollutantMeter pos={t.pos} color={t.color} level={Math.min(3, t.level) as 0 | 1 | 2 | 3} />
            : t.level != null && t.color && <LevelBar level={Math.min(3, t.level) as 0 | 1 | 2 | 3} color={t.color} />}
        </div>
      ))}
    </dl>
  );
}

// Dieselben Symbole wie in der Ampel der Ortsseite — sie haengen an der Frage, nicht am Urteil.
const ACTIVITY_ICON: Record<string, LucideIcon> = { jog: Footprints, windows: Wind, laundry: Shirt, outdoor: Sun };

function PollenBody({ block }: { block: HubPollenBlock }) {
  // Dieselbe Zuordnung wie in PollenAmpel (TONE_COLOR): der Hub darf den Tag nicht in
  // anderen Farben bewerten als die Ortsseite.
  const toneColor = RANK_COLOR[block.verdict.tone === "poor" ? 3 : block.verdict.tone === "mod" ? 2 : 1];
  return (
    <>
      <div className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl px-3.5 py-3" style={{ background: tint(toneColor, 12) }}>
        <span className="size-2.5 shrink-0 rounded-full" style={{ background: toneColor }} aria-hidden="true" />
        <span className="text-sm font-semibold" style={{ color: toneColor }}>{block.verdict.label}</span>
        <span className="text-xs text-ink-dim">{block.verdict.sub}</span>
      </div>

      <dl className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
        {block.ampel.map((a) => (
          <div key={a.label} className="metric-tile flex items-baseline justify-between gap-2 px-3 py-2.5">
            <dt className="text-[11px] text-ink-dim">{a.label}</dt>
            <dd className="tnum text-sm font-semibold text-ink">{a.value}</dd>
          </div>
        ))}
      </dl>

      <Tiles tiles={block.stats} cols="grid-cols-2 sm:grid-cols-4" />

      {block.outlook.length > 1 && (
        <>
          <h3 className="mt-4 text-[11px] font-medium text-ink-dim">{block.outlookTitle}</h3>
          <ul className="mt-2 grid grid-cols-4 gap-2">
            {block.outlook.map((d) => (
              <li key={d.day} className="metric-tile flex flex-col items-center gap-1 px-2 py-2.5 text-center">
                <span className="text-[11px] font-medium text-ink-dim">{d.day}</span>
                <span className="size-6 rounded-full" style={{ background: tint(d.color, 13), border: `2px solid ${d.color}` }} aria-hidden="true" />
                <span className="text-[11px] font-semibold" style={{ color: d.color }}>{d.label}</span>
                {d.type && <span className="w-full truncate text-[10px] text-ink-dim">{d.type}</span>}
              </li>
            ))}
          </ul>
        </>
      )}

      {/* Die vier "Soll ich …"-Kacheln der Ortsseite, mit denselben Staffeln und demselben
          Zeithinweis — der Hub nannte bisher nur das Tagesurteil. */}
      <h3 className="mt-4 text-[11px] font-medium text-ink-dim">{block.activitiesTitle}</h3>
      <ul className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
        {block.activities.map((a) => {
          const Icon = ACTIVITY_ICON[a.key] ?? Sun;
          return (
            <li key={a.key} className="metric-tile flex items-center gap-2.5 px-3 py-2">
              <IconTile icon={Icon} color={a.color} size="sm" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-xs text-ink-soft">{a.label}</span>
                {a.hint && <span className="block truncate text-[11px] tnum text-ink-dim">{a.hint}</span>}
              </span>
              <span className="shrink-0 text-[11px] font-semibold" style={{ color: a.color }}>{a.level}</span>
            </li>
          );
        })}
      </ul>

      <h3 className="mt-4 text-[11px] font-medium text-ink-dim">{block.typesTitle}</h3>
      <Tiles tiles={block.types} />
    </>
  );
}

function AirBody({ block }: { block: HubAirBlock }) {
  const { trendRead } = block;
  // Dieselbe Zuordnung wie auf der Ortsseite; das Symbol haengt an der Frage, nicht am Urteil.
  const TOPIC_ICON: Record<string, LucideIcon> = { sensitive: HeartPulse, sport: Footprints, ventilation: Wind };
  const TrendIcon = trendRead.color === "" ? Minus : trendRead.delta?.startsWith("+") ? TrendingUp : TrendingDown;
  return (
    <>
      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
        <span className="flex items-baseline gap-2">
          <span className="tnum text-2xl font-semibold" style={{ color: block.headline.color }}>{block.headline.usAqi}</span>
          <span className="text-xs text-ink-dim">{block.headline.usLabel}</span>
        </span>
        {block.headline.euAqi && (
          <span className="flex items-baseline gap-2">
            <span className="tnum text-2xl font-semibold text-ink">{block.headline.euAqi}</span>
            <span className="text-xs text-ink-dim">{block.headline.euLabel}</span>
          </span>
        )}
        <span className="rounded-full px-2.5 py-0.5 text-xs font-semibold" style={{ background: tint(block.headline.color, 16), color: block.headline.color }}>
          {block.headline.label}
        </span>
      </div>

      {/* Tendenz und Spitzenstunde — derselbe Befund wie auf der Ortsseite, fertig formuliert
          aus der Route. Ein Momentanwert sagt nicht, ob man jetzt lueften soll. */}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span
          className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold"
          style={trendRead.color ? { background: tint(trendRead.color, 14), color: trendRead.color } : undefined}
        >
          <TrendIcon className={`size-3.5 shrink-0 ${trendRead.color ? "" : "text-ink-dim"}`} aria-hidden="true" />
          <span className={trendRead.color ? "" : "text-ink-dim"}>{trendRead.label}</span>
          {trendRead.delta && <span className="tnum font-medium opacity-80" dir="ltr">{trendRead.delta}</span>}
        </span>
        {trendRead.peak && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/5 px-3 py-1 text-xs text-ink-soft">
            <Clock3 className="size-3.5 shrink-0 text-ink-dim" aria-hidden="true" />
            <span className="tnum">{trendRead.peak}</span>
          </span>
        )}
      </div>

      {/* Der 24-Stunden-Verlauf, dieselbe Leiste wie auf der Ortsseite: der Momentanwert
          allein sagt nicht, ob die Luft sich gerade bessert oder ob die Spitze noch kommt.
          Balken, Schwellenlinien und Beschriftungen kommen fertig aus der Route. */}
      {block.trend && (
        <div className="mt-4">
          <HourlyBarStrip heading={block.trend.heading} bars={block.trend.bars} refs={block.trend.refs} markFirst />
        </div>
      )}

      {/* "Was das heisst" — drei Fragen, drei Woerter. */}
      <h3 className="mt-4 text-[11px] font-medium text-ink-dim">{block.guidanceTitle}</h3>
      <ul className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
        {block.guidance.map((g) => {
          const Icon = TOPIC_ICON[g.topic] ?? HeartPulse;
          return (
            <li key={g.topic} className="metric-tile flex items-center gap-3 px-3.5 py-3">
              <span className="grid size-8 shrink-0 place-items-center rounded-xl" style={{ background: tint(g.color, 13) }}>
                <Icon className="size-4" style={{ color: g.color }} aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-[11px] font-medium text-ink-dim">{g.label}</span>
                <span className="block text-sm font-semibold" style={{ color: g.color }}>{g.verdict}</span>
              </span>
            </li>
          );
        })}
      </ul>

      <h3 className="mt-4 text-[11px] font-medium text-ink-dim">{block.pollutantsTitle}</h3>
      <Tiles tiles={block.pollutants} />

      <div className="mt-3 flex items-center gap-2.5 rounded-2xl px-3 py-2.5" style={{ background: tint(block.dominant.color, 12) }}>
        <span className="size-2.5 shrink-0 rounded-full" style={{ background: block.dominant.color }} aria-hidden="true" />
        <span className="text-xs text-ink-soft">
          <span className="font-semibold text-ink">{block.dominant.label}</span>
          {" · "}{block.dominant.level}
          {" · "}<span className="tnum">{block.dominant.value}</span>
        </span>
      </div>
    </>
  );
}
