import { readSections } from './page-text.js';

/** Each word once, because the search only asks if a word is there. It keeps the file small. */
const toUniqueWords = (text) => [...new Set(text.toLowerCase().match(/[\p{L}\p{N}][\p{L}\p{N}_-]*/gu) ?? [])].join(' ');

/**
 * What the search looks through: one entry for each page, and one for each heading on it.
 * `pages` come from the docs plugin, with the text of each file.
 */
function createSearchEntries(pages) {
  return pages.flatMap(({ title, description, section, url, frontMatter, content }) => {
    const [intro, ...parts] = readSections(content);
    const words = [...(frontMatter.keywords ?? []), ...(frontMatter.component_names ?? [])];
    const page = {
      url,
      title,
      section,
      description,
      words: words.join(', '),
      text: toUniqueWords(`${intro.text} ${parts.map((part) => part.text).join(' ')}`),
    };
    const headings = parts.map((part) => ({
      url: `${url}${part.tab && part.tab !== 'use' ? `?tab=${part.tab}` : ''}#${part.id}`,
      page: url,
      title: part.title,
      isBuild: part.tab === 'build' || undefined,
    }));
    return [page, ...headings];
  });
}

export { createSearchEntries };
