/* The live examples on the page of Grid. The page of Stack and inline uses the gray box too. */
import React from 'react';
import { Box } from '../../../../packages/components/src/Box';
import { Card, CardBody, CardHeader } from '../../../../packages/components/src/Card';
import { FlexGrid } from '../../../../packages/components/src/FlexGrid';
import { Grid, GridItem } from '../../../../packages/components/src/Grid';
import { NamedSamples } from '../components/Samples';

/** A gray box, so that people see where one thing ends. */
export function Thing({ children }: { children: React.ReactNode }): React.ReactElement {
  return (
    <Box padding="spacing-component-medium" background="color-background-muted" radius="radius-component-medium">
      {children}
    </Box>
  );
}

const THINGS = ['Photos', 'Videos', 'Music', 'Reports', 'Invoices', 'Notes'];
const showThings = (count: number) => THINGS.slice(0, count).map((name) => <Thing key={name}>{name}</Thing>);

export function Folders(): React.ReactElement {
  return (
    <Box isContainer>
      <Grid columns={{ base: 1, small: 2, medium: 3 }} gap="spacing-component-medium">
        {showThings(6)}
      </Grid>
    </Box>
  );
}

export function PlainGrid(): React.ReactElement {
  return (
    <Grid columns={3} gap="spacing-component-small">
      <GridItem span={2}>
        <Thing>Photos</Thing>
      </GridItem>
      <Thing>Notes</Thing>
    </Grid>
  );
}

export function EvenGrid(): React.ReactElement {
  return (
    <FlexGrid columns={2} gap="spacing-component-small">
      {showThings(3)}
    </FlexGrid>
  );
}

export function Spans(): React.ReactElement {
  return (
    <Box isContainer>
      <Grid columns={{ base: 1, small: 6 }} gap="spacing-component-medium">
        <GridItem span={{ small: 4 }}>
          <Thing>Desk lamp, green</Thing>
        </GridItem>
        <GridItem span={{ small: 2 }}>
          <Thing>$45</Thing>
        </GridItem>
        <GridItem span={{ small: 3 }} skip={{ small: 3 }}>
          <Thing>Two left in stock</Thing>
        </GridItem>
        <GridItem span="full">
          <Thing>Delivery is included.</Thing>
        </GridItem>
      </Grid>
    </Box>
  );
}

export function Aligned(): React.ReactElement {
  return (
    <Grid columns={3} gap="spacing-component-medium" align="center">
      <Thing>Free</Thing>
      <Thing>
        <div>Team</div>
        <div>Five seats</div>
        <div>10 GB</div>
      </Thing>
      <GridItem align="end">
        <Thing>Pro</Thing>
      </GridItem>
    </Grid>
  );
}

export function LastRows(): React.ReactElement {
  const columns = { base: 1, small: 3 };
  return (
    <NamedSamples
      columns={2}
      items={[
        {
          name: 'Same size',
          sample: (
            <FlexGrid columns={columns} gap="spacing-component-small">
              {showThings(5)}
            </FlexGrid>
          ),
        },
        {
          name: 'Stretched',
          sample: (
            <FlexGrid columns={columns} gap="spacing-component-small" isLastRowFilled>
              {showThings(5)}
            </FlexGrid>
          ),
        },
      ]}
    />
  );
}

const COURSES = [
  ['Drawing', 'Mondays, 6 PM'],
  ['Spanish', 'Tuesdays, 7 PM'],
  ['Baking bread', 'Saturdays, 10 AM'],
  ['First aid', 'Sundays, 2 PM'],
];

export function Courses({ isNarrow = false }: { isNarrow?: boolean }): React.ReactElement {
  return (
    <Box isContainer>
      <Grid columns={isNarrow ? 1 : { base: 1, small: 2, large: 4 }} gap="spacing-component-large">
        {COURSES.map(([name, time]) => (
          <Card key={name}>
            <CardHeader>{name}</CardHeader>
            <CardBody>{time}</CardBody>
          </Card>
        ))}
      </Grid>
    </Box>
  );
}
