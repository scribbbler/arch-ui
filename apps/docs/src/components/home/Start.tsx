import React from 'react';
import Link from '@docusaurus/Link';
import { ArrowForwardIcon } from '@superuikit/icons/ArrowForwardIcon';
import { DevicesIcon } from '@superuikit/icons/DevicesIcon';
import { DownloadIcon } from '@superuikit/icons/DownloadIcon';
import { ExtensionIcon } from '@superuikit/icons/ExtensionIcon';
import { FactCheckIcon } from '@superuikit/icons/FactCheckIcon';
import { PaletteIcon } from '@superuikit/icons/PaletteIcon';
import { Display } from '../../../../../packages/components/src/Display';
import { Grid, GridItem } from '../../../../../packages/components/src/Grid';
import { List, ListItem, ListItemLabel } from '../../../../../packages/components/src/List';
import HomeSection from './HomeSection';

const PAGES = [
  {
    title: 'Installation',
    to: '/get-started/set-it-up',
    text: 'Try it from a copy of the project. It isn’t on npm yet.',
    Icon: DownloadIcon,
  },
  {
    title: 'Theming',
    to: '/get-started/make-it-yours',
    text: 'Use your own color, font and corners.',
    Icon: PaletteIcon,
  },
  {
    title: 'Component status',
    to: '/get-started/how-ready',
    text: 'See how ready each component is.',
    Icon: FactCheckIcon,
  },
  {
    title: 'Examples',
    to: '/examples',
    text: 'See a whole website, mobile app and dashboard.',
    Icon: DevicesIcon,
  },
  {
    title: 'Patterns',
    to: '/patterns/forms',
    text: 'Put components together, starting with forms.',
    Icon: ExtensionIcon,
  },
];

/** Where to go from here. */
export default function Start(): React.ReactElement {
  return (
    <HomeSection id="start" isGray>
      <Grid columns={{ base: 1, xlarge: 12 }} gap="spacing-32">
        <GridItem span={{ base: 1, xlarge: 4 }}>
          <Display as="h2" id="start" size="medium" className="docs-home__heading">
            Get started
          </Display>
        </GridItem>
        <GridItem span={{ base: 1, xlarge: 8 }}>
          <List variant="none">
            {PAGES.map(({ title, to, text, Icon }) => (
              <ListItem key={to} href={to} linkComponent={Link} artwork={<Icon />} endEnhancer={<ArrowForwardIcon rtl />}>
                <ListItemLabel description={text}>{title}</ListItemLabel>
              </ListItem>
            ))}
          </List>
        </GridItem>
      </Grid>
    </HomeSection>
  );
}
