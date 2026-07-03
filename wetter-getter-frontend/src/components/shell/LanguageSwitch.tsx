"use client";
import { usePathname, useRouter } from "next/navigation";
import { useState, useRef, useEffect } from "react";
import { ChevronDown, Check } from "lucide-react";
import { LOCALE_META, type Locale } from "@/i18n/config";
import { orderedLocales } from "@/i18n/locale-order";
import { useSettings } from "@/components/providers/Settings";
import { Flag, LOCALE_FLAG } from "@/components/ui/Flag";
import { cn } from "@/lib/utils";

export function LanguageSwitch({ locale, compact = false }: { locale: Locale; compact?: boolean }) {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const ref = useRef<HTMLDivElement>(null);
  const { location } = useSettings();
  // Order the list for the visitor's detected country: own language first, then neighbours.
  const list = orderedLocales(location?.cc);

  useEffect(() => {
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  function switchTo(l: Locale) {
    // Remember that the user chose a language explicitly → never auto-switch again.
    try { localStorage.setItem("wg-lang-explicit", "1"); } catch { /* ignore */ }
    const parts = pathname.split("/");
    parts[1] = l; // replace locale segment
    router.push(parts.join("/") || `/${l}`);
    setOpen(false);
  }

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className={cn(
          "flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1.5 text-xs font-medium text-ink transition hover:bg-white/[0.08]",
          compact && "px-2 py-1"
        )}
        aria-label="Language"
      >
        <Flag code={LOCALE_FLAG[locale]} className="text-base" />
        <span className="uppercase">{locale}</span>
        <ChevronDown className={cn("h-3.5 w-3.5 text-ink-muted transition", open && "rotate-180")} />
      </button>
      {open && (
        <div className="glass-solid absolute right-0 z-50 mt-2 max-h-[60vh] w-44 overflow-y-auto overscroll-contain rounded-xl p-1 animate-fade-up">
          {list.map((l) => (
            <button
              key={l}
              onClick={() => switchTo(l)}
              className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm text-ink transition hover:bg-white/5"
            >
              <Flag code={LOCALE_FLAG[l]} className="text-base" />
              <span className="flex-1">{LOCALE_META[l].label}</span>
              {l === locale && <Check className="h-4 w-4 text-cyan" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
