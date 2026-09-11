"use client";

import { useEffect, useState } from "react";
import { BellRing, Check } from "lucide-react";
import { useLocation } from "@/lib/location-context";
import { useLocale } from "@/lib/i18n";
import {
  pushSupported,
  notificationPermission,
  isSubscribed,
  subscribeToPush,
  unsubscribeFromPush,
} from "@/lib/push-client";

/**
 * Opt-in for severe-weather push alerts on the user's active location — a retention
 * lever: a re-engagement notification ("⛈️ Storm warning for Berlin") pulls users
 * back to the app, lifting return visits. Renders NOTHING unless the browser supports
 * Web-Push AND the deployment has provisioned a VAPID key, so it's invisible until
 * push is actually wired (and on iOS Safari, which doesn't support it).
 */
export function WeatherAlertsOptIn() {
  const { place, units } = useLocation();
  const { t, code } = useLocale();
  const [supported, setSupported] = useState(false);
  const [on, setOn] = useState(false);
  const [busy, setBusy] = useState(false);
  const [denied, setDenied] = useState(false);

  useEffect(() => {
    if (!pushSupported()) return;
    let active = true;
    const frame = requestAnimationFrame(() => {
      if (!active) return;
      setSupported(true);
      setDenied(notificationPermission() === "denied");
      void isSubscribed().then((value) => {
        if (active) setOn(value);
      });
    });
    return () => {
      active = false;
      cancelAnimationFrame(frame);
    };
  }, []);

  if (!supported) return null;

  const enable = async () => {
    setBusy(true);
    const r = await subscribeToPush({
      lat: place.latitude,
      lon: place.longitude,
      lang: code,
      units,
      name: place.name,
      countryCode: place.countryCode,
    });
    setBusy(false);
    if (r === "subscribed") {
      setOn(true);
      setDenied(false);
    } else if (r === "denied") {
      setDenied(true);
    }
  };

  const disable = async () => {
    setBusy(true);
    await unsubscribeFromPush();
    setBusy(false);
    setOn(false);
  };

  return (
    <div className="rounded-3xl glass p-4">
      <div className="flex items-center gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-brand/15 text-brand">
          {on ? <Check className="size-5" aria-hidden="true" /> : <BellRing className="size-5" aria-hidden="true" />}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-ink">{t("push.title")}</p>
          <p className="text-xs text-ink-soft">{denied ? t("push.denied") : t("push.body")}</p>
        </div>
        {on ? (
          <button
            type="button"
            onClick={disable}
            disabled={busy}
            className="shrink-0 rounded-full bg-veil-strong px-3 py-1.5 text-xs font-semibold text-ink-soft ring-1 ring-white/10 transition hover:text-ink disabled:opacity-50"
          >
            {t("push.on")}
          </button>
        ) : (
          <button
            type="button"
            onClick={enable}
            disabled={busy || denied}
            className="shrink-0 rounded-full bg-brand px-3 py-1.5 text-xs font-semibold text-on-brand transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50 disabled:opacity-40"
          >
            {t("push.cta")}
          </button>
        )}
      </div>
    </div>
  );
}
