import React from 'react';
import { ArrowForwardIcon } from '@superuikit/icons/ArrowForwardIcon';
import { Grid } from '../../../../../packages/components/src/Grid';
import { Tile } from '../../../../../packages/components/src/Tile';
import HomeSection from './HomeSection';
import { useSiteHref } from './useSiteHref';

const PAGES = [
  { title: 'Welcome', to: '/get-started/welcome', text: 'What Super UI is, and what is here.' },
  {
    title: 'Installation',
    to: '/get-started/set-it-up',
    text: 'Try it from a copy of the project. It isn’t on npm yet.',
  },
  { title: 'Patterns', to: '/patterns/forms', text: 'Put components together: forms, errors, waiting and more.' },
  { title: 'Component status', to: '/get-started/how-ready', text: 'See how ready each component is.' },
];

function StartCard({ title, to, text }: (typeof PAGES)[number]) {
  return (
    <Tile
      href={useSiteHref(to)}
      label={title}
      description={text}
      endContent={<ArrowForwardIcon rtl />}
      className="docs-home__card"
    />
  );
}

/** Where to go from here. */
export default function StartCards(): React.ReactElement {
  return (
    <HomeSection id="start" title="Get started" text="Look around first, or try it on your own computer.">
      <Grid columns={{ base: 1, medium: 2, xlarge: 4 }} gap="spacing-layout-content-gap">
        {PAGES.map((page) => (
          <StartCard key={page.to} {...page} />
        ))}
      </Grid>
    </HomeSection>
  );
}
