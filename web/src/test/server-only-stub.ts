// Test stub for the `server-only` package. Next.js resolves `server-only` via its
// built-in bundler alias (an empty module on the server, a build error on the client),
// but vitest runs in plain Node where the package isn't resolvable. The vitest config
// aliases `server-only` to this no-op so modules guarded with `import "server-only"`
// (e.g. lib/seo/locations.ts) can be unit-tested. The real build-time guard is unaffected.
export {};
