"use client";
import { useState } from "react";
import { Share2, Check } from "lucide-react";

// Native share sheet where available, clipboard fallback elsewhere (desktop).
export function ShareButton({ label, copiedLabel, title }: { label: string; copiedLabel: string; title: string }) {
  const [copied, setCopied] = useState(false);
  const share = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try { await navigator.share({ title, url }); return; } catch { /* user cancelled */ }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch { /* clipboard unavailable */ }
  };
  return (
    <button
      onClick={share}
      className="flex items-center gap-1.5 rounded-full border border-white/8 bg-white/5 px-3.5 py-2 text-xs font-medium text-ink-muted transition hover:bg-white/8 hover:text-ink"
    >
      {copied ? <Check className="h-3.5 w-3.5 text-good" /> : <Share2 className="h-3.5 w-3.5" />}
      {copied ? copiedLabel : label}
    </button>
  );
}
