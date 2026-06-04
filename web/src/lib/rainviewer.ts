// RainViewer public tile API — live precipitation radar + satellite, no key.

export interface RadarFrame {
  time: number; // unix seconds
  path: string; // e.g. /v2/radar/<id>
  kind: "past" | "nowcast";
}

export interface RainViewerData {
  host: string;
  radar: RadarFrame[];
  satellite: { time: number; path: string }[];
}

export async function getRainViewer(signal?: AbortSignal): Promise<RainViewerData> {
  const res = await fetch("https://api.rainviewer.com/public/weather-maps.json", { signal });
  if (!res.ok) throw new Error("RainViewer unavailable");
  const d = await res.json();
  const past: RadarFrame[] = (d.radar?.past ?? []).map((f: { time: number; path: string }) => ({
    time: f.time,
    path: f.path,
    kind: "past" as const,
  }));
  const nowcast: RadarFrame[] = (d.radar?.nowcast ?? []).map((f: { time: number; path: string }) => ({
    time: f.time,
    path: f.path,
    kind: "nowcast" as const,
  }));
  return {
    host: d.host ?? "https://tilecache.rainviewer.com",
    radar: [...past, ...nowcast],
    satellite: d.satellite?.infrared ?? [],
  };
}

// color: 0 BW, 1 original, 2 universal blue, 3 TITAN, 4 weather channel, 6 NEXRAD…
export function radarTileUrl(host: string, path: string, color = 4, snow = true): string {
  return `${host}${path}/256/{z}/{x}/{y}/${color}/1_${snow ? 1 : 0}.png`;
}

export function satelliteTileUrl(host: string, path: string): string {
  return `${host}${path}/256/{z}/{x}/{y}/0/0_0.png`;
}
