import React from 'react';
import { Display } from '../../../../../packages/components/src/Display';
import { Grid, GridItem } from '../../../../../packages/components/src/Grid';
import { Inline } from '../../../../../packages/components/src/Inline';
import { Paragraph } from '../../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../../packages/components/src/Stack';
import Configurator from './Configurator';
import HomeSection from './HomeSection';
import LinkButton from './LinkButton';

/** What Super UI is, and a screen that people can change. */
export default function Opening(): React.ReactElement {
  return (
    <HomeSection id="home-title" isFirst>
      <Stack gap="spacing-32">
        <Display as="h1" id="home-title" size="large" className="docs-home__title">
          One design system for websites and apps.
        </Display>
        <Grid columns={{ base: 1, xlarge: 2 }} gap="spacing-component-xl" align="end">
          <GridItem>
            <Stack gap="spacing-component-sm">
              <Paragraph size="large">
                Super UI is free and open source. Its components, colors, icons and guidance belong together.
              </Paragraph>
              <Paragraph size="small" color="color-text-subtle">
                You can’t install it yet. You can read every page and try the components.
              </Paragraph>
            </Stack>
          </GridItem>
          <Inline gap="spacing-component-md" justify={{ base: 'start', xlarge: 'end' }}>
            <LinkButton to="/get-started/welcome" size="large">
              Get started
            </LinkButton>
            <LinkButton to="/components" size="large" kind="secondary">
              Components
            </LinkButton>
          </Inline>
        </Grid>
      </Stack>
      <Configurator />
    </HomeSection>
  );
}
