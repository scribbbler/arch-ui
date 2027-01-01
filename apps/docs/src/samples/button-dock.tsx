/* The live examples on the page of Button dock. */
import React, { useState } from 'react';
import { Button } from '../../../../packages/components/src/Button';
import { ButtonDock } from '../../../../packages/components/src/ButtonDock';
import { Divider } from '../../../../packages/components/src/Divider';
import { Grid } from '../../../../packages/components/src/Grid';
import { Heading } from '../../../../packages/components/src/Heading';
import { Inline } from '../../../../packages/components/src/Inline';
import { Label } from '../../../../packages/components/src/Label';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../packages/components/src/Stack';
import './button-dock.css';

/** A small screen with a page and a bar at its bottom. */
export function Screen({
  children,
  bar,
  scrollName,
  isLow = false,
  isAtEnd = false,
  isOver = false,
  hasAnyHeight = false,
}: {
  children: React.ReactNode;
  bar?: React.ReactNode;
  /** People can scroll it. The name is for screen readers. */
  scrollName?: string;
  isLow?: boolean;
  /** Shows the end of a long page. */
  isAtEnd?: boolean;
  /** The bar lies over the page. */
  isOver?: boolean;
  /** As high as what is in it. */
  hasAnyHeight?: boolean;
}): React.ReactElement {
  const join = (...classes: (string | false | undefined)[]) => classes.filter(Boolean).join(' ');
  return (
    <div
      className={join(
        'docs-dock-screen',
        isLow && 'docs-dock-screen--low',
        scrollName && 'docs-dock-screen--scrolls',
        hasAnyHeight && 'docs-dock-screen--fits',
      )}
      {...(scrollName && { role: 'region', 'aria-label': scrollName, tabIndex: 0 })}
    >
      <div className={join('docs-dock-screen__page', isAtEnd && 'docs-dock-screen__page--at-end')}>
        <div>{children}</div>
      </div>
      {isOver ? <div className="docs-dock-screen__bar--over">{bar}</div> : bar}
    </div>
  );
}

const GROCERIES = [
  { name: 'Tomatoes', price: '€2.40' },
  { name: 'Bread', price: '€3.20' },
  { name: 'Milk', price: '€1.30' },
  { name: 'Coffee', price: '€7.90' },
  { name: 'Rice', price: '€2.60' },
  { name: 'Apples', price: '€3.10' },
  { name: 'Olive oil', price: '€8.50' },
  { name: 'Pasta', price: '€3.40' },
];

/** Things to buy, with a line between them. */
export function GroceryList({ count = GROCERIES.length }: { count?: number }): React.ReactElement {
  return (
    <Stack gap="spacing-component-medium">
      {GROCERIES.slice(0, count).map(({ name, price }, index) => (
        <React.Fragment key={name}>
          {index > 0 && <Divider />}
          <Inline justify="space-between" gap="spacing-component-small">
            <Label size="small">{name}</Label>
            <Paragraph size="small">{price}</Paragraph>
          </Inline>
        </React.Fragment>
      ))}
    </Stack>
  );
}

const smallDock = <ButtonDock position="sticky" primaryAction={<Button size="xsmall">Save</Button>} />;

/** One page, and the dock is as wide as all of it. */
export const FixedDock = () => (
  <Screen isLow bar={smallDock}>
    <Paragraph size="xsmall">A long page with many fields.</Paragraph>
  </Screen>
);

/** Two parts, and the dock belongs to one of them. */
export const StickyDock = () => (
  <Grid columns={2} gap="spacing-component-small">
    <Screen isLow>
      <Paragraph size="xsmall">A list</Paragraph>
    </Screen>
    <Screen isLow bar={smallDock}>
      <Paragraph size="xsmall">A panel</Paragraph>
    </Screen>
  </Grid>
);

/** A list that scrolls, with a button that stays. */
function Groceries({ name }: { name: string }): React.ReactElement {
  const [isOrdered, setIsOrdered] = useState(false);
  const list = (
    <Stack gap="spacing-component-large">
      <Heading level={4} size="xsmall">
        Your groceries
      </Heading>
      <GroceryList />
    </Stack>
  );
  return (
    <Screen
      scrollName={name}
      bar={
        <ButtonDock
          position="sticky"
          note={<span role="status">{isOrdered ? 'Thanks, we’re on it.' : 'Arrives tomorrow before noon'}</span>}
          primaryAction={
            <Button fullWidth onClick={() => setIsOrdered(!isOrdered)}>
              {isOrdered ? 'Order again' : 'Order, €32.40'}
            </Button>
          }
          secondaryAction={
            <Button kind="secondary" fullWidth>
              Save for later
            </Button>
          }
        />
      }
    >
      {list}
    </Screen>
  );
}

export const NarrowGroceries = () => <Groceries name="Groceries on a phone" />;
export const WideGroceries = () => <Groceries name="Groceries on a computer" />;
