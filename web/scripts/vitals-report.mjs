import { readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";

const coreMetrics = ["LCP", "INP", "CLS"];

export function summarizeVitals(rows, minSamples) {
  if (!Array.isArray(rows)) throw new Error("Invalid vitals summary");
  return rows
    .filter(({ metric, sampleCount, p75UpperBound }) => coreMetrics.includes(metric) &&
      Number.isSafeInteger(sampleCount) && sampleCount > 0 && Number.isFinite(p75UpperBound) && p75UpperBound >= 0)
    .sort((a, b) => a.routeFamily.localeCompare(b.routeFamily) || a.deviceClass.localeCompare(b.deviceClass) ||
      coreMetrics.indexOf(a.metric) - coreMetrics.indexOf(b.metric))
    .map(({ routeFamily, deviceClass, metric, sampleCount, p75UpperBound }) => ({
      routeFamily,
      deviceClass,
      metric,
      samples: sampleCount,
      p75UpperBound,
      unit: metric === "CLS" ? "unitless" : "ms",
      sufficientSamples: sampleCount >= minSamples,
    }));
}

function option(name, fallback) {
  return process.argv.find((arg) => arg.startsWith(`--${name}=`))?.slice(name.length + 3) ?? fallback;
}

async function fetchVitals(days) {
  const origin = process.env.WEATHERVIO_BACKEND_ORIGIN?.trim();
  const token = process.env.SKYCAST_INTERNAL_API_TOKEN?.trim();
  if (!origin || !token) throw new Error("Set WEATHERVIO_BACKEND_ORIGIN and SKYCAST_INTERNAL_API_TOKEN or pass --input");
  const url = new URL("/api/v1/vitals/summary", origin);
  url.searchParams.set("days", String(days));
  const response = await fetch(url, {
    headers: { accept: "application/json", "x-skycast-internal-token": token },
    redirect: "error",
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error(`Internal vitals API returned HTTP ${response.status}`);
  return response.json();
}

async function main() {
  const days = Number(option("days", "7"));
  const minSamples = Number(option("min-samples", "100"));
  if (!Number.isInteger(days) || days < 1 || days > 30 || !Number.isSafeInteger(minSamples) || minSamples < 1) {
    throw new Error("Use --days=1–30 and a positive --min-samples value");
  }
  const input = option("input", "");
  const rows = input ? JSON.parse((await readFile(input, "utf8")).replace(/^\uFEFF/, "")) : await fetchVitals(days);
  const summary = summarizeVitals(rows, minSamples);
  console.log(`Core Web Vitals | ${input ? "input snapshot" : `last ${days} days`} | minimum ${minSamples} samples per segment`);
  if (summary.length) console.table(summary);
  else console.log("No LCP, INP or CLS samples.");
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    await main();
  } catch (error) {
    console.error(error instanceof Error ? error.message : "Could not read the vitals summary");
    process.exitCode = 1;
  }
}
