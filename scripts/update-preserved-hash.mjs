#!/usr/bin/env node
/**
 * Actualiza el SHA-256 de uno o varios archivos de docs/ en el manifiesto de
 * preservación (legacy/asset-sha256.json).
 *
 * Uso:
 *   node scripts/update-preserved-hash.mjs docs/pages/017.json
 *   node scripts/update-preserved-hash.mjs docs/pages/017.json docs/cover.webp
 *
 * Solo toca las entradas indicadas. No regenera el manifiesto completo: una
 * revisión editorial intencional se registra archivo por archivo, y el commit
 * debe explicar el motivo.
 */
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const MANIFEST = resolve("legacy/asset-sha256.json");
const DOCS = resolve("docs");

const args = process.argv.slice(2).filter((a) => a !== "--");
if (args.length === 0) {
  console.error(
    "Uso: node scripts/update-preserved-hash.mjs docs/pages/017.json [...]",
  );
  process.exit(1);
}
if (!existsSync(MANIFEST)) {
  console.error(`No se encontró ${MANIFEST}. Ejecuta el script desde la raíz del repo.`);
  process.exit(1);
}

const raw = readFileSync(MANIFEST, "utf8");
const eol = raw.includes("\r\n") ? "\r\n" : "\n";
const manifest = JSON.parse(raw);

let changed = 0;
let failures = 0;

for (const arg of args) {
  const rel = arg
    .replace(/\\/g, "/")
    .replace(/^\.\//, "")
    .replace(/^docs\//, "");

  if (!Object.prototype.hasOwnProperty.call(manifest, rel)) {
    console.error(`✗ ${rel}: no existe en el manifiesto (¿ruta mal escrita?)`);
    failures += 1;
    continue;
  }

  const file = resolve(DOCS, rel);
  if (!existsSync(file)) {
    console.error(`✗ ${rel}: el archivo no existe en docs/`);
    failures += 1;
    continue;
  }

  const sha = createHash("sha256").update(readFileSync(file)).digest("hex");
  if (manifest[rel] === sha) {
    console.log(`= ${rel}: sin cambios`);
    continue;
  }

  manifest[rel] = sha;
  changed += 1;
  console.log(`✓ ${rel} → ${sha}`);
}

if (changed > 0) {
  const text = JSON.stringify(manifest, null, 2).replace(/\n/g, eol);
  writeFileSync(MANIFEST, text + eol);
  console.log(`\nManifiesto actualizado: ${changed} entrada(s).`);
} else {
  console.log("\nManifiesto sin cambios.");
}

if (failures > 0) {
  console.error(`\n${failures} ruta(s) fallida(s).`);
  process.exit(1);
}
