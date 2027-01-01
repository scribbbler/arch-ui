/**
 * The badge illustrations on this site. They are not in this repository: see decision 0070.
 *
 * To swap one, change its file here. To swap all, change the files here and the folder in BADGES_FOLDER.
 * A page asks for a badge by its name, such as `bell`, so no page changes.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/** Things. */
const PICTURES = {
  bell: 'bell-blue.svg',
  calendar: 'calendar-clock-blue.svg',
  chart: 'bar-chart-blue.svg',
  chat: 'chat-blue.svg',
  checklist: 'clipboard-list-blue.svg',
  gift: 'gift-box-blue.svg',
  globe: 'globe-blue.svg',
  headset: 'headset-blue.svg',
  map: 'map-pin-blue.svg',
  money: 'banknote-curl-blue.svg',
  phone: 'phone-download-blue.svg',
  ribbon: 'award-ribbon-blue.svg',
  rocket: 'rocket-blue.svg',
  search: 'magnifier-blue.svg',
  shopping: 'shopping-bags-blue.svg',
  store: 'store-blue.svg',
};

/** For messages. */
const STATUS = {
  success: 'status-success-green.svg',
  warning: 'status-warning-yellow.svg',
  error: 'status-error-red.svg',
  question: 'status-question-gray.svg',
  information: 'info-blue.svg',
};

/** The names of all files that the build takes, and that scripts/badges-archive.mjs packs. */
const FILES = Object.values({ ...PICTURES, ...STATUS });

/** Where the build puts copies. Git ignores this folder, and docusaurus.config.js adds it to the website. */
const COPIES = path.join(path.dirname(fileURLToPath(import.meta.url)), '../.badges');

/**
 * Copies the drawings on the lists, as they are, and nothing else in the folder. Without a folder there are no
 * copies, also none from an earlier build, and pages show a gray shape.
 */
function copyBadges(folder = process.env.BADGES_FOLDER, copies = COPIES) {
  fs.rmSync(copies, { recursive: true, force: true });
  const to = path.join(copies, 'img/badges');
  fs.mkdirSync(to, { recursive: true });
  if (!folder) return false;
  const files = Object.entries({ ...PICTURES, ...STATUS });
  const missing = files.filter(([, file]) => !fs.existsSync(path.join(folder, file))).map(([, file]) => file);
  if (missing.length) throw new Error(`BADGES_FOLDER has no ${missing.join(', ')}. Leave it out to build without badges.`);
  for (const [name, file] of files) fs.writeFileSync(path.join(to, `${name}.svg`), fs.readFileSync(path.join(folder, file)));
  return true;
}

/** What src/components/BadgeIllustration.tsx needs to know. */
const listBadges = (hasDrawings = Boolean(process.env.BADGES_FOLDER)) => ({
  hasDrawings,
  pictures: Object.keys(PICTURES),
  status: Object.keys(STATUS),
});

export { FILES, copyBadges, listBadges };
