// BUILD-ONLY fetch guard. Next 16's SSG "page data" step runs many server-side data
// fetchers whose optional `signal` argument is undefined at build time. On an offline /
// rate-limited builder a stalled upstream (Open-Meteo, MET Norway, government alert feeds)
// then hangs the whole build forever. This wraps global fetch so any call WITHOUT a caller
// signal gets a default AbortSignal.timeout — turning an indefinite stall into a fast abort
// the caller's existing error handling degrades gracefully. Loaded ONLY in the Docker build
// stage via NODE_OPTIONS="... --require /app/patch-fetch.cjs"; runtime is unaffected.
const orig = globalThis.fetch;
if (typeof orig === "function" && !globalThis.__BUILD_FETCH_TIMEOUT__) {
  globalThis.__BUILD_FETCH_TIMEOUT__ = true;
  const MS = Number(process.env.BUILD_FETCH_TIMEOUT_MS || 15000);
  const DEBUG = process.env.BUILD_FETCH_DEBUG === "1";
  globalThis.fetch = function (input, init) {
    const opts = init || {};
    const url = typeof input === "string" ? input : (input && input.url) || "";
    // Only guard EXTERNAL http(s) upstreams (weather/alert APIs that stall). Leave Next's
    // own build-time fetches — fonts, data:/blob: URLs, internal RSC — untouched, since
    // composing a timeout onto those breaks compilation.
    if (!/^https?:\/\//i.test(url)) return orig(input, opts);
    if (DEBUG) process.stderr.write(`[bf] -> ${url.slice(0, 90)}\n`);
    // ALWAYS impose a hard wall-clock timeout on these: a caller signal is not enough —
    // many fetchers pass an AbortController whose abort never fires at build (or Next's
    // fetch-cache wrapper substitutes its own signal), so a stalled upstream hangs forever.
    // Compose the caller's signal (if any) with our timeout via AbortSignal.any.
    try {
      const t = AbortSignal.timeout(MS);
      const signal = opts.signal ? AbortSignal.any([opts.signal, t]) : t;
      return orig(input, { ...opts, signal });
    } catch {
      try { return orig(input, { ...opts, signal: AbortSignal.timeout(MS) }); }
      catch { return orig(input, opts); }
    }
  };
}
