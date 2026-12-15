export type EditorPose = {
  x: number;
  y: number;
  z: number;
  h: number;
  roomX: number;
  roomY: number;
  roomZ: number;
};

function axis(value: unknown, limit: number) {
  const number = Number(value);
  if (!Number.isFinite(number)) return 0;
  return Math.min(limit, Math.max(-limit, Math.round(number * 100) / 100));
}

function record(value: unknown) {
  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value) as unknown;
      return parsed && typeof parsed === "object" ? parsed as Record<string, unknown> : {};
    } catch {
      return {};
    }
  }
  return value && typeof value === "object" ? value as Record<string, unknown> : {};
}

export function readEditorPose(value: unknown): EditorPose {
  const row = record(value);
  return {
    x: axis(row.x, 5),
    y: axis(row.y, 5),
    z: axis(row.z, 5),
    h: axis(row.h, 180),
    roomX: axis(row.roomX, 5),
    roomY: axis(row.roomY, 5),
    roomZ: axis(row.roomZ, 5),
  };
}
