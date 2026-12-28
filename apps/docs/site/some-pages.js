import { findDocId } from './front-matter.js';

/**
 * Builds only a few pages, to look at them soon: `DOCS_PAGES=tag,dialog pnpm build`. One page
 * of every other part of the site comes along, because the top menu needs it. Links to pages that are
 * left out don't work, so such a build is never for publishing.
 */
const NEEDED = ['get-started/welcome', 'foundations/color', 'patterns/forms', 'components/index'];

const chosen = (process.env.DOCS_PAGES ?? '').split(',').filter(Boolean);
const isWholeSite = chosen.length === 0;
const ids = [...NEEDED, ...chosen.map((page) => findDocId(page) ?? page)];

const isIncluded = (id) => isWholeSite || ids.includes(id);
/** Settings for the docs of Docusaurus. */
const docsSettings = isWholeSite ? {} : { include: ids.map((id) => `${id}.{md,mdx}`) };
/** What a link to a page that isn't there does. */
const onBrokenLinks = isWholeSite ? 'throw' : 'ignore';

export { docsSettings, isIncluded, isWholeSite, onBrokenLinks };
