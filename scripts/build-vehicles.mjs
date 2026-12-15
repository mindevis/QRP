import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dump = path.join(root, "scripts", "vehicles-dump.json");
const out = path.join(root, "resources", "[qrp]", "qrp-vehicles", "src");

const kinds = {
  COMPACT: "Компактные",
  SEDAN: "Седаны",
  COUPE: "Купе",
  MUSCLE: "Маслкары",
  SPORT_CLASSIC: "Классика",
  SPORT: "Спорт",
  SUPER: "Суперкары",
  SUV: "Кроссоверы",
  OFF_ROAD: "Внедорожники",
  VAN: "Фургоны",
  MOTORCYCLE: "Мотоциклы",
  CYCLE: "Велосипеды",
  OPEN_WHEEL: "Формула",
  EMERGENCY: "Экстренные",
  SERVICE: "Служебные",
  COMMERCIAL: "Коммерческие",
  INDUSTRIAL: "Промышленные",
  UTILITY: "Утилитарные",
  MILITARY: "Военные",
  BOAT: "Лодки",
  HELICOPTER: "Вертолёты",
  PLANE: "Самолёты",
};

const data = JSON.parse(readFileSync(dump, "utf8"));
const seen = new Set();
const rows = [];
for (const row of data) {
  if (row.Type === "TRAILER" || row.Type === "TRAIN" || row.Class === "RAIL") continue;
  const model = String(row.Name || "").toLowerCase();
  const kind = kinds[row.Class];
  if (!kind || seen.has(model) || !/^[a-z0-9_]{2,32}$/.test(model)) continue;
  const display = row.DisplayName || {};
  const name = String(display.Russian || display.English || model).replace(/\s+/g, " ").trim().slice(0, 48);
  if (!name) continue;
  seen.add(model);
  rows.push([model, name, kind]);
}
const order = new Map(Object.values(kinds).map((kind, index) => [kind, index]));
rows.sort((a, b) => (order.get(a[2]) - order.get(b[2])) || a[1].localeCompare(b[1], "ru") || a[0].localeCompare(b[0]));

mkdirSync(out, { recursive: true });
const parts = ["a", "b", "c"];
const size = Math.ceil(rows.length / parts.length);
for (let index = 0; index < parts.length; index += 1) {
  const slice = rows.slice(index * size, (index + 1) * size);
  const body = slice.map((row) => `  [${JSON.stringify(row[0])}, ${JSON.stringify(row[1])}, ${JSON.stringify(row[2])}],`).join("\n");
  writeFileSync(path.join(out, `rows-${parts[index]}.ts`), `export const vehicleRows${parts[index].toUpperCase()} = [\n${body}\n] as const;\n`);
}
console.log(`vehicles ${rows.length}`);
