// Same-origin country-flag proxy → flagcdn SVGs. Country flags are TRULY immutable
// (the SVG at /flag/<cc> never changes), so we serve them with a decade-long, immutable
// Cache-Control: once a browser/CDN has a flag it never re-requests it over the wire.
// The upstream fetch is itself cached for a year, so flagcdn is hit at most once per flag
// per deploy across all visitors — not once per page view. Keeps img-src same-origin too.

const FLAG_CACHE = "public, max-age=315360000, s-maxage=315360000, immutable";

export async function GET(_req: Request, { params }: { params: Promise<{ cc: string }> }) {
  const { cc } = await params;
  const code = (cc || "").toLowerCase().replace(/\.svg$/, "");
  if (!/^[a-z]{2}$/.test(code)) return new Response(null, { status: 404 });
  try {
    const res = await fetch(`https://flagcdn.com/${code}.svg`, { next: { revalidate: 31536000 } });
    if (!res.ok) return new Response(null, { status: 502 });
    const body = await res.arrayBuffer();
    return new Response(body, {
      headers: { "Content-Type": "image/svg+xml; charset=utf-8", "Cache-Control": FLAG_CACHE },
    });
  } catch {
    return new Response(null, { status: 502 });
  }
}
