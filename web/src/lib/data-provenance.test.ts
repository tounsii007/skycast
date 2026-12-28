import { describe, expect, it } from "vitest";
import { provenanceFromHeaders } from "./data-provenance";

describe('data provenance', () => {
  it('keeps the original time of a stale response', () => {
    expect(provenanceFromHeaders(new Headers({'x-data-source':'stale','x-data-checked-at':'2026-11-23T07:00:00Z'})))
      .toEqual({status:'stale',checkedAt:'2026-11-23T07:00:00Z'});
  });
  it('does not invent freshness for unmarked or invalid responses', () => {
    expect(provenanceFromHeaders(new Headers())).toBeUndefined();
    expect(provenanceFromHeaders(new Headers({'x-data-checked-at':'invalid'}))).toBeUndefined();
  });

  it("preserves the provider's cooldown on a stale response", () => {
    const checkedAt = "2026-11-23T07:00:00Z";
    expect(provenanceFromHeaders(new Headers({
      "x-data-source": "stale", "x-data-checked-at": checkedAt, "x-upstream-status": "429", "retry-after": "120",
    }))).toEqual({ status: "stale", checkedAt, rateLimitedForMs: 120_000 });
  });
});
