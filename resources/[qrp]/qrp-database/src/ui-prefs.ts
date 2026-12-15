import { clampBias, readScreen } from "../../qrp-core/src/ui-scale";
import type { Database } from "./db";

const licenseKey = /^[A-Za-z0-9]{16,80}$/;

export type UiPreference = {
  bias: number;
  width: number;
  height: number;
  found: boolean;
};

function empty(): UiPreference {
  return { bias: 1, width: 0, height: 0, found: false };
}

function preference(row: Record<string, unknown> | undefined, fallback: { width: number; height: number }): UiPreference {
  if (!row) return { ...empty(), width: fallback.width, height: fallback.height };
  const width = Math.round(Number(row.ui_width));
  const height = Math.round(Number(row.ui_height));
  return {
    bias: clampBias(row.ui_bias),
    width: Number.isInteger(width) && width > 0 ? width : fallback.width,
    height: Number.isInteger(height) && height > 0 ? height : fallback.height,
    found: true,
  };
}

export async function readUi(database: Database, license: unknown): Promise<UiPreference> {
  if (typeof license !== "string" || !licenseKey.test(license)) return empty();
  const rows = await database.query("select ui_bias, ui_width, ui_height from accounts where license = $1", [license]);
  return preference(rows[0], { width: 0, height: 0 });
}

export async function syncUi(database: Database, license: unknown, width: unknown, height: unknown): Promise<UiPreference> {
  const size = readScreen(width, height);
  if (typeof license !== "string" || !licenseKey.test(license)) return { ...empty(), ...size };
  const rows = await database.query(
    `update accounts
     set ui_width = case when $2 > 0 then $2 else ui_width end,
         ui_height = case when $3 > 0 then $3 else ui_height end
     where license = $1
     returning ui_bias, ui_width, ui_height`,
    [license, size.width, size.height],
  );
  return preference(rows[0], size);
}

export async function writeUiBias(database: Database, license: unknown, bias: unknown, width: unknown, height: unknown): Promise<UiPreference> {
  const size = readScreen(width, height);
  const next = clampBias(bias);
  if (typeof license !== "string" || !licenseKey.test(license)) {
    return { bias: next, width: size.width, height: size.height, found: false };
  }
  const rows = await database.query(
    `update accounts
     set ui_bias = $2,
         ui_width = case when $3 > 0 then $3 else ui_width end,
         ui_height = case when $4 > 0 then $4 else ui_height end
     where license = $1
     returning ui_bias, ui_width, ui_height`,
    [license, next, size.width, size.height],
  );
  if (!rows[0]) return { bias: next, width: size.width, height: size.height, found: false };
  return preference(rows[0], size);
}
