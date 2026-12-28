// @vitest-environment jsdom
import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import type { GeoPlace } from "./types";
const request = vi.hoisted(() => vi.fn());
vi.mock("./warnings", () => ({ fetchOfficialWarningsResult: request }));
vi.mock("./location-gate", () => ({ useLocationGate: () => false }));
import { useOfficialWarnings } from "./use-official-warnings";

afterEach(() => { cleanup(); vi.clearAllMocks(); });
const berlin = { id: 1, name: "Berlin", latitude: 52.52, longitude: 13.4, countryCode: "DE" } as GeoPlace;
it("aborts an old place request and ignores its late completion", async () => {
  let completeOld!: (value: unknown) => void;
  request.mockImplementationOnce(() => new Promise(resolve => { completeOld = resolve; }))
    .mockResolvedValue({ status: "unsupported", warnings: [], checkedAt: null });
  const { result, rerender } = renderHook(({ place }) => useOfficialWarnings(place, "de"), { initialProps: { place: berlin } });
  const oldSignal = request.mock.calls[0][2] as AbortSignal;
  rerender({ place: { ...berlin, id: 2, countryCode: "ZZ" } });
  expect(oldSignal.aborted).toBe(true);
  await waitFor(() => expect(result.current.status).toBe("unsupported"));
  await act(async () => completeOld({ status: "ok", warnings: [], checkedAt: "2026-10-15T10:00:00Z" }));
  expect(result.current.status).toBe("unsupported");
});
it("retries after failure", async () => {
  request.mockResolvedValueOnce({ status: "unavailable", warnings: [], checkedAt: null })
    .mockResolvedValue({ status: "ok", warnings: [], checkedAt: "2026-10-15T10:00:00Z" });
  const { result } = renderHook(() => useOfficialWarnings(berlin, "de"));
  await waitFor(() => expect(result.current.status).toBe("unavailable"));
  act(() => result.current.retry());
  await waitFor(() => expect(result.current.status).toBe("ok"));
  expect(request).toHaveBeenCalledTimes(2);
});

it("keeps the previous warning while refreshing the same place", async () => {
  const warning = { id: "storm" };
  let finishRefresh!: (value: unknown) => void;
  request.mockResolvedValueOnce({ status: "ok", warnings: [warning], checkedAt: "2026-10-15T10:00:00Z" })
    .mockImplementationOnce(() => new Promise(resolve => { finishRefresh = resolve; }));
  const { result } = renderHook(() => useOfficialWarnings(berlin, "de"));
  await waitFor(() => expect(result.current.warnings).toEqual([warning]));
  act(() => result.current.retry());
  expect(result.current.warnings).toEqual([warning]);
  expect(result.current.checkedAt).toBe("2026-10-15T10:00:00Z");
  await act(async () => finishRefresh({ status: "ok", warnings: [], checkedAt: "2026-10-15T10:05:00Z" }));
  expect(result.current.warnings).toEqual([]);
  expect(result.current.checkedAt).toBe("2026-10-15T10:05:00Z");
});
