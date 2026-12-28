/* The live examples on the page of Tile. */
import React from 'react';
import useBaseUrl from '@docusaurus/useBaseUrl';
import { ArrowForwardIcon } from '@superuikit/icons/ArrowForwardIcon';
import { BarChartIcon } from '@superuikit/icons/BarChartIcon';
import { HomeIcon } from '@superuikit/icons/HomeIcon';
import { LockIcon } from '@superuikit/icons/LockIcon';
import { StorefrontIcon } from '@superuikit/icons/StorefrontIcon';
import { Box } from '../../../../packages/components/src/Box';
import { Grid } from '../../../../packages/components/src/Grid';
import { Tag } from '../../../../packages/components/src/Tag';
import { Tile, type TileProps } from '../../../../packages/components/src/Tile';
import { TileGroup } from '../../../../packages/components/src/TileGroup';
import { NamedSamples } from '../components/Samples';

const nothing = () => {};

export function Delivery(): React.ReactElement {
  return (
    <TileGroup legend="Delivery" defaultValue="home">
      <Tile value="home" label="At home" description="In 2 or 3 days" media={<HomeIcon />} />
      <Tile value="shop" label="In a shop" description="From tomorrow" media={<StorefrontIcon />} />
      <Tile value="locker" label="In a locker" description="Full until Monday" media={<LockIcon />} disabled />
    </TileGroup>
  );
}

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export function PickOne(): React.ReactElement {
  return (
    <TileGroup legend="Seat" defaultValue="window">
      <Tile value="window" label="Window" />
      <Tile value="aisle" label="Aisle" />
    </TileGroup>
  );
}

export function PickSeveral(): React.ReactElement {
  return (
    <TileGroup legend="What should we write to you about?" multiple defaultValue={['features']}>
      <Tile value="features" label="New features" />
      <Tile value="offers" label="Offers" />
      <Tile value="events" label="Events" />
    </TileGroup>
  );
}

export function Shortcuts(): React.ReactElement {
  return (
    <Grid gap="spacing-component-medium">
      <Tile label="Create invoice" description="Your last one is from Monday" onClick={nothing} />
      <Tile label="See all orders" href="#tile" />
    </Grid>
  );
}

/* ─── What goes in a tile ────────────────────────────────────────────────────── */

export function Covers(): React.ReactElement {
  const lake = useBaseUrl('/img/components/landscape.svg');
  const mountains = useBaseUrl('/img/components/mountains.svg');
  return (
    <TileGroup legend="Cover photo" defaultValue="lake">
      <Tile value="lake" label="Lake" description="By Mei Tanaka" media={<img src={lake} alt="" />} mediaPlacement="cover" />
      <Tile value="mountains" label="Mountains" description="By Omar Haddad" media={<img src={mountains} alt="" />} mediaPlacement="cover" />
    </TileGroup>
  );
}

export function Ends(): React.ReactElement {
  return (
    <Box isContainer>
      <Grid columns={{ base: 1, small: 2 }} gap="spacing-component-medium" align="start">
        <Tile label="See all orders" href="#tile" endContent={<ArrowForwardIcon />} />
        <Tile
          label="Reports"
          onClick={nothing}
          media={<BarChartIcon />}
          mediaPlacement="top"
          align="center"
          endContent={<Tag size="xsmall">New</Tag>}
        />
      </Grid>
    </Box>
  );
}

/* ─── States ─────────────────────────────────────────────────────────────────── */

export function Missing(): React.ReactElement {
  return (
    <TileGroup legend="Delivery" required errorMessage="Pick a delivery to go on.">
      <Tile value="home" label="At home" />
      <Tile value="shop" label="In a shop" />
    </TileGroup>
  );
}

const states: { name: string; props: TileProps }[] = [
  { name: 'Enabled', props: {} },
  { name: 'Selected', props: { defaultSelected: true } },
  { name: 'Disabled', props: { disabled: true } },
];

export function TileStates(): React.ReactElement {
  return (
    <NamedSamples
      items={[
        ...states.map(({ name, props }) => ({ name, sample: <Tile label="Window" {...props} /> })),
        { name: 'Loading', sample: <Tile label="Saving" loading onClick={nothing} /> },
      ]}
    />
  );
}

/* ─── A page with a group of them ────────────────────────────────────────────── */

/** In a box, because a group sets its own margin and would not stand in the middle of the phone. */
export function Plans({ isNarrow = false }: { isNarrow?: boolean }): React.ReactElement {
  return (
    <div>
      <TileGroup legend={isNarrow ? 'Choose a plan' : 'Which plan do you want?'}>
        <Tile value="free" label="Free" description="1 person, 5 projects" />
        <Tile value="team" label="Team" description="10 people, €12 a month" />
        <Tile value="company" label="Company" description="50 people, €49 a month" />
      </TileGroup>
    </div>
  );
}
