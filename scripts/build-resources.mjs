import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import esbuild from "esbuild";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const qrp = path.join(root, "resources", "[qrp]");

const bundles = [
  ["qrp-core/src/server.ts", "qrp-core/dist/server.js"],
  ["qrp-core/src/client.ts", "qrp-core/dist/client.js"],
  ["qrp-auth/src/server.ts", "qrp-auth/dist/server.js"],
  ["qrp-auth/src/client.ts", "qrp-auth/dist/client.js"],
  ["qrp-radio/src/server.ts", "qrp-radio/dist/server.js"],
  ["qrp-news/src/server.ts", "qrp-news/dist/server.js"],
  ["qrp-auth/src/loading/screen.ts", "qrp-auth/nui/loading/app.js"],
  ["qrp-characters/src/server.ts", "qrp-characters/dist/server.js"],
  ["qrp-characters/src/client.ts", "qrp-characters/dist/client.js"],
  ["qrp-characters/nui/src/app.ts", "qrp-characters/nui/app.js"],
  ["qrp-admin/src/server.ts", "qrp-admin/dist/server.js"],
  ["qrp-admin/src/client.ts", "qrp-admin/dist/client.js"],
  ["qrp-admin/nui/src/app.ts", "qrp-admin/nui/app.js"],
  ["qrp-items/src/server.ts", "qrp-items/dist/server.js"],
  ["qrp-interiors/src/server.ts", "qrp-interiors/dist/server.js"],
  ["qrp-interiors/src/client.ts", "qrp-interiors/dist/client.js"],
  ["qrp-ai/src/server.ts", "qrp-ai/dist/server.js"],
  ["qrp-commands/src/server.ts", "qrp-commands/dist/server.js"],
  ["qrp-commands/src/client.ts", "qrp-commands/dist/client.js"],
  ["qrp-vehicles/src/server.ts", "qrp-vehicles/dist/server.js"],
  ["qrp-vehicles/src/client.ts", "qrp-vehicles/dist/client.js"],
  ["qrp-menu/src/server.ts", "qrp-menu/dist/server.js"],
  ["qrp-menu/src/client.ts", "qrp-menu/dist/client.js"],
  ["qrp-menu/nui/src/app.ts", "qrp-menu/nui/app.js"],
];

const nodeBundles = [
  ["qrp-database/src/server.ts", "qrp-database/dist/server.js"],
];

for (const [entry, outfile] of bundles) {
  const destination = path.join(qrp, outfile);
  mkdirSync(path.dirname(destination), { recursive: true });
  await esbuild.build({
    entryPoints: [path.join(qrp, entry)],
    outfile: destination,
    bundle: true,
    format: "iife",
    platform: "browser",
    target: "es2021",
    legalComments: "none",
  });
}

for (const [entry, outfile] of nodeBundles) {
  const destination = path.join(qrp, outfile);
  mkdirSync(path.dirname(destination), { recursive: true });
  await esbuild.build({
    entryPoints: [path.join(qrp, entry)],
    outfile: destination,
    bundle: true,
    format: "iife",
    platform: "node",
    target: "node22",
    external: ["pg-native"],
    legalComments: "none",
  });
  markPostgresHandshake(destination);
}

// pg keeps MD5 for the legacy PostgreSQL authentication handshake. qRP does not store passwords.
function markPostgresHandshake(file) {
  const note = " // codeql[js/insufficient-password-hash] PostgreSQL authentication handshake, not a stored password.";
  const lines = [
    'return nodeCrypto.createHash("md5").update(string4, "utf-8").digest("hex");',
    'const hash2 = await subtleCrypto.digest("MD5", data);',
  ];
  let source = readFileSync(file, "utf8");
  for (const line of lines) {
    if (source.includes(line + note)) continue;
    if (!source.includes(line)) throw new Error(`qrp-database bundle is missing the pg handshake line: ${line}`);
    source = source.replace(line, line + note);
  }
  writeFileSync(file, source);
}

const logoFrom = path.join(qrp, "qrp-core", "nui", "assets", "qrp-logo.svg");
const logoTo = path.join(qrp, "qrp-auth", "nui", "loading", "assets", "qrp-logo.svg");
mkdirSync(path.dirname(logoTo), { recursive: true });
cpSync(logoFrom, logoTo);

const trackFrom = path.join(qrp, "qrp-radio", "assets", "qrp-fm.mp3");
const trackTo = path.join(qrp, "qrp-auth", "nui", "loading", "assets", "qrp-fm.mp3");
if (existsSync(trackFrom)) cpSync(trackFrom, trackTo);
