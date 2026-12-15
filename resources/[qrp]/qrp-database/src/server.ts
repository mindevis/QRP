import { countRows, createCharacter, ensureAccountTables, findAccount, listCharacters, loadCharacterSlots, readCharacterSlots, saveAccount, updateCharacterLook, writeCharacterSlots } from "./accounts";
import { readUi, syncUi, writeUiBias } from "./ui-prefs";
import { addServerItem, addServerVehicle, issueVehicle, listEnabledHairImages, listIssuedVehicles, listServerItems, listServerHairMeta, listServerHairs, listServerVehicles, nextHairImage, readBaldImages, readIssuedVehicle, readServerHair, readSetting, removeServerItem, removeServerVehicle, revokeIssuedVehicle, saveHairCatalog, saveHairFlags, saveHairImage, saveHairName, saveItemCatalog, writeSetting } from "./registry";
import { readDatabaseConfig, readQuery } from "./config";
import { openDatabase, type Database } from "./db";
import { qrpDatabase } from "./module";

declare function on(event: string, callback: (...args: unknown[]) => void): void;

const fx = globalThis as typeof globalThis & {
  exports: (name: string, fn: (...args: unknown[]) => unknown) => void;
};

let database: Database | null = null;
let connected = false;

function requireDatabase() {
  if (!database || !connected) throw new Error("qrp-database is not connected");
  return database;
}

function readyDatabase() {
  return database && connected ? database : null;
}

async function start() {
  const inServer = typeof GetConvar === "function";
  try {
    const config = readDatabaseConfig();
    database = await openDatabase(config.connectionString);
    await ensureAccountTables(database);
    await loadCharacterSlots(database);
    connected = await database.ping();
    console.log("[qrp-database] connected");
  } catch (error) {
    connected = false;
    const message = error instanceof Error ? error.message : "connection failed";
    console.error(`[qrp-database] ${message}`);
    if (!inServer) {
      (globalThis as { process?: { exit: (code: number) => void } }).process?.exit(1);
    }
    return;
  }

  if (!inServer) {
    await database.close();
    (globalThis as { process?: { exit: (code: number) => void } }).process?.exit(connected ? 0 : 1);
  }
}

declare function GetConvar(name: string, fallback: string): string;

if (typeof on === "function") {
  on("onResourceStop", (resourceName: unknown) => {
    if (resourceName !== qrpDatabase.id) return;
    connected = false;
    void database?.close();
    database = null;
  });
}

if (typeof fx.exports === "function") {
  fx.exports("canDisable", () => qrpDatabase.disableable);
  fx.exports("isEnabled", () => connected);
  fx.exports("setEnabled", () => false);
  fx.exports("getState", () => ({
    id: qrpDatabase.id,
    disableable: qrpDatabase.disableable,
    enabled: connected,
    driver: "postgresql",
    connected,
  }));
  fx.exports("query", async (text: unknown, values: unknown) => {
    const input = readQuery(text, values);
    return requireDatabase().query(input.text, input.values);
  });
  fx.exports("ping", async () => {
    if (!database) return false;
    connected = await database.ping();
    return connected;
  });
  fx.exports("isReady", () => connected);
  fx.exports("findAccount", (license: unknown) => findAccount(requireDatabase(), license));
  fx.exports("saveAccount", (input: unknown) => {
    if (!input || typeof input !== "object") throw new Error("qrp-database: invalid account");
    const row = input as { license?: unknown; name?: unknown; fivemId?: unknown };
    return saveAccount(requireDatabase(), {
      license: String(row.license ?? ""),
      name: String(row.name ?? ""),
      fivemId: String(row.fivemId ?? ""),
    });
  });
  fx.exports("listCharacters", (license: unknown) => listCharacters(requireDatabase(), license));
  fx.exports("createCharacter", (license: unknown, look: unknown) => createCharacter(requireDatabase(), license, look));
  fx.exports("updateCharacter", (license: unknown, id: unknown, look: unknown) => updateCharacterLook(requireDatabase(), license, id, look));
  fx.exports("counts", () => countRows(requireDatabase()));
  fx.exports("characterSlots", () => readCharacterSlots());
  fx.exports("setCharacterSlots", (value: unknown) => writeCharacterSlots(requireDatabase(), value));
  fx.exports("listServerItems", () => listServerItems(requireDatabase()));
  fx.exports("addServerItem", (id: unknown) => addServerItem(requireDatabase(), id));
  fx.exports("removeServerItem", (id: unknown) => removeServerItem(requireDatabase(), id));
  fx.exports("listServerVehicles", () => listServerVehicles(requireDatabase()));
  fx.exports("addServerVehicle", (model: unknown) => addServerVehicle(requireDatabase(), model));
  fx.exports("removeServerVehicle", (model: unknown) => removeServerVehicle(requireDatabase(), model));
  fx.exports("listIssuedVehicles", () => listIssuedVehicles(requireDatabase()));
  fx.exports("readIssuedVehicle", (id: unknown) => readIssuedVehicle(requireDatabase(), id));
  fx.exports("issueVehicle", (model: unknown, body: unknown, extra: unknown, netId: unknown) => issueVehicle(requireDatabase(), model, body, extra, netId));
  fx.exports("revokeIssuedVehicle", (id: unknown) => revokeIssuedVehicle(requireDatabase(), id));
  fx.exports("readSetting", (key: unknown) => readSetting(requireDatabase(), key));
  fx.exports("writeSetting", (key: unknown, value: unknown) => writeSetting(requireDatabase(), key, value));
  fx.exports("listServerHairs", () => listServerHairs(requireDatabase()));
  fx.exports("listServerHairMeta", () => listServerHairMeta(requireDatabase()));
  fx.exports("readServerHair", (kind: unknown, sex: unknown, drawable: unknown) => readServerHair(requireDatabase(), kind, sex, drawable));
  fx.exports("nextHairImage", (kind: unknown, sex: unknown, after: unknown) => nextHairImage(requireDatabase(), kind, sex, after));
  fx.exports("readBaldImages", () => readBaldImages(requireDatabase()));
  fx.exports("listEnabledHairImages", () => listEnabledHairImages(requireDatabase()));
  fx.exports("saveHairImage", (kind: unknown, sex: unknown, drawable: unknown, image: unknown) => saveHairImage(requireDatabase(), kind, sex, drawable, image));
  fx.exports("saveHairFlags", (kind: unknown, sex: unknown, drawable: unknown, added: unknown, enabled: unknown) => saveHairFlags(requireDatabase(), kind, sex, drawable, added, enabled));
  fx.exports("saveHairName", (kind: unknown, sex: unknown, drawable: unknown, title: unknown, ai: unknown) => saveHairName(requireDatabase(), kind, sex, drawable, title, ai));
  fx.exports("saveItemCatalog", (rows: unknown) => {
    const ready = readyDatabase();
    return ready ? saveItemCatalog(ready, rows) : null;
  });
  fx.exports("readUi", (license: unknown) => readUi(requireDatabase(), license));
  fx.exports("syncUi", (license: unknown, width: unknown, height: unknown) => syncUi(requireDatabase(), license, width, height));
  fx.exports("writeUiBias", (license: unknown, bias: unknown, width: unknown, height: unknown) => writeUiBias(requireDatabase(), license, bias, width, height));
  fx.exports("saveHairCatalog", (rows: unknown) => {
    const ready = readyDatabase();
    return ready ? saveHairCatalog(ready, rows) : null;
  });
}

void start();
