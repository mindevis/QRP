import { eq } from "drizzle-orm";
import { z } from "zod";
import type { Database } from "./db";
import { readSetting, writeSetting } from "./registry";
import { accounts, characters } from "./tables";

const licenseKey = z.string().regex(/^[A-Za-z0-9]{16,80}$/);
const accountName = z.string().trim().min(1).max(64);
const fivemKey = z.string().regex(/^\d{0,20}$/);

const slotsKey = "character-slots";
let characterSlots = 3;

export function readCharacterSlots() {
  return characterSlots;
}

export async function loadCharacterSlots(database: Database) {
  const saved = Number(await readSetting(database, slotsKey));
  if (Number.isInteger(saved) && saved >= 1 && saved <= 3) characterSlots = saved;
  return characterSlots;
}

export async function writeCharacterSlots(database: Database, value: unknown) {
  const slots = Number(value);
  if (!Number.isInteger(slots) || slots < 1 || slots > 3) return characterSlots;
  const saved = await writeSetting(database, slotsKey, String(slots));
  if (saved !== String(slots)) return characterSlots;
  characterSlots = slots;
  return characterSlots;
}
const span = (min: number, max: number) => z.number().int().min(min).max(max);

const lookRow = z.object({
  sex: span(0, 1),
  father: span(0, 45),
  mother: span(0, 45),
  shape: span(0, 100),
  skin: span(0, 100).optional(),
  age: span(18, 80).default(18),
  weight: span(45, 150).default(75),
  hair: span(0, 200),
  hairColor: span(0, 63),
  hairColor2: span(0, 63),
  brow: span(0, 33),
  browColor: span(0, 63),
  browOpacity: span(0, 100),
  beard: span(0, 73),
  beardColor: span(0, 63),
  beardOpacity: span(0, 100),
  makeup: span(0, 73).optional(),
  makeupColor: span(0, 63).optional(),
  makeupOpacity: span(0, 100).optional(),
  blush: span(0, 6).optional(),
  blushColor: span(0, 63).optional(),
  blushOpacity: span(0, 100).optional(),
  lipstick: span(0, 9).optional(),
  lipstickColor: span(0, 63).optional(),
  lipstickOpacity: span(0, 100).optional(),
  eyeColor: span(0, 31),
  freckles: span(0, 23),
  frecklesOpacity: span(0, 100),
  blemishes: span(0, 23).optional(),
  blemishesOpacity: span(0, 100).optional(),
  complexion: span(0, 11).optional(),
  complexionOpacity: span(0, 100).optional(),
  sun: span(0, 10).optional(),
  sunOpacity: span(0, 100).optional(),
  chest: span(0, 16).optional(),
  chestColor: span(0, 63).optional(),
  chestOpacity: span(0, 100).optional(),
  aging: span(0, 14).optional(),
  agingOpacity: span(0, 100).optional(),
  features: z.array(span(-100, 100)).length(20),
});

const characterRow = z.object({
  id: z.number().int().positive(),
  name: z.string().max(40),
  surname: z.string().max(40),
  level: z.number().int().min(0).max(999),
  cash: z.number().int().min(0).max(2_000_000_000),
  bank: z.number().int().min(0).max(2_000_000_000),
  look: lookRow,
});

export type CharacterLook = z.infer<typeof lookRow>;

function blankLook(sex: number): CharacterLook {
  return {
    sex, father: 0, mother: 21, shape: 50, skin: 50, age: 18, weight: 75, hair: 0, hairColor: 0, hairColor2: 0,
    brow: 0, browColor: 0, browOpacity: 100, beard: 0, beardColor: 0, beardOpacity: 100,
    makeup: 0, makeupColor: 0, makeupOpacity: 0, blush: 0, blushColor: 0, blushOpacity: 0, lipstick: 0, lipstickColor: 0, lipstickOpacity: 0,
    eyeColor: 0, freckles: 0, frecklesOpacity: 0, blemishes: 0, blemishesOpacity: 0, complexion: 0, complexionOpacity: 0, sun: 0, sunOpacity: 0, chest: 0, chestColor: 0, chestOpacity: 0, aging: 0, agingOpacity: 0, features: Array.from({ length: 20 }, () => 0),
  };
}

function agingFromAge(age: number) {
  if (age < 28) return { aging: 0, opacity: 0 };
  if (age < 36) return { aging: 1, opacity: 100 };
  if (age < 44) return { aging: 3, opacity: 100 };
  if (age < 52) return { aging: 6, opacity: 100 };
  if (age < 60) return { aging: 7, opacity: 100 };
  if (age < 68) return { aging: 9, opacity: 100 };
  return { aging: 12, opacity: 100 };
}

function readLook(value: unknown): CharacterLook {
  const parsed = lookRow.safeParse(value);
  const look = parsed.success ? parsed.data : blankLook(value && typeof value === "object" && (value as { sex?: unknown }).sex === 1 ? 1 : 0);
  const hair = Number.isInteger(look.hair) ? Math.min(200, Math.max(0, look.hair)) : 0;
  const freckles = Math.min(17, Math.max(0, look.freckles));
  const preset = agingFromAge(look.age);
  const female = look.sex === 1;
  const kept = look.makeup == null && look.makeupOpacity == null && female;
  return {
    ...look,
    hair,
    skin: look.skin ?? look.shape,
    freckles,
    blemishes: look.blemishes ?? 0,
    blemishesOpacity: look.blemishesOpacity ?? 0,
    complexion: look.complexion ?? 0,
    complexionOpacity: look.complexionOpacity ?? 0,
    sun: look.sun ?? 0,
    sunOpacity: look.sunOpacity ?? 0,
    chest: look.chest ?? 0,
    chestColor: look.chestColor ?? 0,
    chestOpacity: look.chestOpacity ?? 0,
    aging: look.aging ?? preset.aging,
    agingOpacity: look.agingOpacity ?? preset.opacity,
    makeup: kept ? look.beard : look.makeup ?? 0,
    makeupColor: kept ? look.beardColor : look.makeupColor ?? 0,
    makeupOpacity: kept ? look.beardOpacity : look.makeupOpacity ?? 0,
    blush: look.blush ?? 0,
    blushColor: look.blushColor ?? 0,
    blushOpacity: look.blushOpacity ?? 0,
    lipstick: look.lipstick ?? 0,
    lipstickColor: look.lipstickColor ?? 0,
    lipstickOpacity: look.lipstickOpacity ?? 0,
  };
}

async function curated(database: Database, kind: string, sex: number, drawable: number) {
  const rows = await database.query("select drawable from server_hairs where enabled = true and kind = $1 and sex = $2", [kind, sex]);
  if (!rows.length || drawable === 0) return drawable;
  return rows.some((row) => Number(row.drawable) === drawable) ? drawable : 0;
}

export async function keepEnabledHair(database: Database, look: CharacterLook) {
  const hair = await curated(database, "hair", look.sex, look.hair);
  const brow = await curated(database, "brow", look.sex, look.brow);
  const beard = look.sex === 0 ? await curated(database, "beard", 0, look.beard) : look.beard;
  const freckles = await curated(database, "freckles", look.sex, look.freckles);
  return { ...look, hair, brow, beard, freckles };
}

function splitName(full: string) {
  const clean = full.trim().replace(/\s+/g, " ");
  const gap = clean.indexOf(" ");
  if (gap <= 0) return { name: clean.slice(0, 40), surname: "" };
  return { name: clean.slice(0, gap).slice(0, 40), surname: clean.slice(gap + 1).slice(0, 40) };
}

function chosenName(value: unknown) {
  if (!value || typeof value !== "object") return null;
  const row = value as { name?: unknown; surname?: unknown };
  if (typeof row.name !== "string") return null;
  const name = row.name.replace(/[\u0000-\u001f]/g, "").trim().replace(/\s+/g, " ").slice(0, 40);
  const surname = typeof row.surname === "string" ? row.surname.replace(/[\u0000-\u001f]/g, "").trim().replace(/\s+/g, " ").slice(0, 40) : "";
  return name ? { name, surname } : null;
}

export type AccountRecord = { found: true; name: string; fivemId: string } | { found: false };
export type CharacterRecord = z.infer<typeof characterRow>;

export async function ensureAccountTables(database: Database) {
  await database.query(
    `create table if not exists accounts (
      license text primary key,
      name text not null,
      fivem_id text,
      created_at timestamptz not null default now()
    )`,
    [],
  );
  await database.query(
    `create table if not exists characters (
      id integer generated always as identity primary key,
      license text not null references accounts (license),
      name text not null,
      surname text not null,
      level integer not null default 1,
      cash integer not null default 0,
      bank integer not null default 0
    )`,
    [],
  );
  await database.query("create index if not exists characters_license_idx on characters (license)", []);
  await database.query("alter table accounts add column if not exists ui_bias double precision not null default 1", []);
  await database.query("alter table accounts add column if not exists ui_width integer", []);
  await database.query("alter table accounts add column if not exists ui_height integer", []);
  await database.query("alter table characters add column if not exists look jsonb not null default '{}'::jsonb", []);
  await database.query("create table if not exists server_items (item_id integer primary key)", []);
  await database.query("create table if not exists server_vehicles (model text primary key)", []);
  await database.query(
    `create table if not exists issued_vehicles (
      id integer generated always as identity primary key,
      model text not null,
      body integer not null,
      extra integer not null,
      net_id integer not null default 0
    )`,
    [],
  );
  await database.query("create table if not exists item_catalog (item_id integer primary key, name text not null, type text not null default '')", []);
  await database.query("create table if not exists server_settings (key text primary key, value text not null)", []);
  await database.query(
    `create table if not exists server_hairs (
      kind text not null default 'hair',
      sex smallint not null,
      drawable integer not null,
      added boolean not null default false,
      enabled boolean not null default false,
      image text not null default '',
      primary key (kind, sex, drawable)
    )`,
    [],
  );
  await database.query("alter table server_hairs add column if not exists kind text not null default 'hair'", []);
  await database.query("alter table server_hairs add column if not exists name text not null default ''", []);
  await database.query("alter table server_hairs add column if not exists ai boolean not null default false", []);
  await database.query(
    `do $$
     begin
       if exists (
         select 1 from pg_constraint
         where conname = 'server_hairs_pkey'
           and pg_get_constraintdef(oid) not like '%kind%'
       ) then
         alter table server_hairs drop constraint server_hairs_pkey;
         alter table server_hairs add primary key (kind, sex, drawable);
       end if;
     end $$`,
    [],
  );
  await database.query(
    `update characters
     set surname = left(btrim(substr(name, strpos(name, ' ') + 1)), 40),
         name = left(btrim(substr(name, 1, strpos(name, ' ') - 1)), 40)
     where surname = '' and strpos(name, ' ') > 1`,
    [],
  );
}

export async function findAccount(database: Database, license: unknown): Promise<AccountRecord> {
  const key = licenseKey.safeParse(license);
  if (!key.success) return { found: false };
  const rows = await database.orm.select().from(accounts).where(eq(accounts.license, key.data)).limit(1);
  const row = rows[0];
  if (!row) return { found: false };
  return { found: true, name: row.name, fivemId: row.fivemId ?? "" };
}

export async function saveAccount(
  database: Database,
  input: { license: string; name: string; fivemId: string },
): Promise<AccountRecord> {
  const existing = await findAccount(database, input.license);
  if (existing.found) return existing;
  const license = licenseKey.parse(input.license);
  const name = accountName.parse(input.name);
  const fivemId = fivemKey.parse(input.fivemId);
  await database.orm.insert(accounts).values({ license, name, fivemId: fivemId || null });
  return { found: true, name, fivemId };
}

export async function listCharacters(database: Database, license: unknown): Promise<CharacterRecord[]> {
  const key = licenseKey.safeParse(license);
  if (!key.success) return [];
  const rows = await database.orm
    .select({
      id: characters.id,
      name: characters.name,
      surname: characters.surname,
      level: characters.level,
      cash: characters.cash,
      bank: characters.bank,
      look: characters.look,
    })
    .from(characters)
    .where(eq(characters.license, key.data));
  return rows.flatMap((row) => {
    const parsed = characterRow.safeParse({
      id: Number(row.id),
      name: row.name,
      surname: row.surname,
      level: Number(row.level),
      cash: Number(row.cash),
      bank: Number(row.bank),
      look: readLook(row.look),
    });
    return parsed.success ? [parsed.data] : [];
  });
}

export async function countRows(database: Database) {
  const rows = await database.query(
    "select (select count(*)::int from accounts) as accounts, (select count(*)::int from characters) as characters",
    [],
  );
  const row = rows[0] ?? {};
  return {
    accounts: Number(row.accounts) || 0,
    characters: Number(row.characters) || 0,
  };
}

export async function updateCharacterLook(database: Database, license: unknown, id: unknown, look: unknown): Promise<CharacterRecord | null> {
  const key = licenseKey.safeParse(license);
  const characterId = Number(id);
  if (!key.success || !Number.isInteger(characterId) || characterId <= 0) return null;
  const appearance = await keepEnabledHair(database, readLook(look));
  const named = chosenName(look);
  const rows = await database.query(
    named
      ? `update characters set look = $3::jsonb, name = $4, surname = $5
         where id = $1 and license = $2
         returning id, name, surname, level, cash, bank, look`
      : `update characters set look = $3::jsonb
         where id = $1 and license = $2
         returning id, name, surname, level, cash, bank, look`,
    named ? [characterId, key.data, JSON.stringify(appearance), named.name, named.surname] : [characterId, key.data, JSON.stringify(appearance)],
  );
  const row = rows[0];
  if (!row) return null;
  const parsed = characterRow.safeParse({
    id: Number(row.id),
    name: row.name,
    surname: row.surname,
    level: Number(row.level),
    cash: Number(row.cash),
    bank: Number(row.bank),
    look: readLook(row.look),
  });
  return parsed.success ? parsed.data : null;
}

export async function createCharacter(database: Database, license: unknown, look: unknown): Promise<CharacterRecord | null> {
  const key = licenseKey.safeParse(license);
  if (!key.success) return null;
  const account = await findAccount(database, key.data);
  if (!account.found) return null;
  const existing = await listCharacters(database, key.data);
  if (existing.length >= characterSlots) return null;
  const parts = chosenName(look) ?? splitName(account.name);
  const appearance = await keepEnabledHair(database, readLook(look));
  const rows = await database.query(
    `insert into characters (license, name, surname, level, cash, bank, look)
     values ($1, $2, $3, 1, 0, 0, $4::jsonb)
     returning id, name, surname, level, cash, bank, look`,
    [key.data, parts.name, parts.surname, JSON.stringify(appearance)],
  );
  const row = rows[0];
  if (!row) return null;
  const parsed = characterRow.safeParse({
    id: Number(row.id),
    name: row.name,
    surname: row.surname,
    level: Number(row.level),
    cash: Number(row.cash),
    bank: Number(row.bank),
    look: readLook(row.look),
  });
  return parsed.success ? parsed.data : null;
}
