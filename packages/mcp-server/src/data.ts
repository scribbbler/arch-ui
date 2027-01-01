/**
 * Data loader for the MCP server.
 * Reads token JSON and component manifests from the built output.
 */

import { readFileSync, readdirSync, statSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { getShownStatus } from '../../components/status.mjs';

const __dirname = fileURLToPath(new URL('.', import.meta.url));
const REPO_ROOT = resolve(__dirname, '..', '..', '..');

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export interface TokenEntry {
  $value: string;
  $type: string;
  path: string[];
  original?: string;
}

export interface PropSpec {
  type: string;
  default?: unknown;
  description: string;
  required?: boolean;
}

export type PropSpecs = Record<string, PropSpec>;

export interface ComponentManifest {
  name: string;
  version?: string;
  description: string;
  category?: string;
  status?: string;
  accessibility?: {
    role?: string;
    keyboardInteraction?: string[];
    ariaAttributes?: string[];
    notes?: string[];
  };
  /** The names of the parts, when props are listed for each part. */
  components?: string[];
  props?: PropSpecs | Record<string, PropSpecs>;
  subComponents?: Record<string, unknown>;
  subcomponents?: Record<string, unknown>;
  variants?: Record<string, string>;
  sizes?: Record<string, string>;
  usage?: {
    do?: string[];
    dont?: string[];
    doNot?: string[];
  };
  tokens?: string[];
  [key: string]: unknown;
}

/* ─── State ──────────────────────────────────────────────────────────────────── */

let tokens: Record<string, TokenEntry> = {};
let components: Record<string, ComponentManifest> = {};

/* ─── Loaders ────────────────────────────────────────────────────────────────── */

function loadTokens(): void {
  const tokensPath = resolve(REPO_ROOT, 'packages/tokens/build/json/tokens.json');
  const raw = readFileSync(tokensPath, 'utf-8');
  tokens = JSON.parse(raw);
}

function loadComponents(): void {
  const componentsDir = resolve(REPO_ROOT, 'packages/components/src');
  const { version } = JSON.parse(readFileSync(resolve(componentsDir, '../package.json'), 'utf-8'));
  components = {};

  const dirs = readdirSync(componentsDir).filter((d) => {
    const fullPath = join(componentsDir, d);
    return statSync(fullPath).isDirectory();
  });

  for (const dir of dirs) {
    const manifestPath = join(componentsDir, dir, `${dir}.manifest.json`);
    try {
      const raw = readFileSync(manifestPath, 'utf-8');
      const manifest: ComponentManifest = JSON.parse(raw);
      manifest.status = getShownStatus(manifest.status, version);
      components[manifest.name.toLowerCase()] = manifest;
    } catch {
      // No manifest for this component — skip
    }
  }
}

/* ─── Public API ─────────────────────────────────────────────────────────────── */

export function loadAll(): void {
  loadTokens();
  loadComponents();
}

export function getTokens(): Record<string, TokenEntry> {
  return tokens;
}

export function getComponents(): Record<string, ComponentManifest> {
  return components;
}

/** Every part a manifest describes, and its props when the manifest lists them. */
export function getParts(manifest: ComponentManifest): Record<string, PropSpecs | undefined> {
  const { name, components: partNames, props = {} } = manifest;
  /* A few manifests, such as FormControl, list the props of each part. */
  if (partNames) {
    return Object.fromEntries(
      partNames.map((part) => [part, (props as Record<string, PropSpecs>)[part]]),
    );
  }
  /* Some keys name several props: "sort, defaultSort, onSortChange". */
  const own = Object.entries(props as PropSpecs).flatMap(([key, spec]) => key.split(', ').map((prop) => [prop, spec] as const));
  const parts: Record<string, PropSpecs | undefined> = { [name]: Object.fromEntries(own) };
  for (const [part, details] of Object.entries({ ...manifest.subComponents, ...manifest.subcomponents })) {
    parts[part] = (details as { props?: PropSpecs } | undefined)?.props;
  }
  return parts;
}

/** Levenshtein distance for fuzzy matching. */
export function levenshtein(a: string, b: string): number {
  const la = a.length;
  const lb = b.length;
  const dp: number[][] = Array.from({ length: la + 1 }, () =>
    Array.from({ length: lb + 1 }, () => 0),
  );

  for (let i = 0; i <= la; i++) dp[i][0] = i;
  for (let j = 0; j <= lb; j++) dp[0][j] = j;

  for (let i = 1; i <= la; i++) {
    for (let j = 1; j <= lb; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost,
      );
    }
  }

  return dp[la][lb];
}
