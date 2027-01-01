import React from 'react';
import Link from '@docusaurus/Link';
import { PageMetadata } from '@docusaurus/theme-common';
import { SearchIcon } from '@superuikit/icons/SearchIcon';
import { Button } from '../../../../../../packages/components/src/Button';
import { openSearch } from '../../SearchBar/openSearch';

/** What people see at an address that isn't there. */
export default function NotFoundContent(): React.ReactElement {
  return (
    <main className="docs-moved">
      <PageMetadata title="We can’t find that page" />
      <h1>We can’t find that page</h1>
      <p>
        It may have moved. Try the search, or see the <Link to="/components">list of components</Link>.
      </p>
      <Button kind="secondary" startEnhancer={<SearchIcon />} onClick={openSearch}>
        Search
      </Button>
    </main>
  );
}
