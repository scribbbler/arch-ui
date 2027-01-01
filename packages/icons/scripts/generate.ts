/**
 * Generates the icon components from Google's Material Symbols (Outlined, weight 400, 24px).
 *
 * The drawings come from @iconify-json/material-symbols, a development dependency only.
 * The output goes to dist/, which is not committed. `pnpm install` runs this through the
 * `prepare` script. To move to newer icons, run `pnpm --filter @superuikit/icons update-icons`.
 */

import {
  copyFileSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  EXCLUDED,
  MIRRORED,
  NOT_GOOGLE_NAMES,
  UNCATEGORISED,
} from "./config";
import legacyNames from "./legacy-names.json";

interface IconEntry {
  body?: string;
  parent?: string;
}

interface IconSet {
  icons: Record<string, IconEntry>;
  aliases: Record<string, IconEntry>;
}

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const dist = resolve(root, "dist");
const require = createRequire(import.meta.url);
const SOURCE = "@iconify-json/material-symbols";

function readSource<T>(file: string): T {
  return JSON.parse(
    readFileSync(require.resolve(`${SOURCE}/${file}`), "utf-8"),
  ) as T;
}

const { icons, aliases } = readSource<IconSet>("icons.json");
const { categories } = readSource<{ categories: Record<string, string[]> }>(
  "metadata.json",
);
const { version } = readSource<{ version: string }>("package.json");

/** Returns the path data for a source icon. Fails on anything but a single path. */
function readPath(sourceName: string): string {
  const entry = icons[sourceName] ?? aliases[sourceName];
  if (entry?.parent) return readPath(entry.parent);
  const match = entry?.body?.match(
    /^<path fill="currentColor" d="([^"]+)"\/>$/,
  );
  if (!match)
    throw new Error(`Unexpected or missing drawing for "${sourceName}"`);
  return match[1];
}

/** "arrow_back" and "arrow-back" become "ArrowBackIcon"; "360" becomes "_360Icon". */
function toComponentName(name: string): string {
  const pascal = name
    .split(/[-_]/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("");
  return `${/^\d/.test(pascal) ? "_" : ""}${pascal}Icon`;
}

// The categories list Google's current icons, once for each style. Keep the unsuffixed name.
const symbols = [
  ...new Set(
    Object.values(categories)
      .flat()
      .filter((name) => !/-(outline|rounded|sharp)$/.test(name))
      .concat(UNCATEGORISED)
      .map((name) => name.replaceAll("-", "_")),
  ),
]
  .filter((name) => !EXCLUDED.has(name) && !NOT_GOOGLE_NAMES.has(name))
  .sort();

rmSync(resolve(dist, "icons"), { recursive: true, force: true });
mkdirSync(resolve(dist, "icons"), { recursive: true });

const seen = new Map<string, string>();
const componentFor = new Map<string, string>();
const indexJs: string[] = [];
const indexTypes: string[] = [];
const catalogue: {
  name: string;
  symbol: string;
  sameFilled?: true;
  aliases?: string[];
}[] = [];

function register(component: string, origin: string): void {
  // Some file systems ignore case, so names must differ by more than that.
  const key = component.toLowerCase();
  const existing = seen.get(key);
  if (existing)
    throw new Error(`"${origin}" and "${existing}" both become ${component}`);
  seen.set(key, origin);
  indexJs.push(`export { ${component} } from "./icons/${component}.js";`);
  indexTypes.push(`export { ${component} } from "./icons/${component}.js";`);
}

function write(component: string, js: string, types: string): void {
  writeFileSync(resolve(dist, `icons/${component}.js`), js);
  writeFileSync(resolve(dist, `icons/${component}.d.ts`), types);
}

for (const symbol of symbols) {
  const component = toComponentName(symbol);
  register(component, symbol);
  componentFor.set(symbol, component);

  const sourceName = symbol.replaceAll("_", "-");
  const filled = readPath(sourceName);
  const outlined = readPath(`${sourceName}-outline`);
  const isSame = filled === outlined;

  const definition = [
    `name: "${component}"`,
    `outlined: "${outlined}"`,
    ...(isSame ? [] : [`filled: "${filled}"`]),
    ...(MIRRORED.has(symbol) ? ["rtl: true"] : []),
  ].join(", ");

  write(
    component,
    `// Material Symbols "${symbol}" by Google, Apache-2.0. Modified: converted to a React component.\n` +
      `import { createIcon } from "../createIcon.js";\n` +
      `export const ${component} = /* @__PURE__ */ createIcon({ ${definition} });\n`,
    `import type { IconComponent } from "../createIcon.js";\n` +
      `/** Material Symbols "${symbol}".${isSame ? " Looks the same with and without `filled`." : ""} */\n` +
      `export declare const ${component}: IconComponent;\n`,
  );
  catalogue.push({
    name: component,
    symbol,
    ...(isSame ? { sameFilled: true as const } : {}),
  });
}

// Names from before the move to Material Symbols. They keep working and point at the new icon.
const bySymbol = new Map(catalogue.map((entry) => [entry.symbol, entry]));
for (const [legacyName, symbol] of Object.entries(legacyNames)) {
  const target = componentFor.get(symbol);
  if (!target)
    throw new Error(
      `Legacy name "${legacyName}" points at unknown symbol "${symbol}"`,
    );
  const component = toComponentName(legacyName);
  register(component, legacyName);
  write(
    component,
    `export { ${target} as ${component} } from "./${target}.js";\n`,
    `import type { IconComponent } from "../createIcon.js";\n` +
      `/** @deprecated Use ${target}. */\n` +
      `export declare const ${component}: IconComponent;\n`,
  );
  const entry = bySymbol.get(symbol);
  if (entry) (entry.aliases ??= []).push(component);
}

const banner = `// Generated from ${SOURCE}@${version}. Do not edit.\n`;
writeFileSync(
  resolve(dist, "index.js"),
  `${banner}export { Icon } from "./Icon.js";\nexport { createIcon } from "./createIcon.js";\n${indexJs.join("\n")}\n`,
);
writeFileSync(
  resolve(dist, "index.d.ts"),
  `${banner}export { Icon, type IconProps, type IconSize } from "./Icon.js";\n` +
    `export { createIcon, type IconComponent, type IconDefinition } from "./createIcon.js";\n${indexTypes.join("\n")}\n`,
);
writeFileSync(resolve(dist, "catalogue.json"), JSON.stringify(catalogue));
copyFileSync(resolve(root, "src/icons.css"), resolve(dist, "icons.css"));

const same = catalogue.filter((entry) => entry.sameFilled).length;
// eslint-disable-next-line no-console
console.log(
  `Generated ${catalogue.length} icons (${same} look the same filled) and ${Object.keys(legacyNames).length} legacy names from ${SOURCE}@${version}`,
);
