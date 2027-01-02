export function clampCoord(value: number, min: number, max: number): number {
  return Number(Math.min(max, Math.max(min, value)).toFixed(6));
}