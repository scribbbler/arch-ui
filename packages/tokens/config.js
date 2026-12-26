import StyleDictionary from "style-dictionary";
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { toHex } from "./scripts/color.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function tokenToCssVar(token) {
  return `--${token.path.join("-")}`;
}

/** Marked in the source: only for people's own styles, so changing it changes no component. */
const isOwnStylesOnly = (token) => token.$extensions?.["superui.unused-by-components"] === true;

const layerOf = (token) =>
  token.filePath.match(/src\/(primitive|semantic|component)\//)?.[1];

/** The token a value points to, when it points to exactly one. */
const target = (token) =>
  String(token.original?.$value).match(/^\{([^{}]+)\}$/)?.[1].split(".").join("-");

// ---------------------------------------------------------------------------
// Custom format: flat CSS variables inside :root
// A token that points to another one is written as var(), so changing the first
// also changes the second. Colors that point to the palette carry the value.
// ---------------------------------------------------------------------------

function cssValue(token, layers) {
  const name = target(token);
  const isPaletteColor = layers.get(name) === "primitive" && token.$type === "color";
  return layers.has(name) && !isPaletteColor ? `var(--${name})` : token.$value;
}

StyleDictionary.registerFormat({
  name: "superui/css-variables",
  format: ({ dictionary }) => {
    const layers = new Map(
      dictionary.allTokens.map((token) => [token.path.join("-"), layerOf(token)]),
    );
    return dictionary.allTokens
      .map((token) => `  ${tokenToCssVar(token)}: ${cssValue(token, layers)};`)
      .join("\n");
  },
});

// ---------------------------------------------------------------------------
// Custom format: JSON with alias chain preserved
// ---------------------------------------------------------------------------

StyleDictionary.registerFormat({
  name: "superui/json",
  format: ({ dictionary }) => {
    const output = {};
    for (const token of dictionary.allTokens) {
      const name = token.path.join("-");
      output[name] = {
        $value: token.$value,
        $type: token.$type,
        layer: layerOf(token),
        path: token.path,
      };
      if (isOwnStylesOnly(token)) output[name].unusedByComponents = true;
      // The palette may be written in OKLCH. Style Dictionary passes that through
      // as written, so tools that need hex, such as Figma, read this instead.
      if (token.$type === "color") output[name].hex = toHex(token.$value);
      if (token.original && token.original.$value !== token.$value) {
        output[name].original = token.original.$value;
      }
    }
    return JSON.stringify(output, null, 2) + "\n";
  },
});

// ---------------------------------------------------------------------------
// Custom format: TypeScript typed constants
// ---------------------------------------------------------------------------

StyleDictionary.registerFormat({
  name: "superui/typescript",
  format: ({ dictionary }) => {
    let ts = `/**\n * Super UI Design System — Generated Token Constants\n * Do not edit manually.\n */\n\n`;
    ts += `export const tokens = {\n`;
    for (const token of dictionary.allTokens) {
      const name = token.path.join("-");
      const camelName = name.replace(/-([a-z0-9])/g, (_, c) =>
        c.toUpperCase(),
      );
      ts += `  "${camelName}": "var(--${name})",\n`;
    }
    ts += `} as const;\n\n`;
    ts += `export type TokenName = keyof typeof tokens;\n`;
    return ts;
  },
});

// ---------------------------------------------------------------------------
// Build: Light tokens (primitives + semantic, excluding dark)
// ---------------------------------------------------------------------------

const lightConfig = {
  log: { verbosity: "silent" },
  source: [
    "src/primitive/**/*.json",
    "src/semantic/color.json",
    "src/semantic/spacing.json",
    "src/semantic/radius.json",
    "src/semantic/opacity.json",
    "src/semantic/typography.json",
    "src/semantic/shadow.json",
    "src/semantic/motion.json",
    "src/semantic/z-index.json",
    "src/semantic/border-width.json",
    "src/semantic/size.json",
    "src/component/**/*.json",
  ],
  platforms: {
    internal: {
      transformGroup: "css",
      buildPath: "build/_internal/",
      files: [
        {
          destination: "light.css",
          format: "superui/css-variables",
        },
      ],
    },
    json: {
      transformGroup: "css",
      buildPath: "build/json/",
      files: [
        {
          destination: "tokens.json",
          format: "superui/json",
        },
      ],
    },
    ts: {
      transformGroup: "css",
      buildPath: "build/ts/",
      files: [
        {
          destination: "tokens.ts",
          format: "superui/typescript",
        },
      ],
    },
  },
};

const sdLight = new StyleDictionary(lightConfig);
await sdLight.buildAllPlatforms();

// ---------------------------------------------------------------------------
// Build: Modes. Each file overrides some light tokens: dark, one per accent,
// and compact density.
// ---------------------------------------------------------------------------

const accents = readdirSync(resolve(__dirname, "src/semantic/accent"))
  .filter((file) => file.endsWith(".json") && !file.startsWith("."))
  .map((file) => file.replace(".json", ""))
  .sort((a, b) => (a === "black" ? -1 : b === "black" ? 1 : a.localeCompare(b)));

async function buildMode(file, name) {
  const sd = new StyleDictionary({
    log: { verbosity: "silent", warnings: "disabled" },
    source: [
      "src/primitive/**/*.json",
      "src/semantic/*.json",
      `src/semantic/${file}.json`,
    ],
    platforms: {
      css: {
        transformGroup: "css",
        buildPath: "build/_internal/",
        files: [
          {
            destination: `${name}.css`,
            format: "superui/css-variables",
          },
        ],
      },
    },
  });
  await sd.buildAllPlatforms();
  const names = Object.keys(flatten(readJson(`src/semantic/${file}.json`)));
  const built = declarations(readBuilt(`${name}.css`));
  return names.map((token) => `  --${token}: ${built.get(token)};`);
}

const readJson = (path) => JSON.parse(readFileSync(resolve(__dirname, path), "utf-8"));
const readBuilt = (file) =>
  readFileSync(resolve(__dirname, "build/_internal", file), "utf-8");
const declarations = (css) =>
  new Map(
    Array.from(css.matchAll(/^\s*--([\w-]+): (.+);$/gm), ([, name, value]) => [name, value]),
  );
function flatten(node, path = []) {
  if ("$value" in node) return { [path.join("-")]: node.$value };
  return Object.assign(
    {},
    ...Object.entries(node).map(([key, child]) =>
      typeof child === "object" ? flatten(child, [...path, key]) : {},
    ),
  );
}

// ---------------------------------------------------------------------------
// Assemble final CSS
// ---------------------------------------------------------------------------

const lightCSS = readBuilt("light.css");
const light = declarations(lightCSS);
const darkLines = [
  ...(await buildMode("color-dark", "dark")),
  ...(await buildMode("shadow-dark", "shadow-dark")),
];
const compactLines = await buildMode("density-compact", "density-compact");

const nameIn = (line) => line.match(/--([\w-]+)/)[1];

// The working accent tokens pick the light or the dark set by themselves.
// --on-light and --on-dark hold nothing or "initial"; var(--on-light, x) is x only
// when --on-light is "initial". This works at any nesting of theme and accent.
const isAccent = (name) => /^color-accent-(?!light-|dark-)/.test(name);
const pick = (name) => {
  const part = name.replace("color-accent-", "");
  return `var(--on-light, var(--color-accent-dark-${part})) var(--on-dark, var(--color-accent-light-${part}))`;
};
const plainDark = darkLines.filter((line) => !isAccent(nameIn(line)));
const same = (lines) =>
  lines.map((line) => {
    const name = nameIn(line);
    return `  --${name}: ${light.get(name)};`;
  });

// Every token that points to another one, written again wherever a mode starts,
// because the browser fixes var() on the element that declares it. Sizes that density
// changes are left out: they are set where density starts, and inherited from there.
// So are the shadows that dark changes.
const sized = new Set([...compactLines, ...plainDark].map(nameIn));
const linked = Array.from(light)
  .filter(([name, value]) => (value.startsWith("var(") && !sized.has(name)) || isAccent(name))
  .map(([name, value]) => `  --${name}: ${isAccent(name) ? pick(name) : value};`);

// Find motion duration tokens for reduced-motion block
const motionLines = lightCSS
  .split("\n")
  .filter(
    (line) =>
      (line.includes("--motion-duration-") ||
        line.includes("--motion-semantic-duration-")) &&
      !line.includes(": 0ms;"),
  );

let finalCSS = `/**\n * Super UI Design System — Generated Tokens\n * Do not edit manually.\n */\n\n`;
finalCSS += `:root {\n${lightCSS}\n}\n`;
const block = (selector, lines) => {
  finalCSS += `\n${selector} {\n${lines.join("\n")}\n}\n`;
};
block(`:root,\n[data-theme="light"]`, [
  "  color-scheme: light;",
  "  --on-light: ;",
  "  --on-dark: initial;",
]);
block(`[data-theme="light"]`, same(plainDark));
block(`[data-theme="dark"],\n.dark`, [
  "  color-scheme: dark;",
  "  --on-light: initial;",
  "  --on-dark: ;",
  ...plainDark,
]);
for (const accent of accents) {
  block(`[data-accent="${accent}"],\n[data-own-accent="${accent}"]`, await buildMode(`accent/${accent}`, `accent-${accent}`));
}
block(`[data-density="comfortable"]`, same(compactLines));
block(`[data-density="compact"]`, compactLines);
const everyMode = [":root", "[data-theme]", ".dark", "[data-accent]", "[data-density]"];
block(everyMode.join(",\n"), linked);

// Narrow modes. They change one part of the page and leave the rest of its theme alone.
// Both come after the linked values, so they win on an element that starts another mode too.
// See decisions/0051.
block(`[data-on-photo]`, await buildMode("surface/on-photo", "on-photo"));

/** Does this token end at an accent? */
const leadsToAccent = (name) => {
  const next = light.get(name)?.match(/^var\(--([\w-]+)\)$/)?.[1];
  return isAccent(name) || (next !== undefined && leadsToAccent(next));
};
block(`[data-own-accent]`, linked.filter((line) => leadsToAccent(nameIn(line))));

if (motionLines.length > 0) {
  const reducedMotionLines = motionLines.map((line) =>
    line.replace(/: .+;/, ": 0ms;").replace(/^ {2}/, "    "),
  );
  finalCSS += `\n@media (prefers-reduced-motion: reduce) {\n  ${everyMode.join(",\n  ")} {\n${reducedMotionLines.join("\n")}\n  }\n}\n`;
}

// ---------------------------------------------------------------------------
// Add the dark value to every JSON entry whose value changes in dark
// ---------------------------------------------------------------------------

const jsonPath = resolve(__dirname, "build/json/tokens.json");
const json = JSON.parse(readFileSync(jsonPath, "utf-8"));
const darkValues = new Map([
  ...declarations(readBuilt("dark.css")),
  ...declarations(plainDark.join("\n")),
]);
const resolveDark = (name) => {
  const value = darkValues.get(name) ?? light.get(name);
  const link = value.match(/^var\(--([\w-]+)\)$/)?.[1];
  return link ? resolveDark(link) : value;
};
const resolveLight = (name) => {
  const link = light.get(name).match(/^var\(--([\w-]+)\)$/)?.[1];
  return link ? resolveLight(link) : light.get(name);
};
for (const [name, entry] of Object.entries(json)) {
  if (entry.$type !== "color" && entry.$type !== "shadow") continue;
  const value = resolveDark(name);
  if (entry.$type === "shadow") {
    if (darkValues.has(name) || value !== resolveLight(name)) entry.dark = { $value: value };
    continue;
  }
  if (toHex(value) !== entry.hex) entry.dark = { $value: value, hex: toHex(value) };
}
writeFileSync(jsonPath, JSON.stringify(json, null, 2) + "\n");

mkdirSync(resolve(__dirname, "build/css"), { recursive: true });
writeFileSync(resolve(__dirname, "build/css/tokens.css"), finalCSS);

// ---------------------------------------------------------------------------
// Brand template: the semantic tokens that change a component, with their values
// ---------------------------------------------------------------------------

const offered = Object.keys(json).filter(
  (name) =>
    json[name].layer === "semantic" && !json[name].unusedByComponents && !isAccent(name),
);
const values = (lines) =>
  new Map(lines.map((line) => [nameIn(line), line.slice(line.indexOf(": ") + 2, -1)]));
const templateBlock = (selector, names, valueOf) =>
  `${selector} {\n${names
    .filter((name) => offered.includes(name))
    .map((name) => `  /* --${name}: ${valueOf(name)}; */`)
    .join("\n")}\n}\n`;
const dark = values(plainDark);
const compact = values(compactLines);

writeFileSync(
  resolve(__dirname, "build/css/brand-template.css"),
  `/**
 * Super UI Design System — Brand Template
 * Do not edit manually. Copy it, then change the lines you need.
 *
 * Every name here changes at least one component. Remove the comment marks around
 * a line and give it your own value.
 *
 *   @import "@superuikit/tokens/css";
 *   @import "./your-brand.css";
 *
 * - For one brand color, this prints every accent value, light and dark:
 *   node node_modules/@superuikit/tokens/scripts/accent-from-color.mjs "#7A1FA2"
 *   In React, use createTheme({ primitives: { primaryColor: "#7A1FA2" } }).
 * - A color changed in the first block also changes on a dark page, unless you set
 *   it in the dark block too.
 * - A section with its own data-theme, data-accent or data-density starts again from
 *   the linked values, those written as var().
 */

/* The page, and light sections */
${templateBlock(':root,\n[data-theme="light"]', offered, (name) => light.get(name))}
/* Dark. The dark accent values are in the block above. */
${templateBlock('[data-theme="dark"],\n.dark', [...dark.keys()], (name) => dark.get(name))}
/* Compact density */
${templateBlock('[data-density="compact"]', [...compact.keys()], (name) => compact.get(name))}`,
);

// eslint-disable-next-line no-console
console.log("✓ Token build complete");
