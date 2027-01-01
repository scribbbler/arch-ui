import React, { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import Link from '@docusaurus/Link';
import { SearchIcon } from '@superuikit/icons/SearchIcon';
import { Input } from '../../../../packages/components/src/Input';
import { ModalBody, ModalHeader } from '../../../../packages/components/src/Modal';
import { createFinder, type Findable } from './createFinder';

export interface SearchEntry extends Findable {
  /** Where the page is, such as "Components · Buttons". */
  section?: string;
  /** Set on a heading: the address of its page. */
  page?: string;
  /** The tab a heading is in, such as "Code". */
  tab?: string;
}

interface Result {
  page: SearchEntry;
  headings: SearchEntry[];
}

const MAX_PAGES = 12;
const MAX_HEADINGS = 2;

const STARTING_POINTS = [
  { to: '/components/which-one-do-i-need', label: 'Choosing a component' },
  { to: '/components', label: 'Components overview' },
  { to: '/get-started/welcome', label: 'Welcome' },
];

/** Pages in the order they were found, each with the headings that were found on it. */
function toResults(found: SearchEntry[], pages: Map<string, SearchEntry>): Result[] {
  const results = new Map<string, Result>();
  for (const entry of found) {
    const page = pages.get(entry.page ?? entry.url);
    if (!page) continue;
    const result = results.get(page.url) ?? { page, headings: [] };
    if (entry.page && result.headings.length < MAX_HEADINGS) result.headings.push(entry);
    results.set(page.url, result);
  }
  return Array.from(results.values());
}

const countWords = (count: number, query: string) => {
  if (!count) return `Nothing found for “${query}”.`;
  return `${count} ${count === 1 ? 'page' : 'pages'} found`;
};

/** What is inside the search window: the field, and the pages it finds. */
export default function SiteSearch({
  entries,
  fieldRef,
  onClose,
}: {
  entries?: SearchEntry[];
  fieldRef: React.RefObject<HTMLInputElement>;
  onClose: () => void;
}): React.ReactElement {
  const [query, setQuery] = useState('');
  const listRef = useRef<HTMLDivElement>(null);
  const asked = useDeferredValue(query.trim());

  const find = useMemo(() => {
    if (!entries) return undefined;
    /* Pages and headings apart, so a word in many headings can't push a page away. */
    const pages = new Map(entries.filter(({ page }) => !page).map((entry) => [entry.url, entry]));
    const findPages = createFinder(Array.from(pages.values()));
    const findHeadings = createFinder(entries.filter(({ page }) => page));
    return (text: string) => {
      const headings = findHeadings(text);
      const found = findPages(text);
      const shown = new Set(found.map(({ url }) => url));
      return toResults([...found, ...headings.filter(({ page }) => page && shown.has(page))], pages);
    };
  }, [entries]);

  const results = useMemo(() => (asked && find ? find(asked) : []), [asked, find]);

  /* A new search starts at the top. */
  useEffect(() => {
    listRef.current?.scrollTo({ top: 0 });
  }, [asked]);

  const getLinks = () => Array.from(listRef.current?.querySelectorAll('a') ?? []);

  /* The arrow keys go through the results. Tab and Enter work as they always do. */
  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    const links = getLinks();
    const now = links.indexOf(document.activeElement as HTMLAnchorElement);
    const isInField = document.activeElement === fieldRef.current;
    if (!links.length || (now < 0 && !isInField)) return;
    event.preventDefault();
    const next = now + (event.key === 'ArrowDown' ? 1 : -1);
    if (next < 0) fieldRef.current?.focus();
    else links[Math.min(next, links.length - 1)].focus();
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    getLinks()[0]?.click();
  };

  return (
    <div className="docs-search" onKeyDown={handleKeyDown}>
      <ModalHeader onClose={onClose}>Search</ModalHeader>
      <form role="search" className="docs-search__form" onSubmit={handleSubmit}>
        <Input
          ref={fieldRef}
          type="search"
          aria-label="Search this site"
          placeholder="Try “popup” or “loading”"
          autoComplete="off"
          clearable
          leftElement={<SearchIcon />}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </form>
      <p role="status" className="docs-search__count">
        {asked && find ? countWords(results.length, asked) : 'Use your own words.'}
      </p>
      <ModalBody className="docs-search__results">
        <div ref={listRef}>
          {asked ? (
            <ul className="docs-search__list">
              {results.slice(0, MAX_PAGES).map(({ page, headings }) => (
                <li key={page.url}>
                  <Link to={page.url} className="docs-search__page" onClick={onClose}>
                    <span className="docs-search__title">{page.title}</span>
                    <span className="docs-search__section">{page.section}</span>
                    <span className="docs-search__text">{page.description}</span>
                  </Link>
                  {headings.map((heading) => (
                    <Link
                      key={heading.url}
                      to={heading.url}
                      className="docs-search__heading"
                      onClick={onClose}
                    >
                      {heading.title}
                      {heading.tab && <span className="docs-search__section">{heading.tab}</span>}
                    </Link>
                  ))}
                </li>
              ))}
            </ul>
          ) : null}
          {(!asked || (find && !results.length)) && (
            <>
              <p className="docs-search__hint">
                {asked ? 'Try another word, or start here:' : 'Or start here:'}
              </p>
              <ul className="docs-search__list">
                {STARTING_POINTS.map(({ to, label }) => (
                  <li key={to}>
                    <Link to={to} className="docs-search__page" onClick={onClose}>
                      <span className="docs-search__title">{label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </ModalBody>
    </div>
  );
}
