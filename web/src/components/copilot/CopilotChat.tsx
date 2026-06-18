"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowUp, Check, Copy, RotateCw, Sparkles, Square, Timer } from "lucide-react";
import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useForecastData } from "@/lib/forecast-context";
import { useLocation } from "@/lib/location-context";
import { useLocale } from "@/lib/i18n";
import { useAirQuality } from "@/lib/hooks";
import { answer, summarize, type CopilotContext } from "@/lib/copilot-engine";
import { streamCopilot, type CopilotStatus, type CopilotTurn } from "@/lib/copilot-client";

interface Msg {
  id: number;
  role: "user" | "assistant";
  text: string;
  thinking?: boolean;
  /** How an assistant answer was produced — drives the inline fallback notice. */
  status?: CopilotStatus;
  /** The user question that produced this assistant answer, so it can be retried. */
  query?: string;
}

const PROMPT_KEYS = [
  "prompt.rain",
  "prompt.wear",
  "prompt.hike",
  "prompt.air",
  "prompt.uv",
  "prompt.week",
];

// Coarse touch detection — used to skip mount-focus on touch devices (where it
// would pop the on-screen keyboard) and to size the auto-growing composer.
const isTouch = () =>
  typeof window !== "undefined" &&
  window.matchMedia?.("(pointer: coarse)").matches === true;

const MAX_COMPOSER_PX = 140;

// Upper bound on how long the composer stays locked after an all-providers
// rate-limit. Provider cooldowns can be very long (a daily token cap can report
// 900s+); locking input for 15 minutes is worse UX than letting the user retry.
// We cap the visible countdown here: when it elapses the composer re-enables, and
// if the limit still holds the next send simply starts a fresh (capped) countdown.
const MAX_COOLDOWN_S = 60;

/** Strings a message bubble needs, resolved once in the parent so the memoized
 *  bubble stays referentially stable across countdown ticks / sibling updates. */
interface BubbleLabels {
  fallback: string;
  retry: string;
  copy: string;
  thinking: string;
}

/** Render an assistant answer: **bold** spans become real `<strong>` (as React
 *  nodes — never raw HTML, so no injection risk) and newlines are preserved.
 *  Keeps weather answers scannable (e.g. a bolded "**22 °C**"). */
function RichText({ text }: { text: string }) {
  const segments = text.split(/(\*\*[^*\n]+\*\*)/g);
  return (
    <span className="whitespace-pre-wrap break-words">
      {segments.map((s, i) =>
        s.length > 4 && s.startsWith("**") && s.endsWith("**") ? (
          <strong key={i} className="font-semibold text-ink">
            {s.slice(2, -2)}
          </strong>
        ) : (
          s
        ),
      )}
    </span>
  );
}

function ThinkingDots({ label, reduceMotion }: { label: string; reduceMotion: boolean }) {
  return (
    <span className="flex items-center gap-1 py-1">
      <span className="sr-only">{label}</span>
      {[0, 1, 2].map((i) =>
        reduceMotion ? (
          <span key={i} className="size-1.5 rounded-full bg-ink-dim opacity-70" />
        ) : (
          <motion.span
            key={i}
            className="size-1.5 rounded-full bg-ink-dim"
            animate={{ opacity: [0.3, 1, 0.3] }}
            transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}
          />
        ),
      )}
    </span>
  );
}

/** A single chat bubble. Memoized so a countdown tick or a new sibling message
 *  doesn't re-render (and re-animate) every existing bubble — only the bubble
 *  whose own `msg`/`copied` actually changed re-renders. All callbacks + labels
 *  passed in are referentially stable (see the parent). */
const MessageBubble = memo(function MessageBubble({
  msg,
  reduceMotion,
  copied,
  labels,
  onRetry,
  onCopy,
}: {
  msg: Msg;
  reduceMotion: boolean;
  copied: boolean;
  labels: BubbleLabels;
  onRetry: (q: string) => void;
  onCopy: (id: number, text: string) => void;
}) {
  const m = msg;
  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 8 }}
      animate={reduceMotion ? false : { opacity: 1, y: 0 }}
      className={`flex gap-3 ${m.role === "user" ? "flex-row-reverse" : ""}`}
    >
      {m.role === "assistant" && (
        <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-xl bg-accent/20 text-accent">
          <Sparkles className="size-4" />
        </span>
      )}
      <div
        className={`group relative max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
          m.role === "user" ? "bg-brand/20 text-ink" : "bg-white/[0.05] text-ink-soft"
        }`}
      >
        {m.thinking ? (
          <ThinkingDots label={labels.thinking} reduceMotion={reduceMotion} />
        ) : (
          <RichText text={m.text} />
        )}
        {m.role === "assistant" && !m.thinking && m.status && m.status !== "online" && (
          <div className="mt-2 flex items-center gap-2 border-t border-border/60 pt-2 text-[11px] text-ink-dim">
            <span>{labels.fallback}</span>
            {m.query && (
              <button
                type="button"
                onClick={() => onRetry(m.query!)}
                className="inline-flex items-center gap-1 rounded-lg px-1.5 py-0.5 text-brand transition hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50"
              >
                <RotateCw className="size-3" /> {labels.retry}
              </button>
            )}
          </div>
        )}
        {m.role === "assistant" && !m.thinking && m.text && (
          <button
            type="button"
            aria-label={labels.copy}
            onClick={() => onCopy(m.id, m.text)}
            className="absolute -top-2.5 end-1 grid size-6 place-items-center rounded-lg bg-bg-soft/90 text-ink-dim opacity-0 shadow-lg transition hover:text-ink focus-visible:opacity-100 group-hover:opacity-100"
          >
            {copied ? <Check className="size-3.5 text-good" /> : <Copy className="size-3.5" />}
          </button>
        )}
      </div>
    </motion.div>
  );
});

export function CopilotChat({ initialQuery }: { initialQuery?: string }) {
  const { forecast } = useForecastData();
  const { place, units } = useLocation();
  const { t, code } = useLocale();
  const { data: air } = useAirQuality(place.latitude, place.longitude);
  const reduceMotion = useReducedMotion() ?? false;

  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  // Live connection status shown by the header pill (online / degraded / offline).
  const [status, setStatus] = useState<CopilotStatus>("online");
  const idRef = useRef(0);
  const scrollRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const askedInitial = useRef(false);
  const abortRef = useRef<AbortController | null>(null);
  const [copiedId, setCopiedId] = useState<number | null>(null);

  // Rate-limit cooldown: when EVERY provider is rate-limited the server returns
  // 429 + retry-after. We then disable the composer and count down until the
  // soonest provider frees up, then re-enable. forceTick re-renders the countdown
  // (cheap — the message bubbles are memoized so they don't re-render with it).
  const [cooldownUntil, setCooldownUntil] = useState<number | null>(null);
  // The remaining seconds live in STATE (recomputed by the interval), so render
  // stays pure — no Date.now() read during render. The interval re-derives it each
  // tick and re-enables the composer the moment it hits zero.
  const [cooldownLeft, setCooldownLeft] = useState(0);
  useEffect(() => {
    if (cooldownUntil == null) return;
    const id = setInterval(() => {
      const left = Math.max(0, Math.ceil((cooldownUntil - Date.now()) / 1000));
      setCooldownLeft(left);
      if (left <= 0) {
        setCooldownUntil(null);
        setStatus("online"); // providers freed up — composer is usable again
      }
    }, 500);
    return () => clearInterval(id);
  }, [cooldownUntil]);
  const cooldownActive = cooldownLeft > 0;

  const ctx: CopilotContext | null = forecast ? { place, forecast, air, units, lang: code } : null;

  // Context-relevant follow-up prompts (drop ones that don't apply right now).
  const rainSoon =
    !!forecast &&
    forecast.hourly.some((h) => {
      const ms = new Date(h.time).getTime();
      const now = new Date(forecast.current.time).getTime();
      return ms >= now - 3600_000 && ms <= now + 14 * 3600_000 && h.precipitationProbability >= 40;
    });
  const contextKeys = PROMPT_KEYS.filter((k) => {
    if (k === "prompt.air" && !air) return false;
    if (k === "prompt.uv" && (!forecast || forecast.current.uvIndex < 3)) return false;
    if (k === "prompt.rain" && !rainSoon) return false;
    return true;
  });

  // Greeting once forecast is ready — fully localized (engine greeting + summary).
  // Regenerate it when the language changes WHILE it's still the only message, so
  // the opening text follows the picker; never wipe an ongoing conversation.
  useEffect(() => {
    if (ctx && (messages.length === 0 || (messages.length === 1 && messages[0].role === "assistant"))) {
      setMessages([
        {
          id: idRef.current++,
          role: "assistant",
          text: `${answer("hello", ctx)} ${summarize(ctx)}`,
        },
      ]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [forecast, code]);

  // Stick to the bottom on new messages — but ONLY when the user is already near
  // it, so scrolling up to re-read isn't yanked back down by the next chunk.
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const nearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 120;
    if (nearBottom) el.scrollTo({ top: el.scrollHeight, behavior: reduceMotion ? "auto" : "smooth" });
  }, [messages, reduceMotion]);

  // Abort any in-flight request when the chat unmounts.
  useEffect(() => {
    return () => abortRef.current?.abort();
  }, []);

  // Return focus to the composer the moment the cooldown lifts, so a keyboard
  // user can resume typing without hunting for the (now re-enabled) input.
  const wasCooling = useRef(false);
  useEffect(() => {
    if (wasCooling.current && !cooldownActive && !isTouch()) textareaRef.current?.focus();
    wasCooling.current = cooldownActive;
  }, [cooldownActive]);

  const send = (q: string) => {
    const text = q.trim();
    if (!text || !ctx || busy || cooldownActive) return;
    const liveCtx = ctx;
    const history: CopilotTurn[] = messages
      .filter((m) => !m.thinking && m.text)
      .slice(-6)
      .map((m) => ({ role: m.role, text: m.text }));
    const userId = idRef.current++;
    const botId = idRef.current++;
    setMessages((m) => [
      ...m,
      { id: userId, role: "user", text },
      { id: botId, role: "assistant", text: "", thinking: true, query: text },
    ]);
    setInput("");
    setBusy(true);

    // Abort a previous in-flight stream and arm a fresh controller for this one.
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    // Stream the answer from the server-side LLM copilot (any question, any
    // place, any language, grounded, with conversation memory), rendering
    // tokens as they arrive. Falls back to the on-device rule engine if the live
    // assistant is unconfigured or errors. streamCopilot never throws.
    let acc = "";
    streamCopilot(text, liveCtx, history, (chunk) => {
      if (controller.signal.aborted) return;
      acc += chunk;
      setMessages((m) =>
        m.map((msg) => (msg.id === botId ? { ...msg, text: acc, thinking: false } : msg)),
      );
    }, controller.signal)
      .then((res) => {
        // Ignore a result from a superseded/stopped request (a newer send aborts
        // this controller; Stop nulls abortRef) so it can't clobber fresh state.
        if (controller.signal.aborted || abortRef.current !== controller) return;
        // Every provider is rate-limited: don't answer or fall back — start the
        // cooldown countdown (which disables the composer) and drop the pending
        // "thinking" bubble. The user can ask again once it elapses.
        if (res.status === "rate_limited") {
          const wait = Math.min(res.retryAfter ?? 30, MAX_COOLDOWN_S);
          setCooldownUntil(Date.now() + wait * 1000);
          setCooldownLeft(wait); // seed the visible countdown immediately
          setStatus("rate_limited");
          setMessages((m) => m.filter((msg) => msg.id !== botId));
          return;
        }
        // online → live answer. Otherwise fall back to the on-device rule engine
        // and label it: degraded if the engine produced something, offline if not.
        let finalText = res.text;
        let finalStatus: CopilotStatus = res.status;
        if (res.status !== "online") {
          const local = answer(text, liveCtx).trim();
          if (local) {
            finalText = local;
            finalStatus = "degraded";
          } else {
            finalStatus = "offline";
          }
        }
        setStatus(finalStatus);
        setMessages((m) =>
          m.map((msg) =>
            msg.id === botId
              ? { ...msg, text: finalText, thinking: false, status: finalStatus }
              : msg,
          ),
        );
      })
      .finally(() => {
        if (abortRef.current === controller) {
          abortRef.current = null;
          setBusy(false);
        }
      });
  };

  // Stable retry/copy callbacks so the memoized bubbles never re-render just
  // because the parent did. `send` is reached through a ref to stay current.
  const sendRef = useRef(send);
  useEffect(() => {
    sendRef.current = send;
  });
  const onRetry = useCallback((q: string) => sendRef.current(q), []);
  const onCopy = useCallback((id: number, text: string) => {
    navigator.clipboard?.writeText(text).then(() => {
      setCopiedId(id);
      setTimeout(() => setCopiedId((c) => (c === id ? null : c)), 1500);
    });
  }, []);

  // Cancel an in-flight generation. Drops the pending "thinking" bubble but keeps
  // any text already streamed; the .then guard above ignores the late result.
  const stopGenerating = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setBusy(false);
    setMessages((m) => m.filter((msg) => !msg.thinking));
  }, []);

  const labels = useMemo<BubbleLabels>(
    () => ({
      fallback: t("chat.localFallback"),
      retry: t("chat.retry"),
      copy: t("act.copy"),
      thinking: t("chat.thinking"),
    }),
    [t],
  );

  // Auto-ask the query passed from a dashboard suggestion link.
  useEffect(() => {
    if (initialQuery && ctx && !askedInitial.current) {
      askedInitial.current = true;
      setTimeout(() => send(initialQuery), 300);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialQuery, forecast]);

  // Auto-resize the composer to fit its content, up to a max height.
  const resizeComposer = () => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, MAX_COMPOSER_PX)}px`;
  };
  useEffect(resizeComposer, [input]);

  // Focus the composer on mount, but not on touch (avoids popping the keyboard).
  useEffect(() => {
    if (!isTouch()) textareaRef.current?.focus();
  }, []);

  const headerOnline = status === "online";

  return (
    <div className="flex h-[72vh] min-h-[520px] flex-col overflow-hidden rounded-3xl glass-strong">
      <div className="flex items-center gap-3 border-b border-border px-5 py-4">
        <span className="grid size-10 place-items-center rounded-2xl bg-gradient-to-br from-accent to-brand-2 shadow-lg shadow-accent/30">
          <Sparkles className="size-5 text-white" />
        </span>
        <div>
          <div className="font-semibold text-ink">SKYCAST Copilot</div>
          <div className="text-xs text-ink-dim">{t("chat.liveContext")} {place.name} · {t("chat.poweredBy")}</div>
        </div>
        <span
          className={`ms-auto flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium ${
            headerOnline ? "bg-good/12 text-good" : "bg-warn/12 text-warn"
          }`}
        >
          {cooldownActive ? (
            <>
              <Timer className="size-3" aria-hidden />{" "}
              <span className="tnum font-semibold" aria-hidden>{cooldownLeft}s</span>
            </>
          ) : (
            <>
              <span className={`size-1.5 rounded-full ${headerOnline ? "bg-good" : "bg-warn"}`} />{" "}
              {headerOnline ? t("lbl.online") : t("chat.localFallback")}
            </>
          )}
        </span>
      </div>

      <div
        ref={scrollRef}
        role="log"
        aria-live="polite"
        className="flex-1 space-y-4 overflow-y-auto px-5 py-5"
      >
        {messages.map((m) => (
          <MessageBubble
            key={m.id}
            msg={m}
            reduceMotion={reduceMotion}
            copied={copiedId === m.id}
            labels={labels}
            onRetry={onRetry}
            onCopy={onCopy}
          />
        ))}
      </div>

      {(() => {
        // Quick prompts: the full set at the start, then a rotating trio of
        // follow-ups after each answer (hidden while the copilot is thinking).
        const last = messages[messages.length - 1];
        const idle = !last || (last.role === "assistant" && !last.thinking);
        if (!idle || cooldownActive) return null;
        const intro = messages.length <= 1;
        const pool = contextKeys.length >= 3 ? contextKeys : PROMPT_KEYS;
        const start = messages.length % pool.length;
        const keys = intro
          ? PROMPT_KEYS
          : Array.from({ length: 3 }, (_, k) => pool[(start + k) % pool.length]);
        return (
          <div className="flex flex-wrap gap-2 px-5 pb-3">
            {keys.map((k) => (
              <button
                key={k}
                onClick={() => send(t(k))}
                disabled={busy}
                className="rounded-full border border-border bg-white/[0.03] px-3 py-1.5 text-xs text-ink-soft transition hover:border-brand/40 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50 disabled:opacity-40"
              >
                {t(k)}
              </button>
            ))}
          </div>
        );
      })()}

      {cooldownActive && (
        <div
          id="copilot-cooldown"
          role="status"
          aria-live="polite"
          className="mx-3 mb-2 flex items-center justify-center gap-2 rounded-2xl border border-warn/30 bg-warn/10 px-3 py-2 text-xs font-medium text-warn"
        >
          <Timer className="size-4 shrink-0" aria-hidden />
          <span>
            {t("chat.rateLimit")}{" "}
            {/* aria-hidden so the polite live region announces once, not every tick */}
            <span className="tnum font-semibold" aria-hidden>{cooldownLeft}s</span>
          </span>
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
        className="flex items-end gap-2 border-t border-border p-3"
      >
        <textarea
          ref={textareaRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              send(input);
            }
          }}
          rows={1}
          enterKeyHint="send"
          disabled={busy || cooldownActive}
          aria-label={t("chat.input")}
          aria-describedby={cooldownActive ? "copilot-cooldown" : undefined}
          placeholder={cooldownActive ? `${t("chat.rateLimit")} ${cooldownLeft}s` : t("cop.placeholder")}
          className="max-h-[140px] flex-1 resize-none rounded-2xl bg-white/[0.04] px-4 py-3 text-sm leading-relaxed text-ink outline-none placeholder:text-ink-dim focus:bg-white/[0.07] disabled:cursor-not-allowed disabled:opacity-50"
        />
        {busy ? (
          <button
            type="button"
            onClick={stopGenerating}
            aria-label={t("chat.stop")}
            className="grid size-11 shrink-0 place-items-center rounded-2xl bg-white/[0.08] text-ink transition hover:bg-white/[0.14] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50"
          >
            <Square className="size-4" fill="currentColor" strokeWidth={0} />
          </button>
        ) : (
          <button
            type="submit"
            aria-label={cooldownActive ? t("chat.rateLimit") : t("act.send")}
            disabled={!input.trim() || !ctx || cooldownActive}
            className="grid size-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-brand to-brand-2 text-[#06122a] transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50 disabled:opacity-40"
          >
            <ArrowUp className="size-5" strokeWidth={2.5} />
          </button>
        )}
      </form>
    </div>
  );
}
