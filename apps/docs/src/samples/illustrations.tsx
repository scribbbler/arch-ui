/* The live examples on the page of Illustrations. */
import React from 'react';
import { Box } from '../../../../packages/components/src/Box';
import { Grid } from '../../../../packages/components/src/Grid';
import { Inline } from '../../../../packages/components/src/Inline';
import { Label } from '../../../../packages/components/src/Label';
import { List, ListItem, ListItemLabel } from '../../../../packages/components/src/List';
import { Stack } from '../../../../packages/components/src/Stack';
import { DarkTheme, LightTheme, ThemeProvider } from '../../../../packages/components/src/Theme';
import { BadgeIllustration, hasDrawings, pictures, status } from '../components/BadgeIllustration';
import './illustrations.css';

const BENEFITS = [
  { badge: 'calendar', name: 'Plan together', text: 'Everyone sees the same dates.' },
  { badge: 'chat', name: 'Talk about it', text: 'Ask right next to the plan.' },
  { badge: 'bell', name: 'Hear about changes', text: 'We tell you when something is new.' },
];

function Panel({ isDark = false, children }: { isDark?: boolean; children: React.ReactNode }): React.ReactElement {
  return (
    <ThemeProvider theme={isDark ? DarkTheme : LightTheme}>
      <Box padding="spacing-component-medium" background="color-background-default" border="color-border-default" radius="radius-component-medium">
        {children}
      </Box>
    </ThemeProvider>
  );
}

const Benefits = (): React.ReactElement => (
  <List>
    {BENEFITS.map(({ badge, name, text }) => (
      <ListItem key={name} artwork={<BadgeIllustration name={badge} />}>
        <ListItemLabel description={text}>{name}</ListItemLabel>
      </ListItem>
    ))}
  </List>
);

/** The one on top: a list of benefits in both themes. */
export function BothThemes(): React.ReactElement {
  return (
    <Box isContainer>
      <Grid columns={{ base: 1, medium: 2 }} gap="spacing-component-large">
        <Panel>
          <Benefits />
        </Panel>
        <Panel isDark>
          <Benefits />
        </Panel>
      </Grid>
    </Box>
  );
}

/** Whose drawings these are. A build without them says so instead. */
export function BadgeCredit(): React.ReactElement {
  if (!hasDrawings) return <p>The drawings aren’t in this copy of the website. A gray shape stands in for each one.</p>;
  return (
    <p>
      These badges are drawn by Uber and used here for now. They aren’t part of Super UI or its license, so please don’t copy them.
    </p>
  );
}

/** Two badges for the table of types. */
export function TwoBadges(): React.ReactElement {
  return (
    <Inline gap="spacing-component-large">
      <BadgeIllustration name="gift" />
      <BadgeIllustration name="store" />
    </Inline>
  );
}

const toTitle = (name: string): string => name[0].toUpperCase() + name.slice(1);

function Drawings({ title, names }: { title: string; names: string[] }): React.ReactElement {
  return (
    <Stack gap="spacing-component-large">
      <Label size="large">{title}</Label>
      <Grid as="ul" aria-label={title} className="docs-illustrations-gallery" columns={{ base: 2, medium: 4 }} gap="spacing-component-xlarge">
        {names.map((name) => (
          <li key={name} className="docs-illustrations-gallery__item">
            <BadgeIllustration name={name} size={64} />
            <Label>{toTitle(name)}</Label>
          </li>
        ))}
      </Grid>
    </Stack>
  );
}

/** All badges that this site has. */
export function BadgeGallery(): React.ReactElement {
  return (
    <Box isContainer>
      <Stack gap="spacing-component-xlarge">
        <Drawings title="Things" names={pictures} />
        <Drawings title="Messages" names={status} />
      </Stack>
    </Box>
  );
}

const SIZES = [40, 48, 56, 64, 80, 96] as const;

/** One badge in all its sizes. */
export function BadgeSizes(): React.ReactElement {
  return (
    <Inline gap="spacing-component-xlarge" align="end">
      {SIZES.map((size) => (
        <Stack key={size} gap="spacing-component-small" align="center">
          <BadgeIllustration name="globe" size={size} />
          <Label size="small">{size}</Label>
        </Stack>
      ))}
    </Inline>
  );
}

/** Empty frames, as there are no spot illustrations yet. */
export function SpotSizes(): React.ReactElement {
  return (
    <Inline gap="spacing-component-xlarge" align="end">
      {(['small', 'large'] as const).map((size) => (
        <Stack key={size} gap="spacing-component-small" align="center">
          <div className={`docs-illustrations-frame docs-illustrations-frame--${size}`}>Coming soon</div>
          <Label size="small">{size === 'small' ? 128 : 200}</Label>
        </Stack>
      ))}
    </Inline>
  );
}

/** Four badges on a dark page. */
export function DarkBadges(): React.ReactElement {
  return (
    <Panel isDark>
      <Inline gap="spacing-component-xlarge" justify="center" className="docs-illustrations-dark">
        {['bell', 'headset', 'search', 'warning'].map((name) => (
          <BadgeIllustration key={name} name={name} size={48} />
        ))}
      </Inline>
    </Panel>
  );
}
