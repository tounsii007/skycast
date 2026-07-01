// Client-safe ISO-3166 alpha-2 → flag emoji (regional indicator symbols).
export function flagFromCode(cc: string): string {
  if (!cc || cc.length !== 2) return "🏳️";
  return cc.toUpperCase().replace(/./g, (c) => String.fromCodePoint(127397 + c.charCodeAt(0)));
}
