import { expect, it } from "vitest";
import { LANG_COUNT } from "@/lib/seo/i18n-seo";
import { SITE_URL } from "@/lib/site";
import { GET } from "./route";

it("links to concrete public resources and describes variable forecast coverage", async () => {
  const response = GET();
  const body = await response.text();
  const links = [...body.matchAll(/\]\(([^)]+)\)/gu)].map((match) => new URL(match[1]));

  expect(response.headers.get("content-type")).toBe("text/plain; charset=utf-8");
  expect(body).toContain(`${LANG_COUNT} languages`);
  expect(body).toContain("Forecast coverage varies");
  expect(body).not.toMatch(/16-day|no API keys|\{country\}/u);
  expect(links.length).toBeGreaterThan(0);
  expect(links.every((link) => link.origin === new URL(SITE_URL).origin && !link.search && !link.hash)).toBe(true);
});
