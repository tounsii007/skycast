// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";
import { GlobalNotFoundContent, notFoundLanguage } from "./GlobalNotFoundContent";
import { GlobalNotFoundDocument } from "./GlobalNotFoundDocument";
import copy from "@/lib/not-found-copy.json";

afterEach(()=>{cleanup();history.replaceState({},'', '/');document.cookie='weathervio.locale=;max-age=0;path=/';localStorage.clear();document.documentElement.lang='en';document.documentElement.dir='ltr';});
describe('independent not-found document', () => {
  it('renders complete styled HTML and usable navigation without application providers', () => {
    const html=renderToStaticMarkup(<GlobalNotFoundDocument />);
    expect(html).toContain('<html lang="en" dir="ltr">');
    expect(html).toContain('<style>');expect(html).toContain('min-height:48px');
    expect(html).toContain('href="/search"');expect(html).toContain('<h1>404</h1>');
  });
  it('ships a pre-paint script that localizes from the path language', () => {
    // SSR is English (global-not-found gets no params); the inline script must
    // carry the full copy table and target the stable element ids, so /de/...
    // is German before first paint instead of after hydration.
    const html=renderToStaticMarkup(<GlobalNotFoundDocument />);
    expect(html).toContain('id="nf-body"');expect(html).toContain('id="nf-search"');
    expect(html).toContain(copy.de['nf.body']);
    expect(html).toContain('location.pathname');
    expect(html).not.toContain('</script><script');
  });
  it('preserves a German path ahead of a different stored preference', async () => {
    history.replaceState({},'', '/de/missing-route');document.cookie='weathervio.locale=fr;path=/';
    render(<GlobalNotFoundContent />);
    await waitFor(()=>expect(document.documentElement.lang).toBe('de'));
    expect(screen.getByRole('link',{name:copy.de['nf.search']}).getAttribute('href')).toBe('/de/search');
  });
  it('keeps RTL and navigation consistent when the saved locale is Arabic', async () => {
    localStorage.setItem('weathervio.locale','ar');
    render(<GlobalNotFoundContent />);
    await waitFor(()=>expect(document.documentElement.dir).toBe('rtl'));
    expect(screen.getByRole('link',{name:copy.ar['nf.search']}).getAttribute('href')).toBe('/ar/search');
  });
  it('validates language inputs and covers every published base language', () => {
    expect(Object.keys(copy)).toHaveLength(34);
    expect(notFoundLanguage('/__proto__/x','invalid')).toBe('en');
    expect(notFoundLanguage('/de/x','fr')).toBe('de');
    expect(notFoundLanguage('/unknown','pt-BR')).toBe('pt');
  });
});
