// Live smoke test for the licence-safe radar providers (manual; sequential, one capabilities +
// one tile request per provider). Run: npx jiti scripts/radar-smoke.ts
// Uses the SAME code paths as /api/radar and /api/tiles/radar: capabilities parse → frame pick →
// tile path validation → WMS URL → mask stripping.
import { RADAR_PROVIDER_IDS, RADAR_PROVIDERS, toTimeToken } from "../src/lib/radar/providers";
import { getRadarFrames, RADAR_UA } from "../src/lib/radar/frames-server";
import { parseRadarTilePath } from "../src/lib/radar/tile-request";
import { stripCoverageMask } from "../src/lib/radar/tile-mask";
import { radarProviderIdFor } from "../src/lib/radar/coverage";

const CITY: Record<string, [number, number, string]> = { dwd: [52.52, 13.405, "DE"], noaa: [41.878, -87.63, "US"], msc: [43.651, -79.383, "CA"], fmi: [60.17, 24.938, "FI"] };

function tileOf(lat: number, lon: number, z: number) {
  const n = 2 ** z;
  const r = (lat * Math.PI) / 180;
  return { x: Math.floor(((lon + 180) / 360) * n), y: Math.floor(((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * n) };
}

async function main() {
  for (const id of RADAR_PROVIDER_IDS) {
    const [lat, lon, cc] = CITY[id];
    const t0 = Date.now();
    const frames = await getRadarFrames(id);
    const newest = frames.frames[frames.frames.length - 1];
    const { x, y } = tileOf(lat, lon, 7);
    const req = parseRadarTilePath([id, toTimeToken(newest.time), "7", String(x), `${y}.png`]);
    if (!req) throw new Error(`${id}: own tile path rejected`);
    const res = await fetch(req.upstream, { headers: { "user-agent": RADAR_UA } });
    const buf = Buffer.from(await res.arrayBuffer());
    const type = res.headers.get("content-type");
    const out = RADAR_PROVIDERS[id].maskRgba && type?.startsWith("image/png") ? await stripCoverageMask(buf, RADAR_PROVIDERS[id].maskRgba!) : buf;
    console.log(
      `${id}: city->${radarProviderIdFor(lat, lon, cc)} frames=${frames.frames.length} ` +
        `${new Date(frames.frames[0].time).toISOString()}..${new Date(newest.time).toISOString()} ` +
        `tile 7/${x}/${y} -> ${res.status} ${type} ${buf.length}B (after mask ${out.length}B) ` +
        `cache-control=${res.headers.get("cache-control")} ${Date.now() - t0}ms`,
    );
    await new Promise((r) => setTimeout(r, 1000));
  }
  // Mask check: a DWD tile at the western edge of its composite (northern France) is partly grey mask.
  const dwd = await getRadarFrames("dwd");
  const { x, y } = tileOf(49.5, 3.5, 6);
  const edge = parseRadarTilePath(["dwd", toTimeToken(dwd.frames[dwd.frames.length - 1].time), "6", String(x), `${y}.png`]);
  if (edge) {
    const buf = Buffer.from(await (await fetch(edge.upstream, { headers: { "user-agent": RADAR_UA } })).arrayBuffer());
    const sharp = (await import("sharp")).default;
    const opaque = async (b: Buffer) => {
      const { data } = await sharp(b).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
      let n = 0;
      for (let i = 3; i < data.length; i += 4) if (data[i] > 0) n++;
      return n;
    };
    const stripped = await stripCoverageMask(buf, RADAR_PROVIDERS.dwd.maskRgba!);
    console.log(`dwd mask check tile 6/${x}/${y}: non-transparent px ${await opaque(buf)} -> ${await opaque(stripped)}`);
  }
}
main().catch((e) => {
  console.error(e);
  process.exit(1);
});
