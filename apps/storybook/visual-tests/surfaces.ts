/**
 * Finds the components with a background of their own that CardSurfaces.tsx doesn't show.
 *
 * It reads the stylesheets, so a new component is found without anybody thinking of it.
 */

import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const COMPONENTS = resolve(import.meta.dirname, '../../../packages/components/src');
const SURFACES = resolve(import.meta.dirname, '../src/CardSurfaces.tsx');

/** Folders that CardSurfaces.tsx doesn't need, and why. Take one out when the reason is gone. */
export const NOT_IN_A_CARD: Record<string, string> = {
  AccessibilityChecker: 'A tool for people who build the app.',
  AiChat: 'A whole chat. Its parts are in the table one by one.',
  AppShell: 'The frame of a whole page.',
  AspectRatioBox: 'Its background shows only behind a picture. It has no words.',
  ButtonDock: 'At the bottom of the window.',
  Charts: 'No background behind words. Its shapes have the colors of the theme, as tables do.',
  Dialog: 'Over the page, not in the card.',
  Drawer: 'Over the page, not in the card.',
  Layout: 'The frame of a whole page.',
  LocationDot: 'On a map.',
  MapControls: 'On a map.',
  MapLabel: 'On a map.',
  MapMarker: 'On a map.',
  Modal: 'Over the page, not in the card.',
  Overlay: 'Over the page, not in the card.',
  PlaceMarker: 'On a map.',
  Popover: 'Opens with a press, so it is not there to measure. The table has a menu and a box.',
  Sheet: 'Over the page, not in the card.',
  Skeleton: 'Shapes without words. A card that loads is in the table.',
  SkipNav: 'At the top of a page.',
  Snackbar: 'Over the page, not in the card.',
  Toast: 'Over the page, not in the card.',
  Tooltip: 'Over the page, not in the card.',
  Tour: 'Over the page, not in the card.',
};

const BACKGROUND = /(?<![\w-])background(?:-color)?:\s*(?!none|transparent|inherit|initial|unset|0\b)/;

const hasBackground = (folder: string) =>
  existsSync(resolve(COMPONENTS, folder)) &&
  readdirSync(resolve(COMPONENTS, folder))
    .filter((file) => file.endsWith('.css') && !file.startsWith('.'))
    .some((file) => BACKGROUND.test(readFileSync(resolve(COMPONENTS, folder, file), 'utf-8').replace(/\/\*[\s\S]*?\*\//g, '')));

/** The folder of every component that people can import, with its names. */
function readExports() {
  const index = readFileSync(resolve(COMPONENTS, 'index.ts'), 'utf-8');
  const folders = new Map<string, string[]>();
  for (const [, names, folder] of index.matchAll(/export \{([^}]*)\} from ["']\.\/([\w-]+)[^"']*["']/g)) {
    const own = names.split(',').map((name) => name.trim()).filter((name) => /^[A-Z][A-Za-z]*[a-z]/.test(name));
    folders.set(folder, [...(folders.get(folder) ?? []), ...own]);
  }
  return folders;
}

export function findMissing() {
  const shown = new Set([...readFileSync(SURFACES, 'utf-8').matchAll(/<([A-Z]\w+)/g)].map(([, name]) => name));
  const withBackground = [...readExports()].filter(([folder, names]) => names.length > 0 && hasBackground(folder));
  const missing = withBackground.filter(([, names]) => !names.some((name) => shown.has(name))).map(([folder]) => folder);
  return {
    count: withBackground.length,
    missing: missing.filter((folder) => !(folder in NOT_IN_A_CARD)),
    /** On the list for nothing. */
    extra: Object.keys(NOT_IN_A_CARD).filter((folder) => !missing.includes(folder)),
  };
}
