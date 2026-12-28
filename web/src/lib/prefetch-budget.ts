/** Shared by all navigation surfaces so hovering menus cannot fan out requests. */
export class PrefetchBudget {
  private targets = new Map<string, number>();
  private requests: number[] = [];

  take(href: string, now = Date.now()): boolean {
    if (!href.startsWith("/") || href.startsWith("//") || /[\\\s]/.test(href)) return false;
    this.requests = this.requests.filter(at => now - at < 60_000);
    for (const [target, at] of this.targets) if (now - at >= 60_000) this.targets.delete(target);
    if (this.targets.has(href) || this.requests.length >= 4 ||
      (this.requests.length > 0 && now - this.requests.at(-1)! < 1_000)) return false;
    this.targets.set(href, now);
    this.requests.push(now);
    return true;
  }

  failed(href: string): void { this.targets.delete(href); }
}
