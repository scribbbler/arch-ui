/**
 * Token validation script.
 * Validates:
 * 1. Each layer only uses the layers it may use, and holds no raw values
 * 2. CSS and JSON outputs exist and are in sync
 * 3. Alias chains are valid
 *
 * Run as part of `tokens:build`.
 */

import { readFileSync, readdirSync, existsSync } from "node:fs";
import { basename, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, "..");
const errors: string[] = [];

// ---------------------------------------------------------------------------
// 1. Validate the layers
//    primitive  raw values only
//    semantic   one reference to a primitive or to another semantic token
//    component  one reference to a semantic token
//    A mode file (dark, accent, density, on a photo) may only override tokens that exist.
// ---------------------------------------------------------------------------

type Layer = "primitive" | "semantic" | "component";
interface Entry { name: string; value: string; file: string; layer: Layer }

function readLayer(layer: Layer): Entry[] {
  const dir = resolve(root, "src", layer);
  if (!existsSync(dir)) {
    errors.push(`[missing] Token folder not found: src/${layer}`);
    return [];
  }
  return (readdirSync(dir, { recursive: true }) as string[])
    .filter((file) => file.endsWith(".json") && !basename(file).startsWith("."))
    .flatMap((file) => {
      const walk = (node: Record<string, unknown>, path: string[]): Entry[] =>
        "$value" in node
          ? [{ name: path.join("."), value: String(node.$value), file: `${layer}/${file}`, layer }]
          : Object.entries(node).flatMap(([key, child]) =>
              typeof child === "object" && child !== null
                ? walk(child as Record<string, unknown>, [...path, key])
                : [],
            );
      return walk(JSON.parse(readFileSync(resolve(dir, file), "utf-8")), []);
    });
}

const isMode = (file: string) =>
  /^semantic\/(accent\/|surface\/|color-dark|shadow-dark|density-)/.test(file);
const entries = (["primitive", "semantic", "component"] as const).flatMap(readLayer);
const base = new Map<string, Entry>();
for (const entry of entries) {
  if (isMode(entry.file)) continue;
  const earlier = base.get(entry.name);
  if (earlier) errors.push(`[duplicate] ${entry.name} is in ${earlier.file} and ${entry.file}`);
  base.set(entry.name, entry);
}

const mayUse: Record<Layer, Layer[]> = {
  primitive: [],
  semantic: ["primitive", "semantic"],
  component: ["semantic"],
};
for (const entry of entries) {
  const link = entry.value.match(/^\{([^{}]+)\}$/)?.[1];
  const where = `${entry.name} in ${entry.file}`;
  if (isMode(entry.file) && !base.has(entry.name)) {
    errors.push(`[mode] ${where} overrides a token that does not exist`);
  }
  if (entry.layer === "primitive") {
    if (entry.value.includes("{")) errors.push(`[primitive] ${where} must hold a raw value`);
    continue;
  }
  if (!link) {
    errors.push(`[${entry.layer}] Raw value "${entry.value}" at ${where}. Point to a token instead.`);
    continue;
  }
  const used = base.get(link);
  if (!used) errors.push(`[broken] ${where} points to ${link}, which does not exist`);
  else if (!mayUse[entry.layer].includes(used.layer)) {
    errors.push(`[${entry.layer}] ${where} points to the ${used.layer} token ${link}`);
  }
}

// ---------------------------------------------------------------------------
// 2. Validate build outputs exist
// ---------------------------------------------------------------------------

const requiredOutputs = [
  "build/css/tokens.css",
  "build/css/brand-template.css",
  "build/json/tokens.json",
  "build/ts/tokens.ts",
];

for (const output of requiredOutputs) {
  const filePath = resolve(root, output);
  if (!existsSync(filePath)) {
    errors.push(`[missing] Build output not found: ${output}`);
  }
}

// ---------------------------------------------------------------------------
// 3. Validate CSS and JSON are in sync (same token count for light tokens)
// ---------------------------------------------------------------------------

const cssPath = resolve(root, "build/css/tokens.css");
const jsonPath = resolve(root, "build/json/tokens.json");

if (existsSync(cssPath) && existsSync(jsonPath)) {
  const cssContent = readFileSync(cssPath, "utf-8");
  const jsonContent = JSON.parse(readFileSync(jsonPath, "utf-8"));

  // Count CSS custom properties in :root block
  const rootMatch = cssContent.match(/:root \{([^}]+)\}/);
  if (rootMatch) {
    const cssTokenCount = (rootMatch[1].match(/--[\w-]+:/g) || []).length;
    const jsonTokenCount = Object.keys(jsonContent).length;

    if (cssTokenCount !== jsonTokenCount) {
      errors.push(
        `[sync] CSS has ${cssTokenCount} tokens in :root, JSON has ${jsonTokenCount} tokens. ` +
          `These should match.`,
      );
    }
  }
}

// ---------------------------------------------------------------------------
// Report
// ---------------------------------------------------------------------------

if (errors.length > 0) {
  // eslint-disable-next-line no-console
  console.error(`\n✗ Token validation failed with ${errors.length} error(s):\n`);
  for (const error of errors) {
    // eslint-disable-next-line no-console
    console.error(`  ${error}`);
  }
  process.exit(1);
} else {
  // eslint-disable-next-line no-console
  console.log("✓ Token validation passed");
}
