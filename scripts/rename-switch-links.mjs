#!/usr/bin/env node
/**
 * Switches every address in rename-links.json in one step. Run it only after
 * the GitHub repository and the website really have their new addresses.
 *
 *   node scripts/rename-switch-links.mjs --repo OWNER/NAME --site https://ADDRESS/PATH/ [--dry-run]
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { ALLOWED_FILES, listFiles, readText } from "./rename-check.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const value = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined);
const dryRun = args.includes("--dry-run");
const folder = resolve(here, "..");
const say = (line) => process.stdout.write(`${line}\n`);
const stop = (line) => {
  process.stderr.write(`${line}\n`);
  process.exit(2);
};

const listFile = join(here, "rename-links.json");
if (!existsSync(listFile) || !existsSync(join(folder, ".git"))) stop("Run this from the scripts folder of the repo.");
const links = JSON.parse(readFileSync(listFile, "utf8"));
if (links.status === "switched") {
  say("The links were already switched. Nothing to do.");
  process.exit(0);
}
const repo = value("--repo");
const siteText = value("--site");
if (!/^[\w.-]+\/[\w.-]+$/.test(repo ?? "") || !/^https:\/\/[^\s]+$/.test(siteText ?? "")) {
  stop("Usage: rename-switch-links.mjs --repo OWNER/NAME --site https://ADDRESS/PATH/ [--dry-run]");
}

const oldSite = new URL(links.site);
const newSite = new URL(siteText);
const trim = (path) => path.replace(/\/$/, "");
const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const end = "(?![\\w-])";
// Order matters: the full site address before its parts.
const rules = [
  [new RegExp(`${escape(oldSite.origin + trim(oldSite.pathname))}${end}`, "g"), newSite.origin + trim(newSite.pathname)],
  [new RegExp(`(?<=DOCS_URL:\\s*["']?)${escape(oldSite.origin)}${end}`, "g"), newSite.origin],
  [new RegExp(`(?<=BASE_(?:URL|PATH):\\s*["']?)${escape(trim(oldSite.pathname))}${end}`, "g"), trim(newSite.pathname)],
  [new RegExp(`${escape(links.fallbackSite)}${end}`, "g"), newSite.origin],
  [new RegExp(`(?<![\\w-])${escape(links.repo)}${end}`, "g"), repo],
];

let total = 0;
for (const file of listFiles(folder)) {
  if (ALLOWED_FILES.some(([pattern]) => pattern.test(file))) continue;
  const text = readText(join(folder, file));
  if (text === null) continue;
  let count = 0;
  const next = rules.reduce((now, [pattern, to]) => now.replace(pattern, () => (count++, to)), text);
  if (!count) continue;
  total += count;
  say(`${count}  ${file}`);
  if (!dryRun) writeFileSync(join(folder, file), next);
}
if (!dryRun) {
  writeFileSync(listFile, `${JSON.stringify({ ...links, status: "switched", newRepo: repo, newSite: siteText }, null, 2)}\n`);
}
say(`${dryRun ? "Would switch" : "Switched"} ${total} link(s).`);
