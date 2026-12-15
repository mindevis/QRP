import { qrpRadio } from "./module";

const fx = globalThis as typeof globalThis & {
  exports: (name: string, fn: (...args: unknown[]) => unknown) => void;
};

let enabled = qrpRadio.enabled;
let volume = qrpRadio.volume;

fx.exports("canDisable", () => qrpRadio.disableable);
fx.exports("isEnabled", () => enabled);
fx.exports("setEnabled", (value: unknown) => {
  enabled = Boolean(value);
  return enabled;
});
fx.exports("setVolume", (value: unknown) => {
  const number = Number(value);
  if (!Number.isFinite(number)) return volume;
  volume = Math.min(1, Math.max(0, Math.round(number * 20) / 20));
  return volume;
});
fx.exports("getState", () => ({
  id: qrpRadio.id,
  disableable: qrpRadio.disableable,
  enabled,
  station: qrpRadio.station,
  volume,
  tracks: qrpRadio.tracks.map((track) => ({ ...track })),
}));
