"use client";

import { useEffect, useState } from "react";
import { BellRing, Check } from "lucide-react";
import { useLocation } from "@/lib/location-context";
import { useLocale } from "@/lib/i18n";
import { localizedCity } from "@/lib/place-i18n";
import { pushCopy } from "@/lib/push-copy";
import { recoveryCopy } from "@/lib/recovery-copy";
import {
  pushSupported,
  notificationPermission,
  readPushLocation,
  subscribeToPush,
  unsubscribeFromPush,
  type SubscribedLocation,
} from "@/lib/push-client";

const actionClass = "inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-veil-strong px-3 text-xs font-semibold text-ink focus-visible:outline-2 focus-visible:outline-brand disabled:opacity-40";

export function WeatherAlertsOptIn() {
  const { place, resolved, units } = useLocation();
  const { t, code } = useLocale();
  const copy = pushCopy(code);
  const [supported, setSupported] = useState(false);
  const [location, setLocation] = useState<SubscribedLocation | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [denied, setDenied] = useState(false);
  const [statusError, setStatusError] = useState(false);
  const [actionError, setActionError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!pushSupported()) return;
    let active = true;
    const frame = requestAnimationFrame(() => {
      if (!active) return;
      setSupported(true);
      setDenied(notificationPermission() === "denied");
      void readPushLocation().then((value) => {
        if (active) setLocation(value);
      }).catch(() => {
        if (active) setStatusError(true);
      }).finally(() => {
        if (active) setLoading(false);
      });
    });
    return () => {
      active = false;
      cancelAnimationFrame(frame);
    };
  }, [attempt]);

  if (!supported) return null;
  const placeName = localizedCity(place.name, code, place.countryCode);
  const subscribedName = location
    ? localizedCity(location.name || `${location.lat.toFixed(2)}, ${location.lon.toFixed(2)}`, code, location.countryCode) : "";
  const canMove = location && resolved && (Math.abs(location.lat - place.latitude) > 1e-4 ||
    Math.abs(location.lon - place.longitude) > 1e-4 || location.countryCode !== place.countryCode.toUpperCase());

  const enable = async () => {
    setBusy(true);
    setActionError(false);
    const r = await subscribeToPush({
      lat: place.latitude,
      lon: place.longitude,
      lang: code,
      units,
      name: place.name,
      countryCode: place.countryCode,
    });
    setBusy(false);
    if (r.status === "subscribed") {
      setLocation(r.location);
      setDenied(false);
    } else if (r.status === "denied") {
      setDenied(true);
    } else {
      setActionError(true);
    }
  };

  const disable = async () => {
    setBusy(true);
    setActionError(false);
    const disabled = await unsubscribeFromPush();
    setBusy(false);
    if (disabled) setLocation(null);
    else setActionError(true);
  };

  return (
    <div className="rounded-3xl glass p-5">
      <div className="flex items-center gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-brand/15 text-brand">
          {location ? <Check className="size-5" aria-hidden="true" /> : <BellRing className="size-5" aria-hidden="true" />}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-ink">{t("push.title")}</p>
          <p className="text-xs text-ink-soft">{denied ? t("push.denied") : `${copy.official} · ${copy.model}`}</p>
          {!loading && !statusError && (
            <p aria-live="polite" className="mt-1 break-words text-sm text-ink">
              {location ? <>{t("push.on")} · <bdi>{subscribedName}</bdi></> : resolved && <bdi>{placeName}</bdi>}
            </p>
          )}
        </div>
      </div>
      {(statusError || actionError) && <p role="alert" className="mt-2 text-sm text-warn">{recoveryCopy(code).fatalBody}</p>}
      <div className="mt-3 flex flex-wrap gap-2" aria-busy={loading || busy}>
        {statusError ? (
          <button type="button" className={actionClass} onClick={() => {
            setStatusError(false);
            setLoading(true);
            setAttempt((value) => value + 1);
          }}>{t("error.retry")}</button>
        ) : location ? (
          <>
            {canMove && <button type="button" className={actionClass} onClick={enable} disabled={busy || denied}>{copy.move} <bdi>{placeName}</bdi></button>}
            <button type="button" className={actionClass} onClick={disable} disabled={busy}>{copy.disable}</button>
          </>
        ) : (
          <button type="button" className={actionClass} onClick={enable} disabled={busy || denied || loading || !resolved}>{t("push.cta")}</button>
        )}
      </div>
    </div>
  );
}
