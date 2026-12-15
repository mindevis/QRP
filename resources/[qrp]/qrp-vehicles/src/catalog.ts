import { vehicleColors as swatches } from "./colors";
import { vehicleRowsA } from "./rows-a";
import { vehicleRowsB } from "./rows-b";
import { vehicleRowsC } from "./rows-c";

export type GameVehicle = { model: string; name: string; kind: string };
export type VehicleColor = { id: number; hex: string };

function listed(rows: ReadonlyArray<readonly [string, string, string]>): GameVehicle[] {
  return rows.map(([model, name, kind]) => ({ model, name, kind }));
}

export const vehicleCatalog = [...listed(vehicleRowsA), ...listed(vehicleRowsB), ...listed(vehicleRowsC)];

export const vehicleColors: VehicleColor[] = swatches.map(([id, hex]) => ({ id, hex }));

const models = new Set(vehicleCatalog.map((row) => row.model));
const colors = new Set(vehicleColors.map((row) => row.id));

export function vehicleKnown(model: unknown) {
  return typeof model === "string" && models.has(model.toLowerCase());
}

export function colorKnown(id: unknown) {
  const color = Number(id);
  return Number.isInteger(color) && colors.has(color);
}

export function vehicleKinds() {
  const kinds: string[] = [];
  for (const row of vehicleCatalog) {
    if (!kinds.includes(row.kind)) kinds.push(row.kind);
  }
  return kinds;
}
