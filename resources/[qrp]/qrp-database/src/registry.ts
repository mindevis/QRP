import type { Database } from "./db";

function itemId(value: unknown) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 && id < 100000 ? id : 0;
}

function settingKey(value: unknown) {
  return typeof value === "string" && /^[a-z0-9-]{1,40}$/.test(value) ? value : "";
}

export async function listServerItems(database: Database) {
  const rows = await database.query("select item_id from server_items order by item_id", []);
  return rows.flatMap((row) => {
    const id = itemId(row.item_id);
    return id ? [id] : [];
  });
}

export async function addServerItem(database: Database, value: unknown) {
  const id = itemId(value);
  if (!id) return null;
  await database.query("insert into server_items (item_id) values ($1) on conflict (item_id) do nothing", [id]);
  return id;
}

export async function removeServerItem(database: Database, value: unknown) {
  const id = itemId(value);
  if (!id) return null;
  await database.query("delete from server_items where item_id = $1", [id]);
  return id;
}

function vehicleModel(value: unknown) {
  const model = typeof value === "string" ? value.toLowerCase() : "";
  return /^[a-z0-9_]{2,32}$/.test(model) ? model : "";
}

export async function listServerVehicles(database: Database) {
  const rows = await database.query("select model from server_vehicles order by model", []);
  return rows.flatMap((row) => {
    const model = vehicleModel(row.model);
    return model ? [model] : [];
  });
}

export async function addServerVehicle(database: Database, value: unknown) {
  const model = vehicleModel(value);
  if (!model) return null;
  await database.query("insert into server_vehicles (model) values ($1) on conflict (model) do nothing", [model]);
  return model;
}

export async function removeServerVehicle(database: Database, value: unknown) {
  const model = vehicleModel(value);
  if (!model) return null;
  await database.query("delete from server_vehicles where model = $1", [model]);
  return model;
}

function paintId(value: unknown) {
  const color = Number(value);
  return Number.isInteger(color) && color >= 0 && color <= 159 ? color : -1;
}

function issuedId(value: unknown) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 && id < 1_000_000_000 ? id : 0;
}

function issuedRow(row: Record<string, unknown>) {
  const id = issuedId(row.id);
  const model = vehicleModel(row.model);
  const body = paintId(row.body);
  const extra = paintId(row.extra);
  const netId = Number(row.net_id);
  if (!id || !model || body < 0 || extra < 0) return null;
  return { id, model, body, extra, netId: Number.isInteger(netId) && netId > 0 ? netId : 0 };
}

export async function listIssuedVehicles(database: Database) {
  const rows = await database.query("select id, model, body, extra, net_id from issued_vehicles order by id", []);
  return rows.flatMap((row) => {
    const issued = issuedRow(row);
    return issued ? [issued] : [];
  });
}

export async function readIssuedVehicle(database: Database, value: unknown) {
  const id = issuedId(value);
  if (!id) return null;
  const rows = await database.query("select id, model, body, extra, net_id from issued_vehicles where id = $1", [id]);
  return rows[0] ? issuedRow(rows[0]) : null;
}

export async function issueVehicle(database: Database, model: unknown, body: unknown, extra: unknown, netId: unknown) {
  const name = vehicleModel(model);
  const paint = paintId(body);
  const second = paintId(extra);
  const net = Number(netId);
  if (!name || paint < 0 || second < 0) return null;
  const rows = await database.query(
    "insert into issued_vehicles (model, body, extra, net_id) values ($1, $2, $3, $4) returning id",
    [name, paint, second, Number.isInteger(net) && net > 0 ? net : 0],
  );
  return issuedId(rows[0]?.id) || null;
}

export async function revokeIssuedVehicle(database: Database, value: unknown) {
  const id = issuedId(value);
  if (!id) return null;
  await database.query("delete from issued_vehicles where id = $1", [id]);
  return id;
}

export async function saveItemCatalog(database: Database, value: unknown) {
  if (!Array.isArray(value)) return 0;
  const items = value.flatMap((item) => {
    if (!item || typeof item !== "object") return [];
    const row = item as { id?: unknown; name?: unknown; type?: unknown };
    const id = itemId(row.id);
    if (!id || typeof row.name !== "string" || !row.name.trim()) return [];
    return [{ id, name: row.name.trim().slice(0, 120), type: typeof row.type === "string" ? row.type.trim().slice(0, 40) : "" }];
  });
  if (!items.length) return 0;
  await database.query(
    `insert into item_catalog (item_id, name, type)
     select * from unnest($1::int[], $2::text[], $3::text[])
     on conflict (item_id) do update set name = excluded.name, type = excluded.type`,
    [items.map((item) => item.id), items.map((item) => item.name), items.map((item) => item.type)],
  );
  await database.query("delete from item_catalog where not (item_id = any($1::int[]))", [items.map((item) => item.id)]);
  return items.length;
}

export async function readSetting(database: Database, key: unknown) {
  const name = settingKey(key);
  if (!name) return "";
  const rows = await database.query("select value from server_settings where key = $1", [name]);
  const value = rows[0]?.value;
  return typeof value === "string" ? value : "";
}

const kinds = new Set(["hair", "brow", "beard", "freckles"]);

export type StoredHair = { kind: string; sex: number; drawable: number; added: boolean; enabled: boolean; image: string; name: string; ai: boolean };

function hairKey(kind: unknown, sex: unknown, drawable: unknown) {
  const part = typeof kind === "string" && kinds.has(kind) ? kind : "";
  const person = Number(sex) === 1 ? 1 : 0;
  const id = Number(drawable);
  if (!part || !Number.isInteger(id) || id < 0 || id > 200) return null;
  return { kind: part, sex: person, drawable: id };
}

function hairRecord(row: Record<string, unknown>, image: string): StoredHair | null {
  const key = hairKey(row.kind, row.sex, row.drawable);
  if (!key) return null;
  return {
    ...key,
    added: row.added === true,
    enabled: row.enabled === true,
    image,
    name: hairTitle(row.name),
    ai: row.ai === true,
  };
}

export async function listServerHairs(database: Database): Promise<StoredHair[]> {
  const rows = await database.query("select kind, sex, drawable, added, enabled, image, name, ai from server_hairs", []);
  return rows.flatMap((row) => {
    const saved = hairRecord(row, typeof row.image === "string" ? row.image : "");
    return saved ? [saved] : [];
  });
}

export type HairCard = { kind: string; sex: number; drawable: number; added: boolean; enabled: boolean; shot: boolean; name: string; raw: string; ai: boolean };

export async function listServerHairMeta(database: Database): Promise<HairCard[]> {
  const rows = await database.query("select kind, sex, drawable, added, enabled, name, ai, (image <> '') as shot from server_hairs", []);
  return rows.flatMap((row) => {
    const key = hairKey(row.kind, row.sex, row.drawable);
    if (!key) return [];
    return [{
      ...key,
      added: row.added === true,
      enabled: row.enabled === true,
      shot: row.shot === true,
      name: hairTitle(row.name),
      raw: typeof row.name === "string" ? row.name.trim() : "",
      ai: row.ai === true,
    }];
  });
}

export async function readServerHair(database: Database, kind: unknown, sex: unknown, drawable: unknown) {
  const key = hairKey(kind, sex, drawable);
  if (!key) return null;
  const rows = await database.query(
    "select kind, sex, drawable, added, enabled, image, name, ai from server_hairs where kind = $1 and sex = $2 and drawable = $3",
    [key.kind, key.sex, key.drawable],
  );
  const row = rows[0];
  return row ? hairRecord(row, typeof row.image === "string" ? row.image : "") : null;
}

export async function nextHairImage(database: Database, kind: unknown, sex: unknown, after: unknown) {
  const part = typeof kind === "string" && kinds.has(kind) ? kind : "";
  const person = Number(sex) === 1 ? 1 : 0;
  const cursor = Number(after);
  if (!part || !Number.isInteger(cursor) || cursor < -1 || cursor > 200) return null;
  const rows = await database.query(
    "select drawable, image from server_hairs where kind = $1 and sex = $2 and drawable > $3 and image like 'data:image/%' order by drawable limit 1",
    [part, person, cursor],
  );
  const row = rows[0];
  const drawable = Number(row?.drawable);
  const image = typeof row?.image === "string" ? row.image : "";
  if (!Number.isInteger(drawable) || !image.startsWith("data:image/")) return null;
  return { kind: part, sex: person, drawable, image };
}

export async function readBaldImages(database: Database) {
  const rows = await database.query(
    "select sex, image from server_hairs where kind = 'hair' and drawable = 0 and image like 'data:image/%'",
    [],
  );
  const pick = (sex: number) => {
    const row = rows.find((item) => Number(item.sex) === sex);
    return typeof row?.image === "string" ? row.image : "";
  };
  return { male: pick(0), female: pick(1) };
}

export async function listEnabledHairImages(database: Database) {
  const rows = await database.query(
    "select kind, sex, drawable, image from server_hairs where image like 'data:image/%' and (enabled or (kind = 'hair' and drawable = 0))",
    [],
  );
  return rows.flatMap((row) => {
    const key = hairKey(row.kind, row.sex, row.drawable);
    const image = typeof row.image === "string" ? row.image : "";
    return key && image.startsWith("data:image/") ? [{ kind: key.kind, sex: key.sex, drawable: key.drawable, image }] : [];
  });
}

async function storedHair(database: Database, kind: string, sex: number, drawable: number) {
  return readServerHair(database, kind, sex, drawable);
}

export async function saveHairImage(database: Database, kind: unknown, sex: unknown, drawable: unknown, image: unknown) {
  const key = hairKey(kind, sex, drawable);
  const clearing = image === "";
  const picture = typeof image === "string" && image.startsWith("data:image/") && image.length < 180000 ? image : "";
  if (!key || (!clearing && !picture)) return null;
  await database.query(
    `insert into server_hairs (kind, sex, drawable, image) values ($1, $2, $3, $4)
     on conflict (kind, sex, drawable) do update set image = excluded.image`,
    [key.kind, key.sex, key.drawable, picture],
  );
  return storedHair(database, key.kind, key.sex, key.drawable);
}

export async function saveHairFlags(database: Database, kind: unknown, sex: unknown, drawable: unknown, added: unknown, enabled: unknown) {
  const key = hairKey(kind, sex, drawable);
  if (!key) return null;
  const on = added === true;
  const used = on && enabled === true;
  await database.query(
    `insert into server_hairs (kind, sex, drawable, added, enabled) values ($1, $2, $3, $4, $5)
     on conflict (kind, sex, drawable) do update set added = excluded.added, enabled = excluded.enabled`,
    [key.kind, key.sex, key.drawable, on, used],
  );
  return storedHair(database, key.kind, key.sex, key.drawable);
}

function hairTitle(value: unknown) {
  if (typeof value !== "string") return "";
  const text = value.replace(/[\u0000-\u001f]/g, "").trim().replace(/\s+/g, " ");
  if (!text || text.length > 40) return "";
  return text.charAt(0).toLocaleUpperCase("ru") + text.slice(1);
}

export async function saveHairCatalog(database: Database, value: unknown) {
  if (!Array.isArray(value)) return 0;
  const rows = value.flatMap((item) => {
    if (!item || typeof item !== "object") return [];
    const row = item as { kind?: unknown; sex?: unknown; drawable?: unknown; name?: unknown };
    const key = hairKey(row.kind, row.sex, row.drawable);
    if (!key) return [];
    return [{ ...key, name: hairTitle(row.name) }];
  });
  if (!rows.length) return 0;
  await database.query(
    `insert into server_hairs (kind, sex, drawable, name)
     select * from unnest($1::text[], $2::int[], $3::int[], $4::text[])
     on conflict (kind, sex, drawable) do update
     set name = case when server_hairs.name = '' then excluded.name else server_hairs.name end`,
    [rows.map((row) => row.kind), rows.map((row) => row.sex), rows.map((row) => row.drawable), rows.map((row) => row.name)],
  );
  return rows.length;
}

export async function saveHairName(database: Database, kind: unknown, sex: unknown, drawable: unknown, title: unknown, ai: unknown) {
  const key = hairKey(kind, sex, drawable);
  const name = hairTitle(title);
  if (!key || !name) return null;
  const byAi = ai === true;
  await database.query(
    `insert into server_hairs (kind, sex, drawable, name, ai) values ($1, $2, $3, $4, $5)
     on conflict (kind, sex, drawable) do update set name = excluded.name, ai = excluded.ai`,
    [key.kind, key.sex, key.drawable, name, byAi],
  );
  return storedHair(database, key.kind, key.sex, key.drawable);
}

const settingLimit: Record<string, number> = {
  "qrp-ai-base": 300,
  "qrp-ai-token": 512,
  "qrp-ai-model": 120,
  "qrp-booth-spots": 4000,
  "editor-pose": 400,
};

export async function writeSetting(database: Database, key: unknown, value: unknown) {
  const name = settingKey(key);
  const text = typeof value === "string" ? value.slice(0, settingLimit[name] ?? 80) : "";
  if (!name || !text) return "";
  await database.query(
    "insert into server_settings (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value",
    [name, text],
  );
  return text;
}
