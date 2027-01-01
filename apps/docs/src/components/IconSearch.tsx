import React, { useState } from 'react';
import type { IconComponent } from '@superuikit/icons';
import './IconSearch.css';

/**
 * Searches every icon in @superuikit/icons by component name, Google name or legacy name.
 * The full set is large, so it loads only when someone focuses the field.
 */

type Entry = { name: string; symbol: string; sameFilled?: true; aliases?: string[] };
type Library = { icons: Record<string, IconComponent>; entries: Entry[] };

const MAX_RESULTS = 60;

async function loadLibrary(): Promise<Library> {
  const [icons, catalogue] = await Promise.all([
    import('@superuikit/icons'),
    import('@superuikit/icons/catalogue.json'),
  ]);
  return {
    icons: icons as unknown as Record<string, IconComponent>,
    entries: catalogue.default as Entry[],
  };
}

function normalise(text: string): string {
  return text.toLowerCase().replace(/[\s_-]/g, '');
}

function search(entries: Entry[], query: string): Entry[] {
  const term = normalise(query).replace(/icon$/, '');
  if (!term) return [];
  /** 0 for an exact name, 1 for a name that starts with the term, 2 for any other match. */
  const rank = ({ name, aliases = [] }: Entry): number =>
    Math.min(
      ...[name, ...aliases].map((text) => {
        const position = normalise(text).replace(/icon$/, '').indexOf(term);
        if (position < 0) return Infinity;
        if (position > 0) return 2;
        return normalise(text) === `${term}icon` ? 0 : 1;
      }),
    );
  return entries
    .map((entry) => ({ entry, order: rank(entry) }))
    .filter(({ order }) => order < Infinity)
    .sort((a, b) => a.order - b.order)
    .map(({ entry }) => entry);
}

export default function IconSearch(): React.ReactElement {
  const [query, setQuery] = useState('');
  const [library, setLibrary] = useState<Library | null>(null);
  const [failed, setFailed] = useState(false);

  const load = () => {
    if (library) return;
    setFailed(false);
    loadLibrary().then(setLibrary, () => setFailed(true));
  };

  const results = library ? search(library.entries, query) : [];
  let status = '';
  if (failed) status = 'The icons could not be loaded. Select the field again to retry.';
  else if (query && !library) status = 'Loading icons…';
  else if (query && results.length > MAX_RESULTS) status = `Showing ${MAX_RESULTS} of ${results.length} icons. Type more to narrow the list.`;
  else if (query) status = results.length === 1 ? '1 icon' : `${results.length} icons`;

  return (
    <div className="icon-search">
      <label className="icon-search__label" htmlFor="icon-search">
        Search icons
      </label>
      <input
        id="icon-search"
        className="icon-search__input"
        type="text"
        placeholder="Try home, arrow or chart"
        value={query}
        onFocus={load}
        onChange={(event) => {
          load();
          setQuery(event.target.value);
        }}
      />
      <p className="icon-search__status" role="status">
        {status}
      </p>
      {library && results.length > 0 && (
        <ul className="icon-search__results">
          {results.slice(0, MAX_RESULTS).map(({ name, sameFilled }) => {
            const IconFromName = library.icons[name];
            return (
              <li key={name} className="icon-search__result">
                <span className="icon-search__drawings">
                  <IconFromName />
                  {!sameFilled && <IconFromName filled />}
                </span>
                <code className="icon-search__name">{name}</code>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
