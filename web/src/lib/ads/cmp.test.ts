// @vitest-environment jsdom
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { onConsentUiSettled } from "./cmp";

type TcfCb = (d: { eventStatus?: string; listenerId?: number }, ok: boolean) => void;
type GppCb = (d: { eventName?: string; data?: unknown }, ok: boolean) => void;

interface W {
  __tcfapi?: unknown;
  __gpp?: unknown;
}
const w = () => window as unknown as W;

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  vi.useRealTimers();
  delete w().__tcfapi;
  delete w().__gpp;
});

describe("onConsentUiSettled — when is the bottom of the screen free?", () => {
  it("waits while the TCF dialog is OPEN, then fires once the visitor answers", () => {
    let emit: TcfCb = () => {};
    w().__tcfapi = (cmd: string, _v: number, cb: TcfCb) => {
      if (cmd === "addEventListener") emit = cb;
    };
    const cb = vi.fn();
    onConsentUiSettled(cb);

    emit({ eventStatus: "cmpuishown", listenerId: 7 }, true);
    expect(cb, "dialog is on screen — must not fire").not.toHaveBeenCalled();

    emit({ eventStatus: "useractioncomplete", listenerId: 7 }, true);
    expect(cb).toHaveBeenCalledTimes(1);
  });

  it("fires on tcloaded — a stored choice means no dialog ever opens", () => {
    let emit: TcfCb = () => {};
    w().__tcfapi = (cmd: string, _v: number, cb: TcfCb) => {
      if (cmd === "addEventListener") emit = cb;
    };
    const cb = vi.fn();
    onConsentUiSettled(cb);
    emit({ eventStatus: "tcloaded", listenerId: 1 }, true);
    expect(cb).toHaveBeenCalledTimes(1);
  });

  it("fires AT MOST once, even if the CMP keeps emitting", () => {
    let emit: TcfCb = () => {};
    w().__tcfapi = (cmd: string, _v: number, cb: TcfCb) => {
      if (cmd === "addEventListener") emit = cb;
    };
    const cb = vi.fn();
    onConsentUiSettled(cb);
    emit({ eventStatus: "tcloaded", listenerId: 1 }, true);
    emit({ eventStatus: "useractioncomplete", listenerId: 1 }, true);
    expect(cb).toHaveBeenCalledTimes(1);
  });

  it("detaches its TCF listener once settled", () => {
    const removed: number[] = [];
    let emit: TcfCb = () => {};
    w().__tcfapi = (cmd: string, _v: number, cb: TcfCb, p?: unknown) => {
      if (cmd === "addEventListener") emit = cb;
      if (cmd === "removeEventListener") removed.push(p as number);
    };
    onConsentUiSettled(vi.fn());
    emit({ eventStatus: "useractioncomplete", listenerId: 42 }, true);
    expect(removed).toEqual([42]);
  });

  it("supports the US-states path via __gpp when there is no TCF api", () => {
    let emit: GppCb = () => {};
    w().__gpp = (cmd: string, cb: GppCb) => {
      if (cmd === "addEventListener") emit = cb;
    };
    const cb = vi.fn();
    onConsentUiSettled(cb);
    emit({ eventName: "somethingElse", data: "ready" }, true);
    expect(cb).not.toHaveBeenCalled();
    emit({ eventName: "signalStatus", data: "ready" }, true);
    expect(cb).toHaveBeenCalledTimes(1);
  });

  it("gives up after the grace window when no CMP exists (unconfigured region)", () => {
    const cb = vi.fn();
    onConsentUiSettled(cb);
    vi.advanceTimersByTime(3999);
    expect(cb, "still inside the grace window").not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(cb).toHaveBeenCalledTimes(1);
  });

  it("picks up a CMP that is injected AFTER the effect ran", () => {
    const cb = vi.fn();
    onConsentUiSettled(cb);
    let emit: TcfCb = () => {};
    w().__tcfapi = (cmd: string, _v: number, c: TcfCb) => {
      if (cmd === "addEventListener") emit = c;
    };
    vi.advanceTimersByTime(400); // poll finds it
    emit({ eventStatus: "useractioncomplete", listenerId: 3 }, true);
    expect(cb).toHaveBeenCalledTimes(1);

    // …and the grace timer must not fire a second time afterwards.
    vi.advanceTimersByTime(10_000);
    expect(cb).toHaveBeenCalledTimes(1);
  });

  it("cleanup stops the grace timer — an unmounted notice never fires", () => {
    const cb = vi.fn();
    const stop = onConsentUiSettled(cb);
    stop();
    vi.advanceTimersByTime(10_000);
    expect(cb).not.toHaveBeenCalled();
  });

  it("ignores callbacks the CMP reports as unsuccessful", () => {
    let emit: TcfCb = () => {};
    w().__tcfapi = (cmd: string, _v: number, cb: TcfCb) => {
      if (cmd === "addEventListener") emit = cb;
    };
    const cb = vi.fn();
    onConsentUiSettled(cb);
    emit({ eventStatus: "useractioncomplete", listenerId: 1 }, false);
    expect(cb).not.toHaveBeenCalled();
  });
});
