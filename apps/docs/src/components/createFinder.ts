import MiniSearch, { type SearchOptions, type SearchResult } from 'minisearch';

export interface Findable {
  url: string;
  title: string;
  description?: string;
  /** Everyday words, and the names in code. */
  words?: string;
  /** Every word on the page. */
  text?: string;
}

/* "How do I ask people to confirm" is about "ask", "people" and "confirm". */
const SMALL_WORDS = new Set(
  'a an and are as at by can do for from how i in is it my of on or so some something that the this to up what when with you your'.split(' ')
);

/** One wrong letter in five. A short word has to be right. */
const forgive = (term: string) => (term.length > 3 ? 0.2 : false);

/**
 * Finds things by what people call them. The search and the All components filter use it.
 * It forgives a small typing mistake, and finds a word from its first letters.
 */
export function createFinder<Entry extends Findable>(entries: Entry[]) {
  const byUrl = new Map(entries.map((entry) => [entry.url, entry]));
  const index = new MiniSearch<Entry>({
    idField: 'url',
    fields: ['title', 'words', 'description', 'text'],
    searchOptions: {
      boost: { title: 8, words: 5, description: 2 },
      prefix: (term) => term.length > 1,
    },
  });
  index.addAll(entries);

  return (query: string): Entry[] => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    const main = words.filter((word) => !SMALL_WORDS.has(word));
    const text = (main.length ? main : words).join(' ');
    /* Things with all the words. If nothing has them all, look for a typing mistake, then for some of the words. */
    const attempts: SearchOptions[] = [
      { combineWith: 'AND' },
      { combineWith: 'AND', fuzzy: forgive },
      { combineWith: 'OR', fuzzy: forgive },
    ];
    let found: SearchResult[] = [];
    for (const options of attempts) if (!found.length) found = index.search(text, options);
    const pages = found.flatMap(({ id }) => byUrl.get(id) ?? []);
    /* "popup" is another name for a dialog, but only a part of "popup message". */
    const isNamed = ({ title, words: names = '' }: Entry) =>
      [...title.split(' '), title, ...names.split(', ')].some((name) => name.toLowerCase() === words.join(' '));
    return [...pages.filter(isNamed), ...pages.filter((page) => !isNamed(page))];
  };
}
