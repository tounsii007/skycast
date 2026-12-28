// @vitest-environment jsdom
import { cleanup, render } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import axe from "axe-core";
import { AirportRunways } from "./AirportRunways";

afterEach(cleanup);
it("exposes airport facts as valid definition terms and values", async () => {
  const { container } = render(<AirportRunways lang="de" iata="ber" data={{ icao: "EDDB", elevFt: 157, rwy: [] }} lat={52.362} lon={13.502} tzLabel="Europe/Berlin" windDir={270} windKmh={14} />);
  const list = container.querySelector("dl");
  expect(list).not.toBeNull();
  expect(container.querySelectorAll("dl > div > dt")).toHaveLength(container.querySelectorAll("dt").length);
  const result = await axe.run(container, { runOnly: { type: "rule", values: ["definition-list", "dlitem"] } });
  expect(result.violations).toEqual([]);
});
