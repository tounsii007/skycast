// @vitest-environment jsdom
import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { OfflineNotice } from "./OfflineNotice";
import {LOCALES} from '@/lib/i18n';
import {recoveryCopy} from '@/lib/recovery-copy';
const language=vi.hoisted(()=>({code:'de'}));
vi.mock("@/lib/i18n", async importOriginal => ({ ...await importOriginal<typeof import('@/lib/i18n')>(), useLocale: () => ({ code: language.code }) }));
afterEach(() => { cleanup(); vi.restoreAllMocks(); language.code='de'; });
it("announces a network loss and clears the notice for an online live document", () => {
  let online = true;
  vi.spyOn(navigator, "onLine", "get").mockImplementation(() => online);
  vi.spyOn(performance, "getEntriesByType").mockReturnValue([]);
  render(<OfflineNotice />);
  expect(screen.queryByRole("status")).toBeNull();
  act(() => { online = false; window.dispatchEvent(new Event("offline")); });
  expect(screen.getByRole("status")).toHaveTextContent("Wetterwerte können veraltet sein");
  act(() => { online = true; window.dispatchEvent(new Event("online")); });
  expect(screen.queryByRole("status")).toBeNull();
});
it("keeps a saved document labelled even when the device has reconnected", () => {
  vi.spyOn(navigator, "onLine", "get").mockReturnValue(true);
  vi.spyOn(performance, "getEntriesByType").mockReturnValue([{ serverTiming: [{ name: "wv-offline" }] } as unknown as PerformanceEntry]);
  render(<OfflineNotice />);
  expect(screen.getByRole("status")).toHaveTextContent("Gespeicherte Ansicht");
});
it.each(LOCALES.map(l=>l.code))('%s announces offline storage in the selected language',code=>{
  language.code=code;
  vi.spyOn(navigator,'onLine','get').mockReturnValue(false);
  render(<OfflineNotice/>);
  expect(screen.getByRole('status')).toHaveAttribute('lang',code.split('-')[0]);
  expect(screen.getByRole('status')).toHaveTextContent(recoveryCopy(code).offlineBody);
  expect(screen.getByRole('button')).toHaveAccessibleName(recoveryCopy(code).reload);
});
