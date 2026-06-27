import type { CopilotStatus } from "./copilot-client";

// Lightweight per-tab persistence for the copilot conversation, so navigating
// away from /copilot (or a reload) doesn't wipe the chat. Stored in sessionStorage
// (cleared when the tab closes — chat history isn't long-lived PII). Every access
// is defensive: a disabled/quota-full/parse-broken store degrades to an in-memory
// chat rather than throwing.

/** The persisted shape of a chat message — the transient `thinking` placeholder
 *  is never stored. */
export interface StoredMsg {
  id: number;
  role: "user" | "assistant";
  text: string;
  status?: CopilotStatus;
  query?: string;
}

const KEY = "weathervio.copilot.conversation";
// Cap retained turns so a marathon session can't bloat storage; the tail is what
// matters for context + scrollback.
export const MAX_STORED = 40;

function store(): Storage | null {
  try {
    return typeof window !== "undefined" ? window.sessionStorage : null;
  } catch {
    return null; // access can throw in privacy mode / sandboxed iframes
  }
}

function isStoredMsg(x: unknown): x is StoredMsg {
  if (!x || typeof x !== "object") return false;
  const m = x as Record<string, unknown>;
  return (
    typeof m.id === "number" &&
    Number.isFinite(m.id) &&
    (m.role === "user" || m.role === "assistant") &&
    typeof m.text === "string"
  );
}

/** Restore the saved conversation (most recent MAX_STORED), or [] if there is
 *  none / storage is unavailable / the payload is corrupt. Never throws. */
export function loadConversation(): StoredMsg[] {
  const s = store();
  if (!s) return [];
  try {
    const raw = s.getItem(KEY);
    if (!raw) return [];
    const data: unknown = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    return data.filter(isStoredMsg).slice(-MAX_STORED);
  } catch {
    return [];
  }
}

/** Persist the conversation (drops `thinking` placeholders, keeps the last
 *  MAX_STORED). Never throws — a full/disabled store is a no-op. */
export function saveConversation(msgs: Array<StoredMsg & { thinking?: boolean }>): void {
  const s = store();
  if (!s) return;
  try {
    const trimmed = msgs
      .filter((m) => !m.thinking && m.text)
      .slice(-MAX_STORED)
      .map((m) => ({ id: m.id, role: m.role, text: m.text, status: m.status, query: m.query }));
    if (trimmed.length === 0) {
      s.removeItem(KEY);
      return;
    }
    s.setItem(KEY, JSON.stringify(trimmed));
  } catch {
    /* quota exceeded / disabled — non-fatal, chat continues in memory */
  }
}

/** Forget the saved conversation (the "New chat" action). Never throws. */
export function clearConversation(): void {
  const s = store();
  if (!s) return;
  try {
    s.removeItem(KEY);
  } catch {
    /* ignore */
  }
}
