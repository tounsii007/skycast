import type { Warn } from "./types";

/** A successful feed index is not proof that all linked warnings were checked. */
export class WarningSourceError extends Error {
  constructor(
    public readonly status: "partial" | "unavailable" | "unsupported",
    public readonly warnings: Warn[] = [],
  ) {
    super(`warnings_${status}`);
    this.name = "WarningSourceError";
  }
}
