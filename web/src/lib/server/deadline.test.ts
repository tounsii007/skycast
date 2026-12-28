import { describe, it, expect, vi } from "vitest";
import { withDeadline, withDeadlineOr, DeadlineExceededError, VIEW_DATA_BUDGET_MS } from "./deadline";

/**
 * Die Frist muss genau eine Eigenschaft haben, und es ist die, die ein `AbortSignal` nicht hat:
 * sie schliesst ab, ohne zu wissen, worauf gewartet wird. Siehe den Dateikopf von deadline.ts
 * und src/isr-path-wedge.test.ts fuer den Produktionsbefund, der sie noetig gemacht hat.
 */

const never = <T>() => new Promise<T>(() => {});

describe("withDeadline", () => {
  it("lehnt ab, wenn die Arbeit NIE fertig wird", async () => {
    await expect(withDeadline(never<number>(), 20, "x")).rejects.toBeInstanceOf(DeadlineExceededError);
  });

  it("laesst ein rechtzeitiges Ergebnis unveraendert durch", async () => {
    await expect(withDeadline(Promise.resolve(7), 1000, "x")).resolves.toBe(7);
  });

  it("laesst einen rechtzeitigen Fehler unveraendert durch — nicht als Fristfehler", async () => {
    const boom = new Error("upstream 503");
    await expect(withDeadline(Promise.reject(boom), 1000, "x")).rejects.toBe(boom);
  });

  it("nennt Marke und Frist, damit ein Log die Stelle benennt", async () => {
    const e = (await withDeadline(never(), 5, "places/resolve").catch((x) => x)) as DeadlineExceededError;
    expect(e.label).toBe("places/resolve");
    expect(e.ms).toBe(5);
    expect(e.message).toContain("places/resolve");
  });

  it("markiert die aufgegebene Arbeit als behandelt — sonst nimmt ihre Ablehnung den Render mit", async () => {
    const unhandled = vi.fn();
    process.on("unhandledRejection", unhandled);
    try {
      let reject!: (e: Error) => void;
      const work = new Promise<never>((_, rj) => { reject = rj; });
      await expect(withDeadline(work, 10, "x")).rejects.toBeInstanceOf(DeadlineExceededError);
      reject(new Error("kommt zu spaet")); // die aufgegebene Arbeit scheitert NACH der Frist
      await new Promise((r) => setTimeout(r, 50));
      expect(unhandled).not.toHaveBeenCalled();
    } finally {
      process.off("unhandledRejection", unhandled);
    }
  });

  it("raeumt den Timer auf, wenn die Arbeit zuerst da ist", async () => {
    vi.useFakeTimers();
    try {
      const p = withDeadline(Promise.resolve(1), 60_000, "x");
      await expect(p).resolves.toBe(1);
      expect(vi.getTimerCount()).toBe(0);
    } finally {
      vi.useRealTimers();
    }
  });
});

describe("withDeadlineOr", () => {
  it("liefert den Ersatzwert bei Fristablauf", async () => {
    await expect(withDeadlineOr(never<number[]>(), 20, [], "x")).resolves.toEqual([]);
  });

  it("liefert den Ersatzwert AUCH bei einer Ablehnung — ein Renderpfad darf nicht werfen", async () => {
    await expect(withDeadlineOr(Promise.reject(new Error("503")), 1000, null, "x")).resolves.toBeNull();
  });

  it("lehnt selbst nie ab, also braucht ein eifrig gestartetes Versprechen kein .catch mehr", async () => {
    const p = withDeadlineOr(Promise.reject(new Error("503")), 5, "fallback", "x");
    await new Promise((r) => setTimeout(r, 30)); // ungenutzt stehen lassen …
    await expect(p).resolves.toBe("fallback"); // … und es ist trotzdem sauber
  });
});

describe("VIEW_DATA_BUDGET_MS", () => {
  it("liegt ueber der groessten Einzelfrist und unter der Abnahmegrenze von 20 s", async () => {
    const { SSR_UPSTREAM_SOLE_SOURCE_TIMEOUT_MS } = await import("./upstream");
    expect(VIEW_DATA_BUDGET_MS).toBeGreaterThan(SSR_UPSTREAM_SOLE_SOURCE_TIMEOUT_MS);
    expect(VIEW_DATA_BUDGET_MS).toBeLessThan(20_000);
    // und weit unter proxy_read_timeout 75s, das laut Auftrag NICHT angetastet wird
    expect(VIEW_DATA_BUDGET_MS).toBeLessThan(75_000);
  });
});
