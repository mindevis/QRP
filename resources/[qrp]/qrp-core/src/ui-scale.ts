export const uiBase = { width: 1920, height: 1080 };
export const uiBiasSpan = { min: 0.75, max: 1.5 };

export function clampBias(value: unknown) {
  if (value === null || value === undefined || value === "") return 1;
  const number = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(number)) return 1;
  const clamped = Math.min(uiBiasSpan.max, Math.max(uiBiasSpan.min, number));
  return Math.round(clamped * 100) / 100;
}

export function readScreen(width: unknown, height: unknown) {
  const w = Math.round(Number(width));
  const h = Math.round(Number(height));
  if (!Number.isInteger(w) || !Number.isInteger(h) || w < 640 || h < 480 || w > 7680 || h > 4320) {
    return { width: 0, height: 0 };
  }
  return { width: w, height: h };
}

export function fitScale(width: number, height: number) {
  if (width <= 0 || height <= 0) return 1;
  const raw = Math.min(width / uiBase.width, height / uiBase.height);
  const fit = raw <= 1 ? raw : 1 + (raw - 1) * 0.5;
  return Math.round(Math.min(1.5, Math.max(0.5, fit)) * 1000) / 1000;
}
