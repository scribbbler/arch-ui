#!/usr/bin/env node
/**
 * Fails if the old product name is left anywhere it should not be.
 *   node scripts/rename-check.mjs [folder]
 * Exit codes: 0 clean, 1 old name found, 2 could not run.
 */
import { execFileSync } from "node:child_process";
import { existsSync, lstatSync, readFileSync, realpathSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

/** Files that may keep the old name, and why. Keep this list short. */
export const ALLOWED_FILES = [
  [/^\.beads\//, "task history: the ids start with the old name and cannot change"],
  [/^decisions\/00(0\d|1[0-7])-[^/]*\.md$/, "decision records older than the rename are history"],
  [/^decisions\/0018-[^/]*\.md$/, "the record that explains the rename"],
  [/^\.changeset\/rename-to-super-ui\.md$/, "the release note that explains the rename"],
  [/(^|\/)CHANGELOG\.md$/, "release history of a package"],
  [/^scripts\/rename-(run|check|switch-links)\.mjs$/, "the rename tools look for the old name"],
  [/^scripts\/rename-links\.json$/, "the one list of addresses still to be switched"],
];

/** Single lines that may keep the old name, and why. */
export const ALLOWED_LINES = [
  ["decisions/README.md", /^> Records before 0018 /, "tells readers of old records what the old name means"],
];

/** "arch-" compounds that are plain English or an operating system. */
export const ENGLISH =
  "arch-(?:specific|based|shaped|like|linux|enabled|support|dependent|independent|rival|enemy|nemesis|top|way)(?![\\w-])";

/**
 * What counts as the old name. "architecture", "search", "March", "archive",
 * "hierarchy" and process.arch match none of these.
 */
export const OLD_NAME = [
  /@arch(?:-ui)?\//gi,
  /(?<![A-Za-z])arch[-_. ]?ui(?![a-z])/gi,
  new RegExp(`(?<![A-Za-z0-9])(?!${ENGLISH})arch-(?!\\s|$)`, "g"),
  /(?<![A-Za-z])arch_(?=[a-z])/g,
  /(?<![A-Za-z0-9_])arch(?=[A-Z])/g,
  /(?<![A-Za-z0-9_@./-])arch\/(?=[a-z])/g,
  /(?<=["'`])arch[:.](?=[a-z])/g,
  /(?<=data-)arch(?![a-z])/g,
  /(?<=@layer\s(?:[\w., -]*[\s,])?)arch(?![a-z-])/g,
  /(?<=eslint-plugin-)arch(?![a-z])/g,
  /(?<![A-Za-z])Arch(?=[A-Z][a-z])(?!Icon(?![a-z]))/g,
  /(?<=[a-z0-9_])Arch(?=[A-Z][a-z]|$)/g,
  /(?<![A-Za-z0-9_])arch(?=\s+design\s+system\b)/gi,
  /(?<![A-Za-z0-9_])Arch(?![A-Za-z0-9_]| Linux)/g,
];

/** Icons are named after things. A bare "Arch" there is a picture of one. */
const isIconFile = (file) => file.startsWith("packages/icons/");
const BARE_WORD = OLD_NAME.at(-1);

const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Patterns for the addresses that wait for the real rename. */
export function linkPatterns(links) {
  if (!links || links.status !== "waiting") return [];
  const site = new URL(links.site);
  const path = escape(site.pathname.replace(/\/$/, ""));
  return [
    new RegExp(`(?<![\\w-])${escape(links.repo)}(?![\\w-])`, "g"),
    new RegExp(`${escape(site.origin)}${path}(?![\\w-])`, "g"),
    new RegExp(`(?<=BASE_(?:URL|PATH):\\s*["']?)${path}(?![\\w-])`, "g"),
    new RegExp(`${escape(links.fallbackSite)}(?![\\w-])`, "g"),
  ];
}

export function readLinks(folder) {
  const file = [join(folder, "scripts/rename-links.json"), join(here, "rename-links.json")].find(existsSync);
  return file ? JSON.parse(readFileSync(file, "utf8")) : null;
}

export function listFiles(folder) {
  const out = execFileSync("git", ["ls-files", "-co", "--exclude-standard", "-z"], {
    cwd: folder,
    maxBuffer: 1 << 28,
  }).toString("utf8");
  return [...new Set(out.split("\0"))].filter((file) => {
    if (!file) return false;
    const stat = lstatSync(join(folder, file), { throwIfNoEntry: false });
    return stat?.isFile() ?? false;
  });
}

/** Text of a file, or null for pictures and other binary files. */
export function readText(path) {
  const bytes = readFileSync(path);
  if (bytes.includes(0)) return null;
  const text = bytes.toString("utf8");
  return Buffer.from(text, "utf8").equals(bytes) ? text : null;
}

export function findOldName(folder) {
  const links = linkPatterns(readLinks(folder));
  const found = [];
  const allowed = new Map();
  const allow = (why) => allowed.set(why, (allowed.get(why) ?? 0) + 1);
  for (const file of listFiles(folder)) {
    const patterns = isIconFile(file) ? OLD_NAME.filter((p) => p !== BARE_WORD) : OLD_NAME;
    const matches = (text) => patterns.some((p) => text.search(p) !== -1);
    const fileRule = ALLOWED_FILES.find(([pattern]) => pattern.test(file));
    if (!fileRule && matches(file)) found.push({ file, line: 0, text: "(file or folder name)" });
    const text = readText(join(folder, file));
    if (text === null) continue;
    text.split("\n").forEach((raw, index) => {
      if (!/arch/i.test(raw) || !matches(raw)) return;
      if (fileRule) return allow(fileRule[1]);
      const lineRule = ALLOWED_LINES.find(([name, pattern]) => name === file && pattern.test(raw));
      if (lineRule) return allow(lineRule[2]);
      const rest = links.reduce((line, p) => line.replace(p, "<link>"), raw);
      if (!matches(rest)) return allow("address that waits for the real GitHub and website rename");
      found.push({ file, line: index + 1, text: rest.trim().slice(0, 160) });
    });
  }
  return { found, allowed };
}

function main() {
  const folder = resolve(process.argv[2] ?? process.cwd());
  const say = (line) => process.stdout.write(`${line}\n`);
  let result;
  try {
    result = findOldName(folder);
  } catch (error) {
    process.stderr.write(`Could not check ${folder}: ${error.message}\n`);
    process.exit(2);
  }
  say("Allowed to stay:");
  for (const [why, count] of result.allowed) say(`  ${count} line(s): ${why}`);
  if (result.found.length === 0) {
    say("OK: the old name is not used anywhere else.");
    return;
  }
  say(`\nFAILED: ${result.found.length} place(s) still use the old name:`);
  for (const { file, line, text } of result.found) say(`  ${file}${line ? `:${line}` : ""}  ${text}`);
  process.exitCode = 1;
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) main();
