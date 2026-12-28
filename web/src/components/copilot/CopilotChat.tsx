"use client";

import { AnimatePresence, m as motion, useReducedMotion } from "framer-motion";
import { ArrowDown, ArrowUp, Check, Copy, Plus, RotateCw, Sparkles, Square, Timer } from "lucide-react";
import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useForecastData } from "@/lib/forecast-context";
import { useLocation } from "@/lib/location-context";
import { useLocale } from "@/lib/i18n";
import { useAirQuality } from "@/lib/hooks";
import { CardEdge } from "@/components/ui/CardEdge";
import { Tip } from "@/components/ui/chart-tooltip";
import { answer, isOfficialWarningQuestion, summarize, type CopilotContext } from "@/lib/copilot-engine";
import { useOfficialWarnings } from "@/lib/use-official-warnings";
import { orderIntroPrompts } from "@/lib/copilot-prompts";
import { streamCopilot, type CopilotStatus, type CopilotTurn } from "@/lib/copilot-client";
import { clearConversation, loadConversation, saveConversation } from "@/lib/copilot-chat-store";
import { useLocationGate } from "@/lib/location-gate";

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

// A broad pool of suggestion prompts. The chat shows a rotating window of these
// at the intro (so the user keeps seeing fresh ideas), context-filtered below.
const PROMPT_KEYS = [
  "prompt.rain",
  "prompt.wear",
  "prompt.hike",
  "prompt.air",
  "prompt.uv",
  "prompt.week",
  "prompt.umbrella",
  "prompt.tomorrow",
  "prompt.run",
  "prompt.bike",
  "prompt.beach",
  "prompt.sunscreen",
  "prompt.frost",
  "prompt.windy",
  "prompt.warmest",
  "prompt.laundry",
  "prompt.stargaze",
  "prompt.commute",
  "prompt.goldenHour",
  "prompt.thunderEve",
  "prompt.pressureTrend",
  "prompt.blackIce",
  "prompt.groundFrost",
  "prompt.feelsLike",
  "prompt.windShift",
  "prompt.visDrive",
  "prompt.bbq",
  "prompt.jacket",
  "prompt.clearUp",
  "prompt.muggy",
  "prompt.weekTrend",
  "prompt.severeWarn",
  "prompt.drone",
  "prompt.sunTimes",
  "prompt.tempCurve",
  "prompt.outdoorSport",
  "prompt.morningFog",
  "prompt.mountainWind",
  "prompt.kidsSun",
  "prompt.pollen",
  "prompt.rainTiming",
  "prompt.nightCold",
  "prompt.cityWalk",
  "prompt.snowLine",
  "prompt.gusts",
  "prompt.bestDay",
  "prompt.picnic",
  "prompt.waterTemp",
  "prompt.dewPoint",
  "prompt.heatWarn",
  "prompt.airOut",
  "prompt.golf",
  "prompt.photoLight",
  "prompt.allergy",
  "prompt.cloudCover",
  "prompt.weekendOutlook",
  "prompt.drying",
  "prompt.inversion",
  // Geography (leveraging the copilot's place facts) + swimming + time-range —
  // localized across all 30 locales (PROMPT_EXTRA in i18n-extra.ts).
  "prompt.population",
  "prompt.cityElevation",
  "prompt.whichCountry",
  "prompt.cityFacts",
  "prompt.timezoneThere",
  "prompt.pool",
  "prompt.swimOutside",
  "prompt.rainToday",
  "prompt.weekRain",
  "prompt.openWindows",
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

/** The localized opening line (engine greeting + a short current-conditions
 *  summary), shared by the mount greeting and the "New chat" reset. */
function greetingFor(ctx: CopilotContext): string {
  return `${answer("hello", ctx)} ${summarize(ctx)}`;
}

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
        className={`group relative max-w-[88%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed md:max-w-[36rem] ${
          m.role === "user" ? "bg-brand/20 text-ink" : "bg-veil text-ink-soft"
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
            className="absolute -top-2.5 end-1 z-10 grid size-6 place-items-center rounded-lg bg-bg-soft/90 text-ink-dim shadow-lg transition hover:text-ink focus-visible:opacity-100 group-hover:opacity-100 md:opacity-0"
          >
            {copied ? <Check className="size-3.5 text-good" /> : <Copy className="size-3.5" />}
          </button>
        )}
      </div>
    </motion.div>
  );
});

export function CopilotChat({ initialQuery }: { initialQuery?: string }) {
  const { forecast: displayForecast } = useForecastData();
  const forecast = displayForecast?.example ? null : displayForecast;
  const { place, units } = useLocation();
  const { t, code } = useLocale();
  const { data: air } = useAirQuality(place.latitude, place.longitude);
  const warnings = useOfficialWarnings(place, code); // amtliche Warnlage für Warnfragen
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
  // Whether the scroll view is pinned near the bottom — drives the smart
  // auto-scroll and the "jump to latest" affordance.
  const [atBottom, setAtBottom] = useState(true);

  // Rate-limit cooldown: when EVERY provider is rate-limited the server returns
  // 429 + retry-after. We then disable the composer and count down until the
  // soonest provider frees up, then re-enable. forceTick re-renders the countdown
  // (cheap — the message bubbles are memoized so they don't re-render with it).
  const [cooldownUntil, setCooldownUntil] = useState<number | null>(null);
  // The remaining seconds live in STATE (recomputed by the interval), so render
  // stays pure — no Date.now() read during render. The interval re-derives it each
  // tick and re-enables the composer the moment it hits zero.
  const [cooldownLeft, setCooldownLeft] = useState(0);
  // Rotating window of intro suggestion chips (paused while the user hovers/focuses
  // the row so a chip never changes under the pointer).
  const [chipPage, setChipPage] = useState(0);
  const [chipsPaused, setChipsPaused] = useState(false);
  // Never fetch for the San-Francisco placeholder — wait for the real place.
  const deferred = useLocationGate(place.latitude, place.longitude);

  useEffect(() => {
    if (deferred) return;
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
  }, [cooldownUntil, deferred]);
  const cooldownActive = cooldownLeft > 0;

  const ctx: CopilotContext | null = forecast ? { place, forecast, air, warnings, units, lang: code } : null;

  // Context-relevant follow-up prompts (drop ones that don't apply right now).
  const rainSoon =
    !!forecast &&
    forecast.hourly.some((h) => {
      const ms = new Date(h.time).getTime();
      const now = new Date(forecast.current.time).getTime();
      return ms >= now - 3600_000 && ms <= now + 14 * 3600_000 && (h.precipitationProbability ?? 0) >= 40;
    });
  const highUv = !!forecast && forecast.current.uvIndex >= 6;
  // Filtered + priority-ordered prompt pool: drop prompts that don't apply right now,
  // then float the most context-relevant one to the FRONT (umbrella/rain when rain is
  // near, UV when it's high) so the first intro quick-prompt chip is actionable.
  const introPool = useMemo(() => {
    const ck = PROMPT_KEYS.filter((k) => {
      if (k === "prompt.air" && !air) return false;
      if ((k === "prompt.uv" || k === "prompt.sunscreen") && (!forecast || forecast.current.uvIndex < 3)) return false;
      if (k === "prompt.rain" && !rainSoon) return false;
      // Season-sensitive prompts: drop the ones that don't fit so a beach question
      // never shows in a frost and vice-versa.
      if ((k === "prompt.frost" || k === "prompt.groundFrost" || k === "prompt.snowLine") && (!forecast || (forecast.daily[0]?.tempMin ?? 99) > 4)) return false;
      if (k === "prompt.beach" && (!forecast || (forecast.daily[0]?.tempMax ?? 0) < 20)) return false;
      if (k === "prompt.heatWarn" && (!forecast || (forecast.daily[0]?.tempMax ?? 0) < 28)) return false;
      return true;
    });
    return orderIntroPrompts(ck.length >= 6 ? ck : PROMPT_KEYS, { rainSoon, highUv });
  }, [forecast, air, rainSoon, highUv]);

  // Restore the saved conversation once, on mount. Done in an effect (not the
  // initial state) so the SSR markup stays empty and hydration doesn't mismatch;
  // seeds the id counter above any restored id. Runs before the greeting effect
  // below, so a restored chat suppresses the fresh greeting.
  const restored = useRef(false);
  const restoredNonEmpty = useRef(false);
  useEffect(() => {
    const saved = loadConversation();
    if (saved.length) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time restore from sessionStorage on mount (SSR-safe; lazy init would risk a hydration mismatch)
      setMessages(saved);
      idRef.current = saved.reduce((mx, m) => Math.max(mx, m.id), -1) + 1;
      restoredNonEmpty.current = true;
    }
    restored.current = true;
  }, []);

  // Greeting once forecast is ready — fully localized (engine greeting + summary).
  // Regenerate it when the language changes WHILE it's still the only message, so
  // the opening text follows the picker; never wipe an ongoing conversation.
  useEffect(() => {
    // A restored conversation suppresses the fresh greeting: this effect and the
    // restore effect both run on the same mount commit with a stale empty
    // `messages` closure, so guard on the ref the restore set synchronously above.
    if (restoredNonEmpty.current) return;
    if (ctx && (messages.length === 0 || (messages.length === 1 && messages[0].role === "assistant"))) {
      setMessages([{ id: idRef.current++, role: "assistant", text: greetingFor(ctx) }]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [forecast, code]);

  // Persist the conversation per tab so navigating away / reloading doesn't lose
  // it. Skipped before the initial restore and for an empty chat (explicit resets
  // go through clearConversation), so we never clobber the saved history.
  useEffect(() => {
    if (!restored.current || messages.length === 0) return;
    saveConversation(messages);
  }, [messages]);

  // Auto-rotate the suggestion chips through the pool every few seconds — BOTH the
  // intro set and the post-answer follow-ups — so several different questions keep
  // coming up to tap. Paused while hovering/focusing the chips, frozen for reduced
  // motion. (Chips are hidden while the copilot thinks; the counter keeps advancing
  // so the next visible set differs.)
  useEffect(() => {
    if (reduceMotion || chipsPaused) return;
    const id = setInterval(() => setChipPage((p) => p + 1), 5000);
    return () => clearInterval(id);
  }, [reduceMotion, chipsPaused]);

  // Freshen the follow-up suggestions after EVERY answer — so a different set
  // comes up each turn, not only on the idle timer. Bump by the window width so
  // the next visible chips don't repeat the ones the user just saw.
  const answerCount = messages.reduce((n, m) => n + (m.role === "assistant" ? 1 : 0), 0);
  const prevAnswers = useRef(answerCount);
  useEffect(() => {
    if (answerCount > prevAnswers.current) setChipPage((p) => p + 4);
    prevAnswers.current = answerCount;
  }, [answerCount]);

  // Jump to the latest. A NEW message (the user just asked, or a fresh answer
  // arrived) ALWAYS scrolls to the bottom so the reply is in view; a streaming
  // update of the SAME message only follows when the user is already near the
  // bottom, so scrolling up to re-read mid-stream isn't yanked back down.
  const prevMsgCount = useRef(messages.length);
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const isNewMessage = messages.length > prevMsgCount.current;
    prevMsgCount.current = messages.length;
    const nearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 120;
    if (isNewMessage || nearBottom) el.scrollTo({ top: el.scrollHeight, behavior: reduceMotion ? "auto" : "smooth" });
  }, [messages, reduceMotion]);

  const onScroll = () => {
    const el = scrollRef.current;
    if (el) setAtBottom(el.scrollHeight - el.scrollTop - el.clientHeight < 120);
  };
  const scrollToLatest = () => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: reduceMotion ? "auto" : "smooth" });
    setAtBottom(true);
  };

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
    // Amtliche Warnfragen beantwortet die Regel-Engine aus useOfficialWarnings —
    // nie das LLM (es hat keine Warnquelle) und nie aus Regenwahrscheinlichkeit.
    if (isOfficialWarningQuestion(text, code)) {
      const local = answer(text, liveCtx);
      setMessages((m) => m.map((msg) => (msg.id === botId ? { ...msg, text: local, thinking: false, status: "online" as CopilotStatus } : msg)));
      return;
    }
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

  // "New chat": abort anything in flight, forget the saved conversation, and reset
  // to a fresh greeting for the current location.
  const newChat = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    clearConversation();
    setBusy(false);
    setStatus("online");
    setCooldownUntil(null);
    setMessages(ctx ? [{ id: idRef.current++, role: "assistant", text: greetingFor(ctx) }] : []);
    if (!isTouch()) textareaRef.current?.focus();
  };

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
    <div className="relative flex h-[72vh] min-h-[520px] flex-col overflow-hidden rounded-3xl glass-strong">
      <CardEdge variant="aurora" />
      <div className="flex flex-wrap items-center gap-2 border-b border-border px-3 py-3 sm:gap-x-3 sm:px-5 sm:py-4">
        <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-accent to-brand-2 shadow-lg shadow-accent/30 sm:size-10 sm:rounded-2xl">
          <Sparkles className="size-5 text-white" />
        </span>
        <div className="min-w-min flex-1 text-sm font-semibold text-ink sm:text-base">WEATHERVIO Copilot</div>
        <Tip label={t("chat.newChat")} className="shrink-0">
          <button
            type="button"
            onClick={newChat}
            aria-label={t("chat.newChat")}
            className="grid size-7 place-items-center rounded-full border border-border text-ink-dim transition hover:border-brand/40 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50"
          >
            <Plus className="size-4" />
          </button>
        </Tip>
        <span
          className={`flex max-w-full items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium ${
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
        <p data-copilot-context className="basis-full text-xs leading-relaxed text-ink-dim [overflow-wrap:anywhere]">
          {t("chat.liveContext")} <bdi>{place.name}</bdi>{" · "}{t("chat.poweredBy")}
        </p>
      </div>

      <div
        ref={scrollRef}
        role="log"
        aria-live="polite"
        onScroll={onScroll}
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
        // Quick prompts: a rotating window of the pool at the intro (auto-cycled
        // by the effect above so the user keeps seeing fresh ideas), then a
        // rotating trio of follow-ups after each answer. Hidden while thinking /
        // cooling down.
        const last = messages[messages.length - 1];
        const idle = !last || (last.role === "assistant" && !last.thinking);
        if (!idle || cooldownActive) return null;
        const intro = messages.length <= 1;
        const pool = introPool;
        // A rotating window of the pool for BOTH the intro (6 chips) and the
        // post-answer follow-ups (4 chips), auto-cycled by the effect above so the
        // user always has several fresh suggestions to tap.
        const N = intro ? 6 : 4;
        const pages = Math.max(1, Math.ceil(pool.length / N));
        const page = chipPage % pages;
        const keys = pool.slice(page * N, page * N + N);
        const rowKey = `${intro ? "i" : "f"}-${page}`;
        return (
          <div className="px-5 pb-3">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={rowKey}
                className="flex flex-wrap gap-2"
                onMouseEnter={() => setChipsPaused(true)}
                onMouseLeave={() => setChipsPaused(false)}
                onFocusCapture={() => setChipsPaused(true)}
                onBlurCapture={() => setChipsPaused(false)}
                initial={reduceMotion ? false : { opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduceMotion ? { opacity: 1 } : { opacity: 0, y: -4 }}
                transition={{ duration: 0.25, ease: [0.2, 0.8, 0.2, 1] }}
              >
                {keys.map((k) => (
                  <button
                    key={k}
                    onClick={() => send(t(k))}
                    disabled={busy}
                    className="rounded-full border border-border bg-veil px-3 py-1.5 text-xs text-ink-soft transition hover:border-brand/40 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50 disabled:opacity-40"
                  >
                    {t(k)}
                  </button>
                ))}
              </motion.div>
            </AnimatePresence>
          </div>
        );
      })()}

      {!atBottom && messages.length > 1 && (
        <Tip label={t("chat.scrollLatest")} className="absolute bottom-[4.75rem] end-4 z-10">
          <button
            type="button"
            onClick={scrollToLatest}
            aria-label={t("chat.scrollLatest")}
            className="grid size-9 place-items-center rounded-full border border-border bg-bg-soft/90 text-ink-dim shadow-lg backdrop-blur transition hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50"
          >
            <ArrowDown className="size-4" />
          </button>
        </Tip>
      )}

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
          className="max-h-[140px] flex-1 resize-none rounded-2xl bg-veil px-4 py-3 text-sm leading-relaxed text-ink outline-none placeholder:text-ink-dim focus:bg-veil disabled:cursor-not-allowed disabled:opacity-50"
        />
        {busy ? (
          <button
            type="button"
            onClick={stopGenerating}
            aria-label={t("chat.stop")}
            className="grid size-11 shrink-0 place-items-center rounded-2xl bg-veil text-ink transition hover:bg-white/[0.14] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50"
          >
            <Square className="size-4" fill="currentColor" strokeWidth={0} />
          </button>
        ) : (
          <button
            type="submit"
            aria-label={cooldownActive ? t("chat.rateLimit") : t("act.send")}
            disabled={!input.trim() || !ctx || cooldownActive}
            className="grid size-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-brand to-brand-2 text-on-brand transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50 disabled:opacity-40"
          >
            <ArrowUp className="size-5" strokeWidth={2.5} />
          </button>
        )}
      </form>
    </div>
  );
}
