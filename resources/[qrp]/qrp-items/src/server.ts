import { itemCatalog, itemKnown } from "./catalog";
import { qrpItems } from "./module";

const fx = globalThis as typeof globalThis & {
  exports: (name: string, fn: (...args: unknown[]) => unknown) => void;
};

if (typeof fx.exports === "function") {
  fx.exports("canDisable", () => false);
  fx.exports("isEnabled", () => true);
  fx.exports("setEnabled", () => false);
  fx.exports("getState", () => ({
    id: qrpItems.id,
    disableable: qrpItems.disableable,
    enabled: true,
  }));
  fx.exports("getCatalog", () => itemCatalog);
  fx.exports("hasItem", (id: unknown) => itemKnown(Number(id)));
}
