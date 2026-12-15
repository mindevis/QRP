import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const csvPath = path.join(root, "storybook", "scripts", "mlo-interiors.csv");
const outPath = path.join(root, "resources", "[qrp]", "qrp-interiors", "src", "catalog.ts");

function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = "";
  let quote = false;
  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    if (quote) {
      if (char === "\"" && text[i + 1] === "\"") {
        cell += "\"";
        i += 1;
      } else if (char === "\"") quote = false;
      else cell += char;
    } else if (char === "\"") quote = true;
    else if (char === ",") {
      row.push(cell);
      cell = "";
    } else if (char === "\n") {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else if (char !== "\r") cell += char;
  }
  if (cell || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows;
}

function tabOf(name) {
  const text = name.toLowerCase();
  if (/apa_|apartment|apt_|mp_h_|highend|condo|int_placement/.test(text)) return "Квартиры";
  if (/house|mansion|villa|ranch|franklin|michael|trevor|motel|v_res_|bungalow/.test(text)) return "Дома";
  if (/shop|store|clothes|cloth|barber|tattoo|ammu|binco|suburban|ponson|ltd_|gunclub|showroom|dealership|supermarket|247/.test(text)) return "Магазины";
  if (/police|fib|sheriff|prison|jail|hospital|coroner|fire|army|iaa|mrpd|lspd|noose/.test(text)) return "Службы";
  if (/casino|club|strip|yacht|cinema|arena|golf|bahama|vanilla|tequila|comedy|nightclub|arcade|bar_/.test(text)) return "Отдых";
  return "Остальные";
}

function slug(name, used) {
  const base = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 36) || "room";
  let id = base === "michael" ? "michael-house" : base;
  let n = 2;
  while (used.has(id)) {
    id = `${base.slice(0, 32)}-${n}`;
    n += 1;
  }
  used.add(id);
  return id;
}

const table = parseCsv(readFileSync(csvPath, "utf8"));
const header = table[0] ?? [];
const nameAt = header.indexOf("name");
const xAt = header.indexOf("x");
const yAt = header.indexOf("y");
const zAt = header.indexOf("z");
const placeAt = header.indexOf("district");
const used = new Set(["michael"]);
const rooms = [{
  id: "michael",
  name: "Гардероб Майкла",
  tab: "Дома",
  place: "Портола-драйв",
  x: -811.7,
  y: 175.1,
  z: 76.7,
  h: 110,
  ipl: "v_michael",
}];

for (const cells of table.slice(1)) {
  const name = (cells[nameAt] ?? "").trim();
  const x = Number(cells[xAt]);
  const y = Number(cells[yAt]);
  const z = Number(cells[zAt]);
  if (!name || ![x, y, z].every(Number.isFinite)) continue;
  rooms.push({
    id: slug(name, used),
    name: name.replace(/_/g, " ").replace(/\s+/g, " ").trim().slice(0, 80),
    tab: tabOf(name),
    place: (cells[placeAt] ?? "").trim().slice(0, 80),
    x,
    y,
    z,
    h: 0,
    ipl: name.slice(0, 64),
  });
}

const body = rooms.map((room) => `  { id: ${JSON.stringify(room.id)}, name: ${JSON.stringify(room.name)}, tab: ${JSON.stringify(room.tab)}, place: ${JSON.stringify(room.place)}, x: ${room.x}, y: ${room.y}, z: ${room.z}, h: ${room.h}, ipl: ${JSON.stringify(room.ipl)} },`).join("\n");
const source = `export type InteriorRow = {
  id: string;
  name: string;
  tab: string;
  place: string;
  x: number;
  y: number;
  z: number;
  h: number;
  ipl: string;
};

export const interiorTabs = ["Дома", "Квартиры", "Магазины", "Службы", "Отдых", "Остальные"] as const;

export const interiorRows: InteriorRow[] = [
${body}
];
`;
writeFileSync(outPath, source);
const counts = Object.fromEntries(interiorTabsSafe(rooms));
console.log(`rooms=${rooms.length}`, counts);

function interiorTabsSafe(list) {
  const tally = new Map();
  for (const room of list) tally.set(room.tab, (tally.get(room.tab) ?? 0) + 1);
  return tally;
}
