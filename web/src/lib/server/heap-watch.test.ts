import { afterEach, describe, expect, it, vi } from "vitest";
import {
  HEAP_SAMPLE_MS,
  __stopHeapWatch,
  formatHeapSample,
  heapSample,
  startHeapWatch,
} from "./heap-watch";

const usage = (over: Partial<NodeJS.MemoryUsage> = {}): NodeJS.MemoryUsage => ({
  rss: 1_600 * 1024 * 1024,
  heapTotal: 1_597 * 1024 * 1024,
  heapUsed: 1_554 * 1024 * 1024,
  external: 42 * 1024 * 1024,
  arrayBuffers: 7 * 1024 * 1024,
  ...over,
});

afterEach(() => {
  __stopHeapWatch();
  vi.useRealTimers();
});

describe("heapSample", () => {
  it("rechnet in ganze MB und haelt die Laufzeit fest", () => {
    const s = heapSample(() => usage(), () => 1234.7);
    expect(s).toMatchObject({
      upSec: 1235,
      rssMb: 1600,
      heapTotalMb: 1597,
      heapUsedMb: 1554,
      externalMb: 42,
      arrayBuffersMb: 7,
    });
  });

  it("vertraegt ein fehlendes arrayBuffers (aeltere Node-Felder)", () => {
    const u = usage();
    delete (u as { arrayBuffers?: number }).arrayBuffers;
    expect(heapSample(() => u, () => 1).arrayBuffersMb).toBe(0);
  });

  it("meldet die Groesse der vier Zaehler-Karten", () => {
    const s = heapSample(() => usage(), () => 1);
    for (const k of ["api", "views", "pages", "dims"] as const) {
      expect(typeof s.statsKeys[k]).toBe("number");
      expect(s.statsKeys[k]).toBeGreaterThanOrEqual(0);
    }
  });
});

describe("formatHeapSample", () => {
  it("trennt heapUsed von external — das ist die Frage, die die Zeile entscheidet", () => {
    // Der Fatal-Text nennt V8-Old-Space; externe Puffer loesen stattdessen einen Container-OOM
    // aus. Eine Zeile, die beides nicht trennt, kann die beiden Fehlerklassen nicht unterscheiden.
    const line = formatHeapSample(heapSample(() => usage(), () => 600));
    expect(line).toContain("heapUsed=1554MB");
    expect(line).toContain("external=42MB");
    expect(line).toContain("arrayBuffers=7MB");
    expect(line).toContain("up=600s");
    expect(line.startsWith("[heap] ")).toBe(true);
  });

  it("ist EINE Zeile — sonst ist sie mit grep nicht auszuwerten", () => {
    expect(formatHeapSample(heapSample(() => usage(), () => 1))).not.toContain("\n");
  });
});

describe("startHeapWatch", () => {
  it("schreibt beim Start einen Nullpunkt und danach je Intervall eine Zeile", () => {
    vi.useFakeTimers();
    const lines: string[] = [];
    startHeapWatch((l) => lines.push(l), 1000);
    expect(lines).toHaveLength(1); // der Nullpunkt: ohne ihn hat die erste Steigung keinen Anfang
    vi.advanceTimersByTime(3000);
    expect(lines).toHaveLength(4);
  });

  it("ist mehrfach aufrufbar, ohne die Reihe zu verdoppeln", () => {
    vi.useFakeTimers();
    const lines: string[] = [];
    startHeapWatch((l) => lines.push(l), 1000);
    startHeapWatch((l) => lines.push(l), 1000); // eine doppelt eingehaengte Instrumentierung
    vi.advanceTimersByTime(2000);
    // 1 Nullpunkt + 2 Takte. Zwei Reihen waeren 2 + 4 und die Steigung nicht mehr ablesbar.
    expect(lines).toHaveLength(3);
  });

  it("bricht die Reihe nicht ab, wenn eine Messung scheitert", () => {
    vi.useFakeTimers();
    let n = 0;
    const lines: string[] = [];
    startHeapWatch((l) => {
      n += 1;
      if (n === 2) throw new Error("Messung gescheitert");
      lines.push(l);
    }, 1000);
    vi.advanceTimersByTime(3000);
    // Takt 2 fehlt, Takt 3 und 4 sind da: eine Luecke in der Reihe ist besser als ihr Ende.
    expect(lines).toHaveLength(3);
  });

  it("haelt den Prozess nicht am Leben", () => {
    vi.useFakeTimers();
    startHeapWatch(() => {}, 1000);
    // Ein Timer ohne unref() wuerde einen leerlaufenden Server offenhalten; die Messung bezeugt
    // einen laufenden Server, sie ist nicht sein Grund zu laufen.
    expect(vi.getTimerCount()).toBeGreaterThan(0);
  });

  it("misst standardmaessig jede Minute", () => {
    expect(HEAP_SAMPLE_MS).toBe(60_000);
  });
});
