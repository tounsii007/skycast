import { describe, it, expect } from "vitest";
import { cityDataRobots, cityIndexRobots } from "./robots";

// An administrative seat is notable by status, not by size. GeoNames records NO population for
// 12,048 of them, so a size-driven gate hid every district capital from search even though its
// page carries the same full forecast as any other city.
//
// Order matters here, and getting it wrong is silent: the value score is driven by population, so
// a seat with population 0 lands in its lowest tier and gets dropped BEFORE any later check can
// rescue it. That is exactly what happened on the first attempt — the pages stayed noindex and
// nothing failed. These tests pin the order.

const seat = { pop: 0, shadowed: false, slug: "ash-shihr", featureCode: "PPLA2" };

describe("administrative seats survive the value gate", () => {
  it("indexes a seat with no population at all", () => {
    expect(cityIndexRobots(seat)).toBeUndefined(); // undefined = indexable
  });

  it("indexes every seat rank", () => {
    for (const code of ["PPLC", "PPLA", "PPLA2", "PPLA3"]) {
      expect(cityIndexRobots({ ...seat, featureCode: code }), code).toBeUndefined();
    }
  });

  it("still drops an ordinary place with no population", () => {
    expect(cityIndexRobots({ ...seat, featureCode: "PPL" })).toEqual({ index: false, follow: true });
    expect(cityIndexRobots({ ...seat, featureCode: undefined })).toEqual({ index: false, follow: true });
  });

  it("never overrides the shadow rule", () => {
    expect(cityIndexRobots({ ...seat, shadowed: true })).toEqual({ index: false, follow: true });
  });

  it("still respects the data gate — a seat whose forecast failed stays out", () => {
    expect(cityDataRobots(seat, false)).toEqual({ index: false, follow: true });
    expect(cityDataRobots(seat, true)).toBeUndefined();
  });

  it("leaves a normal city untouched", () => {
    expect(cityIndexRobots({ pop: 500_000, shadowed: false, slug: "berlin" })).toBeUndefined();
    expect(cityIndexRobots({ pop: 5, shadowed: false, slug: "hamlet" })).toEqual({ index: false, follow: true });
  });
});
