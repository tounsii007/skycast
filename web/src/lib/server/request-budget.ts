/** A deadline shared by provider calls, body reads and retry backoff. */
export function boundedEnv(raw: string | undefined, fallback: number, min: number, max: number): number {
  const value = Number(raw?.trim());
  return raw?.trim() && Number.isFinite(value) ? Math.max(min, Math.min(max, Math.round(value))) : fallback;
}

export class RequestBudget {
  private readonly controller = new AbortController();
  private readonly timer: ReturnType<typeof setTimeout>;

  constructor(timeoutMs: number) {
    this.timer = setTimeout(() => this.controller.abort(new DOMException("Request budget exhausted", "TimeoutError")), timeoutMs);
  }

  get signal(): AbortSignal { return this.controller.signal; }

  async run<T>(operation: (signal: AbortSignal) => Promise<T>): Promise<T> {
    this.signal.throwIfAborted();
    let onAbort: () => void = () => {};
    const aborted = new Promise<never>((_, reject) => {
      onAbort = () => reject(this.signal.reason);
      this.signal.addEventListener("abort", onAbort, { once: true });
    });
    try {
      return await Promise.race([operation(this.signal), aborted]);
    } finally {
      this.signal.removeEventListener("abort", onAbort);
    }
  }

  async wait(ms: number): Promise<void> {
    this.signal.throwIfAborted();
    await new Promise<void>((resolve, reject) => {
      const onAbort = () => { clearTimeout(timer); reject(this.signal.reason); };
      const timer = setTimeout(() => { this.signal.removeEventListener("abort", onAbort); resolve(); }, ms);
      this.signal.addEventListener("abort", onAbort, { once: true });
    });
  }

  dispose(): void { clearTimeout(this.timer); }
}

export async function withRequestBudget<T>(timeoutMs: number, operation: (budget: RequestBudget) => Promise<T>): Promise<T> {
  const budget = new RequestBudget(timeoutMs);
  try {
    return await budget.run(() => operation(budget));
  } finally {
    budget.dispose();
  }
}
