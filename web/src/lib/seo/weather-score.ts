// A pure, deterministic "good outdoor weather" score (0-100) for ranking
// destinations on the /best-weather pages. Rewards warm-but-comfortable, dry,
// clear conditions. Kept here (not coupled to the copilot's outdoor score) so it
// is independently unit-tested and stable.

export interface ScoreInput {
  tempMax: number;
  precipProbMax: number;
  weatherCode: number;
}

export function weatherScore(b: ScoreInput): number {
  const t = b.tempMax;
  // Comfort curve peaks at 24 °C, ~3.5 pts lost per °C away, floored at 0.
  const tempScore = Math.max(0, 100 - Math.abs(t - 24) * 3.5);
  // Lower chance of rain is better.
  const dryScore = Math.max(0, 100 - b.precipProbMax);
  // Sky clarity from the WMO weather code: 0 clear → wet codes worst.
  const c = b.weatherCode;
  const clearScore = c <= 1 ? 100 : c <= 3 ? 75 : c < 50 ? 55 : c < 70 ? 30 : 15;
  return Math.round(Math.max(0, Math.min(100, tempScore * 0.45 + dryScore * 0.35 + clearScore * 0.2)));
}

export function scoreLabel(s: number): string {
  return s >= 80 ? "Excellent" : s >= 65 ? "Great" : s >= 50 ? "Good" : s >= 35 ? "Fair" : "Poor";
}
