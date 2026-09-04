"use client";

import { useEffect, useMemo, useState } from "react";
import { m as motion } from "framer-motion";
import { ShieldCheck } from "lucide-react";
import { useForecastData } from "@/lib/forecast-context";
import { useLocation } from "@/lib/location-context";
import { useLocale } from "@/lib/i18n";
import { pluralFrom } from "@/lib/plural";
import { fmtNum } from "@/lib/units";
import { useAirQuality } from "@/lib/hooks";
import { deriveAlerts, mergeAlerts, severityColor, type WeatherAlert } from "@/lib/alerts";
import { fetchOfficialWarnings } from "@/lib/warnings";
import { GlassCard, CardLabel } from "@/components/ui/GlassCard";
import { Skeleton } from "@/components/ui/Skeleton";
import { AdUnit } from "@/components/ads";
import { isAdFormatConfigured } from "@/lib/ads/shouldShowAds";
import { usePremium } from "@/lib/ads/usePremium";
import { useLocationGate } from "@/lib/location-gate";

const IS_DEV = process.env.NODE_ENV !== "production";

/**
 * @param adWhenClear When there are no active warnings, fill this slot with an ad
 *   instead of the tall, near-empty "all-clear" card (opt-in per view — used on the
 *   SEO city page, where the severe-weather card sits beside the sunrise arc and is
 *   usually empty). The dashboard leaves it false so its sidebar keeps the
 *   reassuring all-clear and is never double-stacked with ads.
 */
export function AlertsCard({ adWhenClear = false }: { adWhenClear?: boolean } = {}) {
  const { forecast } = useForecastData();
  const { place, units } = useLocation();
  const { t, code, tag } = useLocale();
  const { data: air } = useAirQuality(place.latitude, place.longitude);
  const isPremium = usePremium();

  // Real official government warnings (NWS for the US, Meteoalarm for Europe),
  // merged ahead of the locally-derived advisories.
  const [official, setOfficial] = useState<WeatherAlert[]>([]);
  // Never fetch for the San-Francisco placeholder — wait for the real place.
  const deferred = useLocationGate(place.latitude, place.longitude);

  useEffect(() => {
    if (deferred) return;
    const ctrl = new AbortController();
    // `true`: diese Karte rechnet die abgeleiteten Meldungen selbst (deriveAlerts unten),
    // also braucht die Route den Weg zum Java-Backend gar nicht erst zu gehen.
    fetchOfficialWarnings(place, code, ctrl.signal, true)
      .then(setOfficial)
      .catch(() => setOfficial([]));
    return () => ctrl.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [place.id, code]);

  // Screen-reader announcement for the severe-weather region. We must notify SR
  // users when an official warning appears or escalates — but NOT re-announce on
  // every re-render (forecast numbers tick constantly while the same alerts
  // persist). So we key the announced text off a stable SIGNATURE of the current
  // alert set (each alert's id + severity) and only refresh it when that changes.
  // ZUSAMMENFUEHREN, nicht aneinanderhaengen. Bis v1.24.20 stand hier
  // `[...official, ...deriveAlerts(...)]` — und weil `official` die im Java-Backend
  // BERECHNETEN Meldungen mitbringt, stand dieselbe Lage zweimal in der Karte (live am
  // 31.08.2026: „Gewitter · Rot" englisch mit Abzeichen, darunter „Gewitterwarnung"
  // deutsch). mergeAlerts laesst je Warnart genau einen Eintrag stehen; die Rangfolge
  // steht in lib/alerts.ts.
  //
  // useMemo, weil deriveAlerts die ganze Stundenreihe mehrfach durchlaeuft (Gewitter,
  // Regen, Boeen, Hitze, Kaelte, UV) und die Karte bei jedem Vorhersage-Tick neu
  // rendert. Abhaengig nur von den Daten, nicht von der Renderzahl.
  const alerts = useMemo(
    () => (forecast ? mergeAlerts(official, deriveAlerts(forecast, air, t, units)) : []),
    [forecast, official, air, t, units],
  );

  if (!forecast) {
    return <Skeleton className="h-[200px] rounded-3xl glass" />;
  }

  // Derive the live-region text directly. React leaves an unchanged text node alone,
  // so ordinary forecast ticks do not re-announce the same warning.
  const announce = alerts.length === 0
    ? ""
    : [t("sec.severe") + ":", pluralFrom(tag, alerts.length, t("lbl.activeAlerts"), (n) => fmtNum(n, tag)), "—", alerts[0].title].join(" ");

  if (alerts.length === 0) {
    // No active warnings. On opted-in views (adWhenClear), use this freed slot for
    // an ad instead of a tall, near-empty all-clear card — but ONLY when an ad will
    // really render (live in prod, or the dev placeholder). When ads are off or the
    // user is premium we keep the reassuring all-clear so the slot is never blank.
    // The ad REPLACES the all-clear entirely (no shield-on-top + ad-below stack).
    if (adWhenClear && !isPremium && (IS_DEV || isAdFormatConfigured("rectangle"))) {
      return <AdUnit format="rectangle" visibilityClassName="block" />;
    }
    return (
      // The all-clear used to be a tall centred block — h-full, a 48 px shield and two stacked
      // lines — sitting at the TOP of the sidebar. Measured on /de on 04.09.2026 it was 220 px,
      // and on any calm day (most days) it was the first thing the eye met: a card whose whole
      // message is that there is nothing to say. It is now one row, ~56 px, with the same words
      // and the same shield. Reassurance kept, 164 px returned to the content below it.
      <GlassCard edge="breathe" className="group">
        <CardLabel>{t("sec.severe")}</CardLabel>
        {/* Assertive live region — speaks if a warning clears while focus is
            elsewhere; empty text in the all-clear steady state stays silent. */}
        <div className="sr-only" role="alert" aria-live="assertive">{announce}</div>
        <div className="mt-2 flex items-center gap-2.5">
          <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-good/12">
            <ShieldCheck className="size-4 text-good" />
          </span>
          <div className="min-w-0">
            <div className="text-sm font-medium text-ink">{t("sec.allClear")}</div>
            <div className="truncate text-xs text-ink-dim">{t("lbl.noAlerts")} {place.name}</div>
          </div>
        </div>
      </GlassCard>
    );
  }

  const top = alerts[0];
  // On opted-in views (adWhenClear) the panel sizes to its content — one warning
  // yields a short card instead of stretching to match the tall sunrise arc — so
  // an ad can fill the space freed below (see the wrapper at the return). On the
  // dashboard sidebar (adWhenClear false) it keeps h-full to fill its column.
  const card = (
    <GlassCard
      edge="spin"
      edgeColor={severityColor[top.severity]}
      className={`group flex flex-col${adWhenClear ? "" : " h-full"}`}
      style={{ borderColor: `${severityColor[top.severity]}55` } as React.CSSProperties}
    >
      {/* Labelled landmark wrapping the alert content (GlassCard renders a plain
          div and doesn't forward role/aria-*, so the region lives on this inner
          wrapper) so SR users can navigate straight to the severe-weather panel.
          The notification itself rides a SEPARATE sr-only assertive live region
          carrying a concise summary — one phrase instead of re-reading the whole
          card, and only when the alert set really changes (see `sig`), so
          re-renders don't spam. */}
      <div role="region" aria-label={t("sec.severe")} className="flex h-full flex-col">
        {/* assertive: severe-weather warnings are safety-critical and should
            interrupt. Text changes only on a real alert appearance/escalation. */}
        <div className="sr-only" role="alert" aria-live="assertive">{announce}</div>
        <div className="flex items-center justify-between">
          <CardLabel>{t("sec.severe")}</CardLabel>
          <span
            // `.on-glass` scrim: the badge paints a saturated severity color as
            // small bold text on translucent glass. Bare, the red/orange tiers
            // fall below AA over a bright backdrop (see contrast.test.ts); the
            // near-black per-glyph halo lifts every tier past 4.5:1.
            className="eyebrow on-glass rounded-full px-2 py-0.5 text-[10px] font-semibold"
            style={{ background: `${severityColor[top.severity]}22`, color: severityColor[top.severity] }}
          >
            {/* Pluralized "N active alert(s)" badge. `lbl.activeAlerts` carries the
                CLDR plural forms (one|other, plus few/many/two/zero where the
                language needs them); pluralFrom() selects the grammatical category
                from the raw count, then renders {n} in the locale's native digits. */}
            {pluralFrom(tag, alerts.length, t("lbl.activeAlerts"), (n) => fmtNum(n, tag))}
          </span>
        </div>
        <div className="mt-3 flex flex-col gap-2">
          {alerts.map((a, i) => (
            <motion.div
              key={a.id}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: Math.min(i, 6) * 0.06 }}
              className="rounded-2xl p-3"
              style={{ background: `${severityColor[a.severity]}12` }}
            >
              <div className="flex items-center gap-2">
                <span className="shrink-0 text-base">{a.icon}</span>
                {/* on-glass scrim — same AA guarantee as the badge: the severity
                    hue stays vivid while the dark per-glyph halo keeps the small
                    bold title ≥ 4.5:1 over any glass/heatmap backdrop. min-w-0 +
                    truncate so a long localized title yields to the source badge. */}
                <span className="on-glass min-w-0 truncate text-sm font-semibold" style={{ color: severityColor[a.severity] }}>
                  {a.title}
                </span>
                {/* NUR fuer amtliche Warnungen. Das Abzeichen sagt „eine Behoerde hat
                    gewarnt" — eine selbst berechnete Meldung darf das nicht behaupten.
                    Vorher stand hier bei den Backend-Meldungen die interne Kennung
                    „weathervio-backend" sichtbar in der Karte. 10 px statt 9: die
                    Schriftgroesse lag unter der Lesbarkeitsgrenze der Durchsicht. */}
                {a.source && !a.derived && (
                  <span className="eyebrow ms-auto shrink-0 rounded bg-veil-strong px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-ink-soft">
                    {a.source}
                  </span>
                )}
              </div>
              {/* Clamp the detail to 2 lines. For an OFFICIAL warning `detail` is the
                  affected-area list (a long semicolon-separated zone string, e.g.
                  "San Francisco; North Bay Interior Valleys; …") which, since it paints
                  LATE (after the client warnings fetch resolves post-geolocation), was
                  a big enough late text block to become the desktop LCP candidate.
                  Bounding it to 2 lines keeps every alert-detail element smaller than
                  the hero temperature, so the LCP stays the early hero paint (~2.1 s);
                  the critical warning type + severity live in the title above, and the
                  full area text stays available on hover (title=). Derived advisories
                  are one short sentence, so they are unaffected. */}
              <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-ink-soft" title={a.detail}>{a.detail}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </GlassCard>
  );

  // Opted-in views: keep the panel at its content height and let an ad take the
  // space freed beside the tall sunrise arc (only when an ad will really render —
  // live in prod or the dev placeholder, and never for premium users).
  if (adWhenClear && !isPremium && (IS_DEV || isAdFormatConfigured("rectangle"))) {
    return (
      <div className="flex h-full flex-col gap-4">
        {card}
        <div className="flex-1">
          <AdUnit format="rectangle" visibilityClassName="block" />
        </div>
      </div>
    );
  }
  return card;
}
