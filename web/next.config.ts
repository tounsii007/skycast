import type { NextConfig } from "next";

// Where the airwatch-api flight backend lives (override for prod/remote).
const AIRWATCH_ORIGIN = process.env.AIRWATCH_API_ORIGIN ?? "http://localhost:18080";

const nextConfig: NextConfig = {
  // Same-origin proxy to airwatch-api so the browser never makes a cross-origin
  // request (no CORS setup needed on the airwatch side). `/airwatch/api/flights`
  // → `http://localhost:18080/api/flights`.
  async rewrites() {
    return [
      { source: "/airwatch/:path*", destination: `${AIRWATCH_ORIGIN}/:path*` },
    ];
  },
};

export default nextConfig;
