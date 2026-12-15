import type { Look } from "../../src/look";
import { mountEditor } from "./editor";

export function mountLook(root: HTMLElement, sex: number, onLook: (look: Look) => void) {
  mountEditor(root, { name: "", id: "" }, {
    onBack: () => undefined,
    onDone: async () => true,
    onLook: async (look) => {
      onLook(look);
      return look;
    },
    onReal: async () => ({ ok: false }),
  }, { sex: sex === 1 ? 1 : 0 }, false, true);
  return root.querySelector<HTMLElement & { setBoothSex?: (value: number) => void }>(".qrp-editor");
}
