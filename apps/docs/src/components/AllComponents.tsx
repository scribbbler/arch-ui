import React, { useDeferredValue, useMemo, useState } from 'react';
import Link from '@docusaurus/Link';
import Heading from '@theme/Heading';
import { SearchIcon } from '@superuikit/icons/SearchIcon';
import { Button } from '../../../../packages/components/src/Button';
import { EmptyState } from '../../../../packages/components/src/EmptyState';
import { Input } from '../../../../packages/components/src/Input';
import { SegmentedControl } from '../../../../packages/components/src/SegmentedControl';
import ComponentPicture from './ComponentPicture';
import { createFinder } from './createFinder';
import { componentPages, groupPages, type ComponentEntry } from './siteData';
import './AllComponents.css';

const VIEWS = [
  { id: 'group', label: 'By category' },
  { id: 'name', label: 'A to Z' },
];

const byName = [...componentPages].sort((a, b) => a.title.localeCompare(b.title));
const findPages = createFinder(componentPages);

const toId = (group: string) => group.toLowerCase().replaceAll(' ', '-');

function Grid({ pages }: { pages: ComponentEntry[] }) {
  return (
    <ul className="docs-all__grid">
      {pages.map(({ page, url, title, description }) => (
        <li key={page} className="docs-card">
          <ComponentPicture page={page} />
          <div className="docs-card__text">
            <Link to={url} className="docs-card__link">
              {title}
            </Link>
            <p className="docs-card__description">{description}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Every component as a small picture with its name and one sentence. */
export default function AllComponents(): React.ReactElement {
  const [view, setView] = useState('group');
  const [query, setQuery] = useState('');
  const asked = useDeferredValue(query.trim());

  /* The finder puts the best match first, so the results have no groups. */
  const found = useMemo(() => (asked ? findPages(asked) : undefined), [asked]);
  const count = found ? found.length : componentPages.length;

  return (
    <div className="docs-flow">
      <div className="docs-all__tools">
        <Input
          type="search"
          aria-label="Filter the components"
          placeholder="Try “popup” or “date”"
          autoComplete="off"
          clearable
          leftElement={<SearchIcon />}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <SegmentedControl aria-label="Order" options={VIEWS} activeId={view} onChange={setView} />
      </div>
      <p role="status" className="docs-all__count">
        {count === 1 ? '1 component' : `${count} components`}
      </p>

      {found && !found.length && (
        <EmptyState
          title="Nothing found"
          description="Try another word, or look through all of them."
          action={
            <Button kind="secondary" onClick={() => setQuery('')}>
              Show all components
            </Button>
          }
        />
      )}
      {found && <Grid pages={found} />}
      {!found && view === 'name' && <Grid pages={byName} />}
      {!found &&
        view === 'group' &&
        groupPages(componentPages).map(({ label, parent, pages }) => (
          <section key={label} className="docs-flow" aria-labelledby={toId(label)}>
            <Heading as={parent ? 'h3' : 'h2'} id={toId(label)}>
              {label}
            </Heading>
            <Grid pages={pages} />
          </section>
        ))}
    </div>
  );
}
