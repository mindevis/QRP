import { qrpAdmin } from "../../qrp-admin/src/module";
import { qrpAi } from "../../qrp-ai/src/module";
import { qrpCommands } from "../../qrp-commands/src/module";
import { qrpAuth } from "../../qrp-auth/src/module";
import { qrpCharacters } from "../../qrp-characters/src/module";
import { qrpInteriors } from "../../qrp-interiors/src/module";
import { qrpItems } from "../../qrp-items/src/module";
import { qrpMenu } from "../../qrp-menu/src/module";
import { qrpVehicles } from "../../qrp-vehicles/src/module";
import { adminAllowed, adminPayload, editorRoom, noteIssuedVehicle, restoreModuleSettings, saveEditorPose, setAdminItem, setAdminSlots, setAdminSwitch, setAdminVehicle, setAdminVolume, setEditorRoom, spawnAdminVehicle, takeIssuedVehicle, teleportSpot } from "./admin";
import { askAiFace, askAiSex, chooseAiModel, loadAiModels } from "./ai";
import { boothSpots, enabledHairs, hairBook, nameHair, nextHairShot, saveHairShot, saveHairUse, syncHairCatalog } from "./hairs";
import { publishCatalogs } from "./sync";
import { activeCharacter, choosePlayerCharacter, createPlayerCharacter, forgetPlayer, loadingPayload, loginPayload, revisePlayerCharacter, updatePlayerCharacter } from "./gateway";
import { menuView, pushUi, registerUi } from "./ui";

declare function on(event: string, callback: (...args: unknown[]) => void): void;
declare function GetResourceState(resource: string): string;
declare function StartResource(resource: string): void;

const fx = globalThis as typeof globalThis & {
  exports: (name: string, fn: (...args: unknown[]) => unknown) => void;
};

function playerSource() {
  const value = (globalThis as { source?: number | string }).source;
  const player = Number(value);
  return Number.isInteger(player) && player > 0 ? player : 0;
}

if (typeof fx.exports === "function") {
  fx.exports("getLoading", () => loadingPayload());
  fx.exports("getLogin", (player: unknown) => loginPayload(Number(player), false));
  fx.exports("saveLogin", (player: unknown) => loginPayload(Number(player), true));
  fx.exports("createCharacter", (player: unknown, look: unknown) => createPlayerCharacter(Number(player), look));
  fx.exports("chooseCharacter", (player: unknown, id: unknown) => choosePlayerCharacter(Number(player), id));
  fx.exports("getCharacter", (player: unknown) => activeCharacter(Number(player)));
  fx.exports("updateCharacter", (player: unknown, id: unknown, look: unknown) => updatePlayerCharacter(Number(player), id, look));
  fx.exports("reviseCharacter", (player: unknown) => revisePlayerCharacter(Number(player)));
  fx.exports("getAdmin", (player: unknown) => adminPayload(Number(player)));
  fx.exports("setAdminSwitch", (player: unknown, moduleId: unknown, enabled: unknown) => setAdminSwitch(Number(player), moduleId, enabled));
  fx.exports("setAdminVolume", (player: unknown, value: unknown) => setAdminVolume(Number(player), value));
  fx.exports("setAdminSlots", (player: unknown, value: unknown) => setAdminSlots(Number(player), value));
  fx.exports("setAdminItem", (player: unknown, id: unknown, add: unknown) => setAdminItem(Number(player), id, add === true));
  fx.exports("setAdminVehicle", (player: unknown, model: unknown, add: unknown) => setAdminVehicle(Number(player), model, add === true));
  fx.exports("spawnAdminVehicle", (player: unknown, model: unknown, primary: unknown, secondary: unknown) => spawnAdminVehicle(Number(player), model, primary, secondary));
  fx.exports("noteIssuedVehicle", (player: unknown, model: unknown, primary: unknown, secondary: unknown, netId: unknown) => noteIssuedVehicle(Number(player), model, primary, secondary, netId));
  fx.exports("takeIssuedVehicle", (player: unknown, id: unknown) => takeIssuedVehicle(Number(player), id));
  fx.exports("setEditorRoom", (player: unknown, id: unknown) => setEditorRoom(Number(player), id));
  fx.exports("teleportSpot", (player: unknown, id: unknown) => teleportSpot(Number(player), id));
  fx.exports("editorRoom", () => editorRoom());
  fx.exports("saveEditorPose", (player: unknown, payload: unknown) => saveEditorPose(Number(player), payload));
  fx.exports("hairBook", (player: unknown, counts: unknown) => hairBook(Number(player), counts));
  fx.exports("nextHairShot", (player: unknown, kind: unknown, sex: unknown, after: unknown) => nextHairShot(Number(player), kind, sex, after));
  fx.exports("saveHairShot", (player: unknown, kind: unknown, sex: unknown, drawable: unknown, image: unknown) => saveHairShot(Number(player), kind, sex, drawable, image));
  fx.exports("saveHairUse", (player: unknown, kind: unknown, sex: unknown, drawable: unknown, added: unknown, enabled: unknown) => saveHairUse(Number(player), kind, sex, drawable, added, enabled));
  fx.exports("enabledHairs", () => enabledHairs());
  fx.exports("loadAiModels", (player: unknown, payload: unknown) => loadAiModels(Number(player), payload));
  fx.exports("chooseAiModel", (player: unknown, model: unknown) => chooseAiModel(Number(player), model));
  fx.exports("nameHair", (player: unknown, payload: unknown) => nameHair(Number(player), payload));
  fx.exports("boothSpots", (player: unknown, payload: unknown) => boothSpots(Number(player), payload));
  fx.exports("askAiFace", (player: unknown, image: unknown) => askAiFace(Number(player), image));
  fx.exports("askAiSex", (player: unknown, sex: unknown, wish: unknown) => askAiSex(Number(player), sex, wish));
  fx.exports("isAdmin", (player: unknown) => adminAllowed(Number(player)));
  fx.exports("menuView", (player: unknown) => menuView(Number(player)));
  fx.exports("setUiBias", (player: unknown, payload: unknown) => pushUi(Number(player), payload));
  fx.exports("syncHairCatalog", (counts: unknown) => syncHairCatalog(counts));
}

registerUi();
void publishCatalogs().then(() => restoreModuleSettings());

on("onResourceStart", (resourceName: unknown) => {
  if (resourceName !== "qrp-news" && resourceName !== "qrp-radio" && resourceName !== "qrp-database") return;
  void restoreModuleSettings();
});

on("playerDropped", () => {
  forgetPlayer(playerSource());
});

on("onResourceStop", (resourceName: unknown) => {
  const watched = resourceName === qrpAuth.id || resourceName === qrpCharacters.id || resourceName === qrpAdmin.id || resourceName === qrpMenu.id || resourceName === qrpItems.id || resourceName === qrpInteriors.id || resourceName === qrpAi.id || resourceName === qrpCommands.id || resourceName === qrpVehicles.id;
  const name = watched ? resourceName : "";
  if (!name || (name === qrpAuth.id && qrpAuth.disableable)) return;
  setTimeout(() => {
    if (GetResourceState(name) !== "started") StartResource(name);
  }, 200);
});
