import React from 'react';
import useBaseUrl from '@docusaurus/useBaseUrl';
import { Box } from '../../../../packages/components/src/Box';
import { Button } from '../../../../packages/components/src/Button';
import { Card, CardBody, CardHeader } from '../../../../packages/components/src/Card';
import { Grid } from '../../../../packages/components/src/Grid';
import { Heading } from '../../../../packages/components/src/Heading';
import { Inline } from '../../../../packages/components/src/Inline';
import { Label } from '../../../../packages/components/src/Label';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../packages/components/src/Stack';
import { Tag } from '../../../../packages/components/src/Tag';
import type { Pair, PairGroups } from '../components/Pairs';
import '../samples/layout-grids.css';

function Photo({ className = '' }: { className?: string }): React.ReactElement {
  return <img className={`docs-layout-grids-photo ${className}`} src={useBaseUrl('/img/components/landscape.svg')} alt="" />;
}

/** A box with a line around it. */
const box = (children: React.ReactNode, key?: string) => (
  <Box key={key} border="color-border-default" radius="radius-component-medium" padding="spacing-component-medium">
    {children}
  </Box>
);

const showNews = (className?: string) =>
  function News() {
    return (
      <Stack className={className} gap="spacing-component-small">
        <Heading level={3} size="xsmall">
          The lake path is open again
        </Heading>
        <Paragraph size="small">The bridge has new boards, and there are two more benches.</Paragraph>
        <Photo />
      </Stack>
    );
  };

const showTrips = (isInGap: boolean) =>
  function Trips() {
    return (
      <Grid columns={2} gap="spacing-component-xlarge">
        {['Day trip', 'Weekend'].map((name, index) =>
          box(
            <Stack gap="spacing-component-small">
              <Photo className={isInGap && index === 0 ? 'docs-layout-grids-wide-photo' : undefined} />
              <Label>{name}</Label>
            </Stack>,
            name,
          ),
        )}
      </Grid>
    );
  };

const showPlan = (tag?: string) => () => (
  <Card>
    <CardHeader>Budget for next year</CardHeader>
    <CardBody>
      <Stack gap="spacing-component-medium" align="start">
        <span>Changed by Mei on May 2</span>
        <Tag className={tag}>In review</Tag>
      </Stack>
    </CardBody>
  </Card>
);

const PEOPLE = [
  ['Ada Reed', 'Design'],
  ['Omar Haddad', 'Accounting'],
  ['Mei Tanaka', 'Customer support'],
];

const showTeam = (columns: number) => () => (
  <div className="docs-layout-grids-page">
    <div />
    <div className="docs-layout-grids-panel">
      <Grid columns={columns} gap="spacing-component-medium">
        {PEOPLE.map(([name, team]) => (
          <Stack key={name}>
            <Label size="small">{name}</Label>
            <Paragraph size="small" color="color-text-subtle">
              {team}
            </Paragraph>
          </Stack>
        ))}
      </Grid>
    </div>
  </div>
);

const showTool = (isSqueezed: boolean) => () => (
  <div className={`docs-layout-grids-tool${isSqueezed ? ' docs-layout-grids-tool--squeezed' : ''}`}>
    <div className="docs-layout-grids-menu">
      <Stack gap="spacing-component-medium">
        {['Invoices', 'Customers', 'Reports'].map((name) => (
          <Label key={name} size="small">
            {name}
          </Label>
        ))}
      </Stack>
    </div>
    <div className="docs-layout-grids-cards">
      <Grid columns={isSqueezed ? 3 : 1} gap="spacing-component-small">
        {['12 open', '3 late', '48 paid'].map((words) => box(<Label size="small">{words}</Label>, words))}
      </Grid>
    </div>
  </div>
);

/** `isWide` is the page on a computer. On a phone, the price can end up in another place. */
const product = (isWide: boolean, isPriceFirst = false) => {
  const parts = [
    <Label key="name">Lamp</Label>,
    <Paragraph key="price" size="small">
      €45
    </Paragraph>,
  ];
  return (
    <Stack gap="spacing-component-small">
      <Label size="xsmall" color="color-text-subtle">
        {isWide ? 'Wide' : 'Narrow'}
      </Label>
      {box(
        isWide ? (
          <Inline gap="spacing-component-medium" justify="space-between" wrap={false}>
            {parts}
          </Inline>
        ) : (
          <Stack gap="spacing-component-small">{isPriceFirst ? [...parts].reverse() : parts}</Stack>
        ),
      )}
    </Stack>
  );
};

const showProduct = (isPriceFirst: boolean) => () => (
  <div className="docs-layout-grids-screens">
    {product(true)}
    {product(false, isPriceFirst)}
  </div>
);

/** Most examples here are gray or have thin lines, so all of them get the box. */
export const hasBox = true;

export default [] satisfies Pair[];

export const groups: PairGroups = {
  Alignment: [
    {
      isFull: true,
      do: { show: showNews(), reason: 'Title, text and photo start on one line, so the eye goes straight down.' },
      dont: { show: showNews('docs-layout-grids-steps'), reason: 'Each one starts further in. It looks like stairs.' },
    },
    {
      isFull: true,
      do: { show: showTrips(false), reason: 'The gap is empty, and people see two trips.' },
      dont: { show: showTrips(true), reason: 'A photo fills the gap, and the two cards run into each other.' },
    },
  ],
  Width: [
    {
      isFull: true,
      do: { show: showPlan(), reason: 'The tag is as wide as its words. Small things keep their size.' },
      dont: { show: showPlan('docs-layout-grids-stretched'), reason: 'The tag fills the column, and looks like a button.' },
    },
    {
      isFull: true,
      isStill: true,
      do: { show: showTeam(1), reason: 'The panel is as narrow as a phone, so it has one column too.' },
      dont: { show: showTeam(3), reason: 'Three columns, because the screen is wide. But the panel isn’t, and the words break.' },
    },
    {
      isFull: true,
      isStill: true,
      do: { show: showTool(false), reason: 'The menu keeps its width. Only the cards go below each other.' },
      dont: { show: showTool(true), reason: 'Everything gets narrower, also the menu, and no word is whole.' },
    },
  ],
  'Small screens': [
    {
      isFull: true,
      do: {
        show: () => (
          <div className="docs-layout-grids-narrow">
            <Stack gap="spacing-component-small">
              <Button fullWidth>Save changes</Button>
              <Button fullWidth kind="secondary">
                Cancel
              </Button>
            </Stack>
          </div>
        ),
        reason: 'With little room, the second button goes below the first.',
      },
      dont: {
        show: () => (
          <div className="docs-layout-grids-narrow">
            <Inline gap="spacing-component-small" wrap={false}>
              <Button>Save changes</Button>
              <Button kind="secondary">Cancel</Button>
            </Inline>
          </div>
        ),
        reason: 'One button hangs off the screen. People have to scroll to the side to find it.',
      },
    },
    {
      isFull: true,
      do: { show: showProduct(false), reason: 'First the name, then the price, on every screen.' },
      dont: { show: showProduct(true), reason: 'On a phone, the price comes first, and people don’t know what it is for.' },
    },
  ],
};
