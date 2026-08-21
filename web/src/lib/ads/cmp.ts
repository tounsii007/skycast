// Knowing when a consent dialog is out of the way — without owning one.
//
// The app no longer ships a consent banner (see components/shell/RootDocument): Google's certified
// CMP is the single source of truth. But one thing still needs to know whether a consent dialog is
// on screen — the ad-block notice, which is also pinned to the bottom and must never stack on top
// of it. It used to read our own banner's localStorage key; that key is gone, so it has to ask the
// CMP instead.
//
// Two APIs, because Google's CMP speaks a different one per region:
//   - __tcfapi  (IAB TCF v2.2) for the EEA/UK/Switzerland GDPR message
//   - __gpp     (IAB Global Privacy Platform) for the US-states message
// A page may have neither — outside every configured region no message is shown at all, and then
// there is nothing to wait for.
//
// "Settled" deliberately means "no dialog will be in the way", NOT "consent was granted". Whether
// the visitor accepted or rejected is Google's business and reaches the ad stack through Consent
// Mode; this module only answers the layout question.

type TcfEventStatus = "tcloaded" | "cmpuishown" | "useractioncomplete";
interface TcData {
  eventStatus?: TcfEventStatus;
  listenerId?: number;
}
type TcfApi = (cmd: string, version: number, cb: (d: TcData, ok: boolean) => void, p?: unknown) => void;

interface GppData {
  eventName?: string;
  data?: unknown;
}
type GppApi = (cmd: string, cb: (d: GppData, ok: boolean) => void, p?: unknown) => void;

interface CmpWindow {
  __tcfapi?: TcfApi;
  __gpp?: GppApi;
}

/** How long to keep looking for a CMP stub before concluding this page has none. Google injects
 *  `__tcfapi` from the loader, so it can appear a beat after our effect runs; 4 s is well past
 *  that and still short enough that an unconfigured region isn't held up noticeably. */
const CMP_GRACE_MS = 4000;
const POLL_MS = 200;

/**
 * Calls `cb` once no consent dialog is (or will be) covering the bottom of the screen:
 * the visitor has answered it, it never opened because a valid choice was stored, or no CMP
 * is present on this page at all. Fires AT MOST once.
 *
 * Returns a cleanup function; call it on unmount.
 */
export function onConsentUiSettled(cb: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const w = window as unknown as CmpWindow;

  let done = false;
  let poll: number | undefined;
  let grace: number | undefined;
  let tcfListenerId: number | undefined;

  const settle = () => {
    if (done) return;
    done = true;
    stopWaiting();
    cb();
  };

  const stopWaiting = () => {
    if (poll != null) window.clearInterval(poll);
    if (grace != null) window.clearTimeout(grace);
    poll = undefined;
    grace = undefined;
    // Detach the TCF listener so a later consent change doesn't keep calling into a dead closure.
    if (tcfListenerId != null && typeof w.__tcfapi === "function") {
      try {
        w.__tcfapi("removeEventListener", 2, () => {}, tcfListenerId);
      } catch {
        /* CMP torn down or mid-reload — nothing to detach. */
      }
      tcfListenerId = undefined;
    }
  };

  // Attach to whichever CMP API exists. Returns true once one was found.
  const attach = (): boolean => {
    if (typeof w.__tcfapi === "function") {
      try {
        w.__tcfapi("addEventListener", 2, (d, ok) => {
          if (!ok || !d) return;
          if (d.listenerId != null) tcfListenerId = d.listenerId;
          // `cmpuishown` = dialog is open right now → keep waiting.
          // `useractioncomplete` = just answered. `tcloaded` = a valid choice already existed,
          // so no dialog opens at all.
          if (d.eventStatus === "useractioncomplete" || d.eventStatus === "tcloaded") settle();
        });
      } catch {
        return false;
      }
      return true;
    }
    if (typeof w.__gpp === "function") {
      try {
        w.__gpp("addEventListener", (d, ok) => {
          if (!ok || !d) return;
          if (d.eventName === "signalStatus" && d.data === "ready") settle();
        });
      } catch {
        return false;
      }
      return true;
    }
    return false;
  };

  if (!attach()) {
    // No CMP stub yet. It may still be injected by the loader, so poll briefly; if the grace
    // window passes with nothing there, this page shows no consent message and we go ahead.
    poll = window.setInterval(() => {
      if (attach() && poll != null) {
        window.clearInterval(poll);
        poll = undefined;
      }
    }, POLL_MS);
    grace = window.setTimeout(settle, CMP_GRACE_MS);
  }

  return stopWaiting;
}
