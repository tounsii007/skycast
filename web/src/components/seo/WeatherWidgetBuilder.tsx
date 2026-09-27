"use client";

import { useState } from "react";
import { LOCALES } from "@/lib/i18n";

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
  s = s.replace(/^https?:\/\/(www\.)?weathervio\.com/, "");
  s = s.split(/[?#]/)[0].replace(/^\/+|\/+$/g, "");
  const parts = s.split("/");
  const at = parts.indexOf("weather");
  const rest = at >= 0 ? parts.slice(at + 1) : parts;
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
  return `<iframe src="${src.replace(/&/g, "&amp;")}" width="320" height="${height}" style="border:0;max-width:100%" loading="lazy" title="${title.replace(/"/g, "&quot;")}"></iframe>`;
}

const HEIGHT_BY_DAYS = [120, 190, 190, 190, 190, 190];

export function WeatherWidgetBuilder({ cities, langs }: { cities: BuilderCity[]; /** Language codes the widget renders natively. */ langs: string[] }) {
  const [input, setInput] = useState(cities[0]?.place ?? "");
  const [lang, setLang] = useState("en");
  const [unit, setUnit] = useState("c");
  const [theme, setTheme] = useState("light");
  const [days, setDays] = useState(3);
  const [copied, setCopied] = useState(false);

  const place = placeFromInput(input);
  const src = place ? embedSrc({ place, lang, unit, theme, days }) : null;
  const height = HEIGHT_BY_DAYS[days] ?? 190;
  // Ohne useMemo: der React-Compiler konnte die Memoisierung nicht erhalten (die Abhaengigkeit
  // `place` entsteht im Render) und meldete sie als Fehler. Gespart wird hier ohnehin nichts -
  // es ist ein `find` ueber die Handvoll Staedte, die der Baukasten anbietet.
  const title = cities.find((c) => c.place === place)?.label ?? "Weather";
  const snippet = src ? iframeSnippet(src, height, `${title} weather – Weathervio`) : "";
  // The preview frames the same-origin route, so it also works on localhost and staging.
  const previewSrc = place ? embedSrc({ place, lang, unit, theme, days }, "") : null;

  const copy = async () => {
    if (!snippet) return;
    try {
      await navigator.clipboard.writeText(snippet);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const field = "w-full rounded-xl bg-veil px-3 py-2 text-sm text-ink ring-1 ring-veil-strong focus:outline-none focus:ring-2 focus:ring-sky-400";

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="glass space-y-3 rounded-3xl p-5">
        <label className="block space-y-1 text-sm">
          <span className="text-ink-soft">City (pick one or paste any Weathervio city URL)</span>
          <input className={field} list="widget-cities" value={input} onChange={(e) => setInput(e.target.value)} spellCheck={false} />
          <datalist id="widget-cities">
            {cities.map((c) => (
              <option key={c.place} value={c.place}>
                {c.label}
              </option>
            ))}
          </datalist>
          {!place && <span className="block text-xs text-rose-300">Not a city path — try germany/berlin or a full city page URL.</span>}
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className="block space-y-1 text-sm">
            <span className="text-ink-soft">Language</span>
            <select className={field} value={lang} onChange={(e) => setLang(e.target.value)}>
              {langs.map((code) => (
                <option key={code} value={code}>
                  {LOCALES.find((l) => l.code === code)?.name ?? code}
                </option>
              ))}
            </select>
          </label>
          <label className="block space-y-1 text-sm">
            <span className="text-ink-soft">Days</span>
            <select className={field} value={days} onChange={(e) => setDays(Number(e.target.value))}>
              {[0, 1, 2, 3, 4, 5].map((n) => (
                <option key={n} value={n}>
                  {n === 0 ? "Current only" : `${n} day${n > 1 ? "s" : ""}`}
                </option>
              ))}
            </select>
          </label>
          <label className="block space-y-1 text-sm">
            <span className="text-ink-soft">Unit</span>
            <select className={field} value={unit} onChange={(e) => setUnit(e.target.value)}>
              <option value="c">°C</option>
              <option value="f">°F</option>
            </select>
          </label>
          <label className="block space-y-1 text-sm">
            <span className="text-ink-soft">Theme</span>
            <select className={field} value={theme} onChange={(e) => setTheme(e.target.value)}>
              <option value="light">Light</option>
              <option value="dark">Dark</option>
            </select>
          </label>
        </div>
        <label className="block space-y-1 text-sm">
          <span className="text-ink-soft">Embed code</span>
          <textarea className={`${field} h-28 font-mono text-xs`} readOnly value={snippet} onFocus={(e) => e.currentTarget.select()} />
        </label>
        <button
          type="button"
          onClick={copy}
          disabled={!snippet}
          className="rounded-xl bg-sky-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-sky-400 disabled:opacity-50"
        >
          {copied ? "Copied" : "Copy code"}
        </button>
      </div>
      <div className="glass flex flex-col items-center justify-center gap-2 rounded-3xl p-5">
        <span className="self-start text-sm text-ink-soft">Preview</span>
        {previewSrc ? (
          <iframe key={previewSrc} src={previewSrc} width={320} height={height} style={{ border: 0, maxWidth: "100%" }} title="Widget preview" />
        ) : (
          <div className="text-sm text-ink-soft">—</div>
        )}
      </div>
    </div>
  );
}
