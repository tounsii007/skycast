import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { SevereCountries } from "./SevereCountries";

describe('secondary warning-country navigation', () => {
  it('keeps localized country links in the HTML without expanding the list initially', () => {
    const html=renderToStaticMarkup(<SevereCountries lang="de" />);
    expect(html).toContain('data-warning-countries');
    expect(html).toContain('<summary');
    expect(html).not.toMatch(/<details[^>]*\bopen\b/);
    expect(html).toContain('/de/severe-weather/germany');
    expect(html).toContain('Deutschland');
  });
});
