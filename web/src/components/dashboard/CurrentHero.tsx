"use client";

import { useEffect, useState } from "react";
import { Cloud, Droplets, Eye, Gauge as GaugeIcon, Sunrise as SunriseIcon, Sunset as SunsetIcon, Wind } from "lucide-react";
import { useForecastData } from "@/lib/forecast-context";
import { dtf } from "@/lib/intl-cache";
import { useLocation } from "@/lib/location-context";
import { useLocale } from "@/lib/i18n";
import { localizedCity, localizedCountry, regionIfNotCity, canonicalCityName, placeContext } from "@/lib/place-i18n";
import { confidenceFromSpread, confidenceLabelKey } from "@/lib/forecast-confidence";
import { conditionLabel, weatherInfo } from "@/lib/weather-codes";
import { clockMinutes, compass, fmtNum, fmtPercent, fmtSpeed, fmtTemp, minutesOfDayInZone, speedUnit, toDistance } from "@/lib/units";
import { Skeleton } from "@/components/ui/Skeleton";
import { WeatherHero, type HeroMetric } from "@/components/weather/WeatherHero";
import { Flag } from "@/components/ui/Flag";
import { weatherTheme } from "@/lib/weather/themes";
import { useHeroImage } from "@/lib/images/use-hero";
import { slugify } from "@/lib/slug";

export function CurrentHero() {
  const { forecast, loading } = useForecastData();
  const { place, units } = useLocation();
  const { t, tag, code } = useLocale();

  // Read the wall clock only on the client, after mount, so SSR and the first
  // client render emit identical markup (no hydration mismatch). `null` is the
  // neutral server / pre-hydration state; tick once a minute so the displayed
  // local date/time + sun countdown stay accurate without drifting.
  const [now, setNow] = useState<number | null>(null);
  // Hier oben, weil die Komponente weiter unten vorzeitig zurueckkehrt (kein Forecast): ein Hook hinter einem return waere je nach Datenlage eine andere Aufrufreihenfolge.
  useEffect(() => {
    const first = requestAnimationFrame(() => setNow(Date.now()));
    const id = setInterval(() => setNow(Date.now()), 60_000);
    return () => {
      cancelAnimationFrame(first);
      clearInterval(id);
    };
  }, []);

  /**
   * Das Ortsfoto. Anders als auf der Ortsseite steht der Ort hier erst im Browser fest
   * (Geolokalisierung oder Suche), also holt der Haken die Auflösung von /api/hero. Sein
   * Rueckfallwert ist der Wetterverlauf, nicht "laedt noch" — der Hero hat damit vom ersten
   * Anstrich an eine fertige Flaeche und springt nie (§37).
   *
   * ER STEHT HIER OBEN, vor jedem fruehen `return`, und das ist keine Stilfrage: weiter unten
   * stuende er HINTER dem Skelett-Return fuer den Ladezustand. Eine Komponente, die in einem
   * Durchlauf vier und im naechsten fuenf Haken aufruft, bricht Reacts Reihenfolge —
   * react-hooks/rules-of-hooks faengt genau das, und es hat es gefangen.
   */
  /**
   * Der Ablageschluessel des Ortes — und der Grund, warum hier zwei Wege stehen.
   *
   * Bevorzugt der kanonische Slug aus `seoPath`: unter ihm fuehrt die ORTSSEITE denselben Ort,
   * und nur so teilen sich beide Flaechen ein einmal gefundenes Foto. Er kommt aber aus dem
   * Ortsspeicher, und der kann fehlen — gemessen am 21.09.2026: mit ausgefallenem Speicher
   * trug der Ort des Besuchers (Mahdia) kein `seoPath`, also ging GAR KEINE Bildanfrage
   * hinaus und die Uebersicht zeigte dauerhaft den Wetterverlauf, waehrend die Ortsseite
   * desselben Ortes ihr Foto hatte.
   *
   * Der Rueckfall ist derselbe, den auch die Ortsseite benutzt, wenn der Speicher keinen
   * eigenen Slug liefert: `slugify(name)` (lib/seo/place-format::citySlug). Er kann bei einem
   * Exonym danebenliegen ("muenchen" statt "munich") — dann legt die Uebersicht einen zweiten
   * Eintrag an, und die Hero-Route findet ueber die Wikipedia-Weiterleitung trotzdem den
   * richtigen Artikel. Ein zweiter Eintrag ist der kleinere Fehler als gar kein Bild.
   */
  const heroSlug = place.seoPath
    ? (place.seoPath.split("/").filter(Boolean).pop() ?? "")
    : slugify(place.name ?? "");

  const heroImage = useHeroImage(
    heroSlug && place.countryCode
      ? {
          countryCode: place.countryCode,
          slug: heroSlug,
          name: place.name,
          country: place.country,
          region: place.admin1,
          lat: place.latitude,
          lon: place.longitude,
          population: place.population,
        }
      : null,
  );

  if (loading || !forecast) {
    return <Skeleton className="h-[260px] rounded-3xl glass-strong" />;
  }

  const c = forecast.current;
  const info = weatherInfo(c.weatherCode);
  const today = forecast.daily[0];
  // Multi-model agreement → forecast confidence (hidden when single-model).
  const confidence = confidenceFromSpread(forecast.tempSpread);
  // Die Pille war nur fuers dunkle Thema gebaut: -400 auf -400/15 ergab im hellen 1,70 / 1,56 /
  // 2,41 : 1 (gemessen 16.09.2026). Hell traegt jetzt -800 (min. 5,5 : 1), dunkel bleibt -400 —
  // ausser Rose: Scheint ein heller Himmel (Klar-/Schneetag) durchs Glas, fiel rose-400 auf 3,57 : 1,
  // rose-300 haelt dort 5,48. Den Kontrast rechnet CurrentHero.test.tsx fuer beide Themen nach.
  const confCls = {
    high: "text-emerald-800 bg-emerald-800/15 dark:text-emerald-400 dark:bg-emerald-400/15",
    medium: "text-amber-800 bg-amber-800/15 dark:text-amber-400 dark:bg-amber-400/15",
    low: "text-rose-800 bg-rose-800/15 dark:text-rose-300 dark:bg-rose-400/15",
    unknown: "",
  }[confidence];
  const u = units === "imperial" ? "°F" : "°C";
  const spd = speedUnit(units, code);
  const dist = units === "imperial" ? "mi" : "km";

  const stamp = now == null ? new Date() : new Date(now);
  // KURZE Wochentag- und Monatsform. Lang gesetzt ergab das auf Deutsch "Sonntag,
  // 20. September" und mit Uhrzeit und "Ortszeit" eine Zeile, die im Hero neben dem
  // Ortsnamen keinen Platz mehr liess. Die Ortsseite setzt dieselbe Angabe seit jeher kurz.
  const dateStr = dtf(tag, {
    weekday: "short",
    month: "short",
    day: "numeric",
    timeZone: forecast.timezone,
  }).format(stamp);
  const timeStr = dtf(tag, {
    hour: "numeric",
    minute: "2-digit",
    timeZone: forecast.timezone,
  }).format(stamp);

  // 12h temperature trend — anchored at the live reading so the curve grows out
  // of the headline number; the apparent ("feels like") temp rides as a muted
  // overlay on its own scale. Guarded so an empty hourly array renders nothing.
  // Die naechsten zwoelf Stunden — geblieben fuer die Drucktendenz und ihre Sparkline in der
  // Luftdruck-Kachel. Temperatur- und Gefuehlt-Reihe brauchte nur der geloeschte Verlauf.

  // Next sun event countdown (mount-gated via `now`, so SSR-safe).
  const riseMin = clockMinutes(today?.sunrise ?? "");
  const setMin = clockMinutes(today?.sunset ?? "");
  const nowMin = now == null ? null : minutesOfDayInZone(now, forecast.timezone);
  let sunNext: { Icon: typeof SunriseIcon; label: string; dur: string; cls: string } | null = null;
  if (nowMin != null) {
    const events = [
      riseMin != null ? { Icon: SunriseIcon, label: t("m.sunrise"), min: riseMin, cls: "text-warn" } : null,
      setMin != null ? { Icon: SunsetIcon, label: t("m.sunset"), min: setMin, cls: "text-hot" } : null,
    ].filter((e): e is { Icon: typeof SunriseIcon; label: string; min: number; cls: string } => e != null && e.min > nowMin);
    events.sort((a, b) => a.min - b.min);
    const next = events[0];
    if (next) {
      const diff = next.min - nowMin;
      const h = Math.floor(diff / 60);
      const m = diff % 60;
      sunNext = { Icon: next.Icon, label: next.label, dur: h > 0 ? `${h}h ${m}m` : `${m}m`, cls: next.cls };
    }
  }


  // Wind chip carries direction always + gusts only when they exceed the mean
  // (the MET Norway fallback floors gusts at the wind, so it never shows a dash).
  const windSubs = [`${t("wind.from")} ${compass(c.windDirection, code)}`];
  if (c.windGusts > c.windSpeed) windSubs.push(`${t("wind.gusts")} ${fmtSpeed(c.windGusts, units, tag)} ${spd}`);
  // Die Wind-Spanne des TAGES. Sie stand bisher nur in der separaten Wind-Tachokarte
  // weiter unten — und die zeigte ansonsten exakt dieselben Werte wie diese Kachel
  // (Befund vom 31.08.2026: „UV-Index und Wind stehen in derselben Ansicht zweimal").
  // Die Karte ist entfernt, ihre EINE zusaetzliche Information steht jetzt hier.
  const dayWinds = forecast.hourly
    .filter((h) => h.time.slice(0, 10) === c.time.slice(0, 10))
    .map((h) => h.windSpeed);
  if (dayWinds.length) {
    const wMin = Math.min(...dayWinds);
    const wMax = Math.max(today?.windSpeedMax ?? 0, c.windSpeed, ...dayWinds);
    if (wMax > wMin) {
      windSubs.push(`${t("chart.low")} ${fmtSpeed(wMin, units, tag)} · ${t("chart.high")} ${fmtSpeed(wMax, units, tag)} ${spd}`);
    }
  }

  const visKm = c.visibility / 1000;
  const hasVis = Number.isFinite(visKm) && visKm > 0;

  // ── Was die drei letzten doppelten Tachokarten VORAUS hatten ──────────────────────
  // Luftfeuchte, Luftdruck und Sicht standen bis v1.24.17 ein zweites Mal als Tacho unter
  // dieser Kachelreihe und zeigten dieselben Werte (Befund vom 31.08.2026). Entfernt sind
  // sie erst, seit ihre je EINE zusaetzliche Angabe hier steht — sonst waere das kein
  // Entdoppeln, sondern ein Weglassen.

  // (a) Schwuele: NICHTS zu uebernehmen. Die Feuchte-Tachokarte trug ein Wort aus
  //     hum.dry/comfortable/high, abgeleitet aus dem Taupunkt — und genau das sagt die
  //     Taupunkt-Kachel hier schon selbst, ueber factDescriptor("dew", …): "Trockene Luft /
  //     Angenehme Luft / Feuchte Luft / Schwuele Luft". Vier Stufen statt drei, in allen
  //     Sprachen gepflegt. Ein zweites Wort daneben war beim Nachsehen im Browser sichtbare
  //     Doppelung ("Angenehme Luft · Angenehm") und ist wieder raus.

  // Barometrische Tendenz und Sichtweite-Spanne standen hier als Unterzeilen der alten
  // Kacheln. Der Hero (§3) zeigt vier Werte ohne Unterzeile; die Rechnungen sind damit ohne
  // Abnehmer und stehen nicht mehr hier. MetricViz und die Fachansichten fuehren sie weiter.


  // „Hier ist alles, was wir haben" gegen „hier ist, was du jetzt brauchst". Wind und
  // Luftfeuchtigkeit beantworten die Frage, mit der jemand die Seite oeffnet; Taupunkt,
  // Luftdruck (samt Trend), Sichtweite und Bewoelkungsgrad beantworten eine, die er selten
  // stellt — und der Wetterzustand im Kopf sagt die Bewoelkung ohnehin schon.
  //
  // Sie sind nicht geloescht, nur eingeklappt. Beide Beschriftungen sind vorhandene
  // Shell-Schluessel in allen 34 Sprachen (nav.more / act.close), also kein erfundener Text.
  // Der Kopfbereich ist eine Client-Komponente und laeuft nur auf der geolocation-gegateten
  // Uebersicht — hier verschwindet nichts aus einem indexierten Dokument.

  // Auf grossen Ansichten fuellen Wind (zwei Spalten) und Luftfeuchtigkeit (eine) drei der
  // vier Spalten. Die vierte stand leer. Sie bekommt eine der eingeklappten Metriken —
  // eingeklappt wurden sie wegen der LAENGE der Seite auf dem Telefon, und dort bleibt es
  // dabei: die Zusatzkachel ist `max-sm:hidden`.
  //
  // Sichtweite zuerst, weil sie als einzige der vier etwas sagt, das sonst nirgends auf der
  // Uebersicht steht: Nebel und Dunst. Taupunkt doppelt die Schwuel-Pille der
  // Luftfeuchtigkeit, Bewoelkung den Wetterzustand in der Kopfzeile. Fehlt die Sichtweite
  // beim Anbieter (dann traegt sie kein `desc`), rueckt der Taupunkt nach — eine Kachel, die
  // "nicht verfuegbar" sagt, ist als Lueckenfueller schlechter als gar keine.
  //
  // Nur solange die Details ZU sind: offen steht sie ohnehin im Raster und stuende sonst
  // zweimal da.

  // The displayed city name (localized + canonical) — reused for the heading and to
  // decide whether the region line would just repeat it (city-states).
  const heroCity = localizedCity(canonicalCityName(place.name, { admin1: place.admin1, countryCode: place.countryCode, lon: place.longitude }), code);

  // Die Farbwelt — dieselbe Tabelle, aus der die Ortsseite liest. §43: Startseite und
  // Ortsseite duerfen nicht wie zwei verschiedene Apps aussehen.
  const heroTheme = weatherTheme({ code: c.weatherCode, kind: info.kind, isDay: c.isDay, temperature: c.temperature });


  // Die vier Werte der Glasleiste. Fertig formatiert — der Hero rechnet keine Einheiten um,
  // und HIER kennt der Aufrufer die Einheitenwahl des Besuchers (die Ortsseite rechnet metrisch).
  const heroMetrics: HeroMetric[] = [
    {
      key: "wind",
      label: t("m.wind"),
      value: `${fmtSpeed(c.windSpeed, units, tag)} ${spd}`,
      // Richtung immer, Boe nur wenn sie den Mittelwind uebersteigt — der MET-Norway-
      // Rueckfall setzt sie gleich, dann stuende dort eine Wiederholung. Beim ersten Umbau
      // war die Boe ganz verschwunden; eine Windangabe ohne sie ist bei Sturm die halbe
      // Auskunft (siehe das Unwetter-Mockup: "Rafales 36 km/h" unter dem Wind).
      note: [
        compass(c.windDirection, code),
        c.windGusts > c.windSpeed ? `${t("wind.gusts")} ${fmtSpeed(c.windGusts, units, tag)}` : null,
      ]
        .filter(Boolean)
        .join(" · "),
      icon: <Wind className="size-3.5" aria-hidden="true" />,
    },
    { key: "humidity", label: t("m.humidity"), value: fmtPercent(c.humidity, tag), icon: <Droplets className="size-3.5" aria-hidden="true" /> },
    { key: "visibility", label: t("m.visibility"), value: hasVis ? `${fmtNum(Math.round(toDistance(visKm, units)), tag)} ${dist}` : "", icon: <Eye className="size-3.5" aria-hidden="true" /> },
    { key: "pressure", label: t("m.pressure"), value: `${fmtNum(Math.round(c.pressure), tag)} hPa`, icon: <GaugeIcon className="size-3.5" aria-hidden="true" /> },
    // DIE BEWOELKUNG STEHT IM HERO, nicht in einer eigenen Karte darunter (Wunsch des
    // Betreibers, 21.09.2026). Sie fuellt damit auch die Luecke, die ohne Sichtweite blieb:
    // drei Kacheln liessen die letzte ueber zwei Spalten laufen, mit ihr sind es vier.
    {
      key: "clouds",
      label: t("m.cloud"),
      value: Number.isFinite(c.cloudCover) ? fmtPercent(c.cloudCover, tag) : "",
      icon: <Cloud className="size-3.5" aria-hidden="true" />,
    },
  ].filter((m) => m.value !== "");

  return (
    <div className="space-y-3 sm:space-y-4">
      {/* DERSELBE HERO WIE AUF DER ORTSSEITE (§43). Was hier frueher stand, war eine
          Glaskarte mit Ueberschrift, Symbol, Temperatur und einem Raster aus bis zu sieben
          Kacheln — dieselbe Information, aber in einer anderen Formensprache als die
          Ortsseite. Genau das nennt §43 "zwei verschiedene Apps".

          WAS DABEI WEGFAELLT, und das ist eine Abwaegung, keine Auslassung: die Kacheln
          trugen je eine eigene VISUALISIERUNG (Kompass fuer die Windrichtung, Ring fuer
          Feuchte und Bewoelkung, Sparkline fuer den Luftdruckverlauf, Skala fuer die Sicht).
          Sie sind sorgfaeltig gebaut und sie sind gut. Sie passen aber nicht in eine
          Glasleiste, deren ganzer Zweck es ist, vier Werte auf einen Blick zu geben, ohne die
          erste Ansicht zu ueberladen (§1/§3). Die Werte selbst bleiben alle da; nur ihre
          Bilder nicht. Die Visualisierungen leben in MetricViz weiter und stehen den
          Fachansichten weiter zur Verfuegung. */}
      <WeatherHero
        as="h2"
        // Die Flagge steht auf der Ortsseite vor dem Namen; ohne sie saehen die beiden
        // Flaechen an genau der Stelle verschieden aus, an der §43 sie gleich haben will.
        flag={<Flag code={place.countryCode} className="size-5 shrink-0 rounded-[3px]" />}
        place={[heroCity, placeContext(place)].filter(Boolean).join(", ")}
        placeContext={[regionIfNotCity(place.admin1, heroCity, code), localizedCountry(place.countryCode, code, place.country)].filter(Boolean).join(", ")}
        timeLabel={`${dateStr} · ${timeStr} ${t("lbl.local")}`}
        temperature={fmtTemp(c.temperature, units, false, tag)}
        temperatureUnit={u}
        condition={conditionLabel(info.kind, code)}
        feelsLike={`${t("lbl.feelsLike")} ${fmtTemp(c.apparentTemperature, units, true, tag)}`}
        high={today ? fmtTemp(today.tempMax, units, true, tag) : undefined}
        low={today ? fmtTemp(today.tempMin, units, true, tag) : undefined}
        highLabel={t("chart.high")}
        lowLabel={t("chart.low")}
        weatherCode={c.weatherCode}
        isDay={c.isDay}
        rawTemperature={c.temperature}
        windSpeed={c.windSpeed}
        theme={heroTheme}
        hero={heroImage}
        metrics={heroMetrics}
        photoAlt={heroImage.type === "photo" ? [heroCity, localizedCountry(place.countryCode, code, place.country)].filter(Boolean).join(", ") : ""}
        creditLabel={(name, provider) => t("img.photoCredit").replace("{name}", name).replace("{provider}", provider)}
      >
        {/* Die Sonnen-Restzeit und die Modell-Pille sind Zusaetze der Uebersicht, die die
            Ortsseite nicht hat — sie stehen im Hero unter den Metriken. */}
        {(sunNext || confidence !== "unknown") && (
          <div className="@container flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs">
            {sunNext && (
              <span className="inline-flex items-center gap-1.5 opacity-80" suppressHydrationWarning>
                <sunNext.Icon className="size-3.5 shrink-0" aria-hidden="true" />
                <span className="tnum">{sunNext.label} · {sunNext.dur}</span>
              </span>
            )}
            {confidence !== "unknown" && (
              // Einzeilig war die Pille bis zu 315 px breit (vi; sv 296, de 294), die Zeile auf
              // einem 360-px-Telefon hat 286 — einzeilig brach sie MITTEN im Ausdruck um
              // ("… · Mittlere" / "Zuverlässigkeit"). Deshalb: unter 24rem Zeilenbreite stehen
              // Titel und Stufe untereinander, ohne Trennpunkt; darueber einzeilig, und bricht
              // sie dort doch, dann am Trennpunkt (der sitzt im Negativrand der Stufe und wird
              // am Zeilenanfang von overflow-x-clip abgeschnitten).
              <div
                className={`inline-flex max-w-full items-start gap-1.5 rounded-[11px] px-2 py-0.5 text-[11px] font-semibold ${confCls}`}
                title={t("conf.modelAgreement")}
              >
                <span className="flex h-[1lh] shrink-0 items-center" aria-hidden="true">
                  <span className="size-1.5 rounded-full bg-current" />
                </span>
                <span className="flex min-w-0 flex-wrap gap-x-[0.9em] overflow-x-clip @max-sm:flex-col">
                  <span>{t("conf.modelAgreement")}</span>
                  <span className="-ms-[0.9em] flex @max-sm:ms-0">
                    <span className="w-[0.9em] shrink-0 text-center @max-sm:hidden" aria-hidden="true">
                      ·
                    </span>
                    <span>{t(confidenceLabelKey(confidence))}</span>
                  </span>
                </span>
              </div>
            )}
          </div>
        )}
      </WeatherHero>

    </div>
  );
}
