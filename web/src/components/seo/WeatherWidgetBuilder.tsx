"use client";

import { useEffect, useRef, useState } from "react";
import { LOCALES } from "@/lib/i18n";
import { forecastDayCountLabel } from "@/lib/forecast-availability";
import type { WidgetCopy } from "@/lib/seo/widget-locales";

/**
 * Builder for the embeddable weather widget (/embed/weather, lib/embed/weather-widget.ts): pick a
 * city, language, unit, theme and number of days, see the live widget, copy the <iframe> snippet.
 *
 * The city is a Weathervio city path. Pasting the full URL of any city page works too — that is the
 * easiest way to reach the millions of places the example list cannot hold.
 */

export interface BuilderCity {
  label: string;
  /** "germany/berlin" — the part after /weather/. */
  place: string;
}

/** Accepts "germany/berlin", "/weather/germany/berlin" or a full weathervio.com city URL (any
 *  language prefix, any /hourly or /14-days suffix). Returns null for anything else. */
export function placeFromInput(input: string): string | null {
  let s = input.trim().toLowerCase();
  if (!s) return null;
  const isUrl = /^[a-z][a-z0-9+.-]*:|^\/\//i.test(s);
  if (isUrl) {
    try {
      const url = new URL(s);
      if (!/^https?:$/.test(url.protocol) || !["weathervio.com", "www.weathervio.com"].includes(url.hostname) || url.username || url.password) return null;
      s = url.pathname;
    } catch { return null; }
  }
  const path = s.split(/[?#]/)[0];
  const parts = path.replace(/^\/+|\/+$/g, "").split("/");
  const prefix = parts[0] === "weather" ? 1
    : parts[1] === "weather" && LOCALES.some(l => l.code.toLowerCase() === parts[0]) ? 2 : 0;
  if (!prefix && (isUrl || (path.startsWith("/") && parts[1] === "weather"))) return null;
  const rest = parts.slice(prefix);
  const tail = new Set(["hourly", "tomorrow", "weekend", "14-days"]);
  while (rest.length > 2 && tail.has(rest[rest.length - 1])) rest.pop();
  if (rest.length < 2 || rest.length > 3) return null;
  return rest.every((p) => /^[a-z0-9-]{1,80}$/.test(p)) ? rest.join("/") : null;
}

export function embedSrc(o: { place: string; lang: string; unit: string; theme: string; days: number }, origin = "https://weathervio.com"): string {
  const q = new URLSearchParams({ place: o.place, lang: o.lang, unit: o.unit, theme: o.theme, days: String(o.days) });
  return `${origin}/embed/weather?${q.toString()}`;
}

export function iframeSnippet(src: string, height: number, title: string): string {
  const attr = (value: string) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  return `<iframe src="${attr(src)}" width="320" height="${height}" style="border:0;max-width:100%" loading="lazy" title="${attr(title)}"></iframe>`;
}

const HEIGHT_BY_DAYS = [120, 190, 190, 190, 190, 190];

export function WeatherWidgetBuilder({ cities, langs, uiLang, labels }: { cities: BuilderCity[]; /** Language codes the widget renders natively. */ langs: string[]; uiLang: string; labels: WidgetCopy }) {
  const [input, setInput] = useState(cities[0]?.place ?? "");
  const [lang, setLang] = useState(langs.includes(uiLang) ? uiLang : "en");
  const [unit, setUnit] = useState("c");
  const [theme, setTheme] = useState("light");
  const [days, setDays] = useState(3);
  const [confirmation, setConfirmation] = useState<{ snippet: string } | null>(null);
  const codeField = useRef<HTMLTextAreaElement>(null);

  const place = placeFromInput(input);
  const src = place ? embedSrc({ place, lang, unit, theme, days }) : null;
  const height = HEIGHT_BY_DAYS[days] ?? 190;
  // Ohne useMemo: der React-Compiler konnte die Memoisierung nicht erhalten (die Abhaengigkeit
  // `place` entsteht im Render) und meldete sie als Fehler. Gespart wird hier ohnehin nichts -
  // es ist ein `find` ueber die Handvoll Staedte, die der Baukasten anbietet.
  const title = cities.find((c) => c.place === place)?.label ?? place;
  const snippet = src ? iframeSnippet(src, height, `${title} · ${labels.title} · Weathervio`) : "";
  const copied = confirmation?.snippet === snippet;
  // The preview frames the same-origin route, so it also works on localhost and staging.
  const previewSrc = place ? embedSrc({ place, lang, unit, theme, days }, "") : null;

  useEffect(() => {
    if (!confirmation) return;
    const timer = setTimeout(() => setConfirmation(null), 2000);
    return () => clearTimeout(timer);
  }, [confirmation]);

  const copy = async () => {
    if (!snippet) return;
    try {
      await navigator.clipboard.writeText(snippet);
      setConfirmation({ snippet });
    } catch {
      setConfirmation(null);
      codeField.current?.focus();
      codeField.current?.select();
    }
  };

  const field = "w-full rounded-xl bg-veil px-3 py-2 text-sm text-ink ring-1 ring-veil-strong focus:outline-none focus:ring-2 focus:ring-sky-400";

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="glass space-y-3 rounded-3xl p-5">
        <label className="block space-y-1 text-sm">
          <span className="text-ink-soft">{labels.city}</span>
          <input dir="ltr" className={field} list="widget-cities" value={input} onChange={(e) => setInput(e.target.value)} placeholder="germany/berlin" spellCheck={false} />
          <datalist id="widget-cities">
            {cities.map((c) => (
              <option key={c.place} value={c.place}>
                {c.label}
              </option>
            ))}
          </datalist>
          {!place && <span className="block text-xs text-rose-300">{labels.invalid}</span>}
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className="block space-y-1 text-sm">
            <span className="text-ink-soft">{labels.language}</span>
            <select className={field} value={lang} onChange={(e) => setLang(e.target.value)}>
              {langs.map((code) => (
                <option key={code} value={code}>
                  {LOCALES.find((l) => l.code === code)?.name ?? code}
                </option>
              ))}
            </select>
          </label>
          <label className="block space-y-1 text-sm">
            <span className="text-ink-soft">{labels.days}</span>
            <select className={field} value={days} onChange={(e) => setDays(Number(e.target.value))}>
              {[0, 1, 2, 3, 4, 5].map((n) => (
                <option key={n} value={n}>
                  {n === 0 ? labels.current : forecastDayCountLabel(n, uiLang)}
                </option>
              ))}
            </select>
          </label>
          <label className="block space-y-1 text-sm">
            <span className="text-ink-soft">°C / °F</span>
            <select className={field} value={unit} onChange={(e) => setUnit(e.target.value)}>
              <option value="c">°C</option>
              <option value="f">°F</option>
            </select>
          </label>
          <label className="block space-y-1 text-sm">
            <span className="text-ink-soft">{labels.theme}</span>
            <select className={field} value={theme} onChange={(e) => setTheme(e.target.value)}>
              <option value="light">{labels.light}</option>
              <option value="dark">{labels.dark}</option>
            </select>
          </label>
        </div>
        <label className="block space-y-1 text-sm">
          <span className="text-ink-soft">{labels.code}</span>
          <textarea dir="ltr" ref={codeField} className={`${field} h-28 font-mono text-xs`} readOnly value={snippet} onFocus={(e) => e.currentTarget.select()} />
        </label>
        <button
          type="button"
          onClick={copy}
          disabled={!snippet}
          className="rounded-xl bg-sky-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-sky-400 disabled:opacity-50"
        >
          {copied ? labels.copied : labels.copy}
        </button>
      </div>
      <div className="glass flex flex-col items-center justify-center gap-2 rounded-3xl p-5">
        <span className="self-start text-sm text-ink-soft">{labels.preview}</span>
        {previewSrc ? (
          <iframe key={previewSrc} src={previewSrc} width={320} height={height} style={{ border: 0, maxWidth: "100%" }} title={labels.preview} loading="lazy" />
        ) : (
          <div className="text-sm text-ink-soft">—</div>
        )}
      </div>
    </div>
  );
}
