import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "resources", "[qrp]", "qrp-vehicles");
const out = join(root, "nui", "vehicles");
await mkdir(out, { recursive: true });

const models = new Set();
for (const name of ["rows-a.ts", "rows-b.ts", "rows-c.ts"]) {
  const text = await readFile(join(root, "src", name), "utf8");
  for (const match of text.matchAll(/\["([a-z0-9_]{2,32})"/g)) models.add(match[1]);
}

const missing = [];
const queue = [...models];
let saved = 0;

async function pull(model) {
  const file = join(out, `${model}.webp`);
  try {
    const current = await readFile(file);
    if (current.length > 1000) return;
  } catch {
    // not downloaded yet
  }
  const response = await fetch(`https://docs.fivem.net/vehicles/${model}.webp`);
  if (!response.ok) {
    missing.push(model);
    return;
  }
  const bytes = Buffer.from(await response.arrayBuffer());
  if (bytes.length < 1000 || !response.headers.get("content-type")?.includes("webp")) {
    missing.push(model);
    return;
  }
  await writeFile(file, bytes);
  saved += 1;
}

const workers = Array.from({ length: 16 }, async () => {
  while (queue.length) {
    const model = queue.pop();
    if (model) await pull(model);
  }
});
await Promise.all(workers);
console.log(`vehicles ${models.size} saved ${saved} missing ${missing.length}`);
if (missing.length) console.log(missing.join(" "));
