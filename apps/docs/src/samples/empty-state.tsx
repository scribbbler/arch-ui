/* The live examples on the page of Empty state. */
import React, { useState } from 'react';
import { Button } from '../../../../packages/components/src/Button';
import { EmptyState } from '../../../../packages/components/src/EmptyState';
import { List, ListItem } from '../../../../packages/components/src/List';
import { SearchField } from '../../../../packages/components/src/SearchField';
import { Stack } from '../../../../packages/components/src/Stack';
import { ExampleBadge } from '../components/ExampleBadge';

export const NoContacts = () => (
  <EmptyState
    illustration={<ExampleBadge name="chat" size={64} />}
    title="No contacts yet"
    description="Add the people you write to most."
    action={<Button>Add contact</Button>}
  />
);

/** Under the heading Iconography. */
export const WithBadge = () => (
  <EmptyState
    illustration={<ExampleBadge name="calendar" size={64} />}
    level={4}
    title="No events yet"
    description="Events that you add show up here."
    action={<Button>Add event</Button>}
  />
);

export const AllDone = () => (
  <EmptyState
    kind="allDone"
    illustration={<ExampleBadge name="checklist" size={64} />}
    level={5}
    title="All tasks are done"
    description="Your next deadline is on Friday."
  />
);

export const NotFound = () => (
  <EmptyState
    kind="notFound"
    illustration={<ExampleBadge name="search" size={64} />}
    level={5}
    isAnnounced={false}
    title="No products match “lanp”"
    description="Check the spelling, or try another word."
    action={<Button kind="secondary">Clear search</Button>}
  />
);

export const LoadError = () => (
  <EmptyState
    kind="error"
    illustration={<ExampleBadge name="error" size={64} />}
    level={5}
    isAnnounced={false}
    title="We couldn’t load your messages"
    description="Check your connection, then try again."
    action={<Button>Try again</Button>}
  />
);

export const NoPhotos = () => (
  <EmptyState
    size="small"
    illustration={<ExampleBadge name="gift" />}
    level={5}
    title="No photos"
    description="Add one, so people recognize this place."
    action={
      <Button kind="secondary" size="small">
        Add a photo
      </Button>
    }
  />
);

export const LoadingContacts = () => (
  <EmptyState isLoading illustration={<ExampleBadge name="chat" size={64} />} title="Contacts" />
);

const TYPO = 'lanp';
const PRODUCTS = ['Desk lamp', 'Floor lamp', 'Desk', 'Bookshelf'];

/** A search that starts with a typing mistake. */
export function ProductSearch({ size }: { size?: 'small' | 'large' }): React.ReactElement {
  const [search, setSearch] = useState(TYPO);
  const found = PRODUCTS.filter((name) => name.toLowerCase().includes(search.trim().toLowerCase()));
  return (
    <Stack gap="spacing-component-large">
      <SearchField
        isLandmark={false}
        aria-label="Search products"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
      />
      {found.length > 0 ? (
        <List>
          {found.map((name) => (
            <ListItem key={name}>{name}</ListItem>
          ))}
        </List>
      ) : (
        <EmptyState
          kind="notFound"
          /* Quiet while the page opens, and spoken once people search. */
          isAnnounced={search !== TYPO}
          size={size}
          illustration={<ExampleBadge name="search" size={size === 'small' ? 48 : 64} />}
          level={4}
          title={`No products match “${search}”`}
          description="Check the spelling, or try another word."
          action={
            <Button kind="secondary" onClick={() => setSearch('')}>
              Clear search
            </Button>
          }
        />
      )}
    </Stack>
  );
}
