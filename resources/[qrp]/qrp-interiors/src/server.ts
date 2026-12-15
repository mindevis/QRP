import { qrpInteriors } from "./module";
import { editorTarget, roomById, roomCards, roomTarget } from "./rooms";

const fx = globalThis as typeof globalThis & {
  exports: (name: string, fn: (...args: unknown[]) => unknown) => void;
};

if (typeof fx.exports === "function") {
  fx.exports("canDisable", () => false);
  fx.exports("isEnabled", () => true);
  fx.exports("setEnabled", () => false);
  fx.exports("getState", () => ({
    id: qrpInteriors.id,
    disableable: qrpInteriors.disableable,
    enabled: true,
  }));
  fx.exports("listRooms", () => roomCards());
  fx.exports("knownRoom", (id: unknown) => roomById(id) !== null);
  fx.exports("teleportSpot", (id: unknown) => roomTarget(id));
  fx.exports("editorSpot", (id: unknown) => editorTarget(id));
}
