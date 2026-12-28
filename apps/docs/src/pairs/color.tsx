import React from 'react';
import { CheckIcon } from '@superuikit/icons/CheckIcon';
import { Badge } from '../../../../packages/components/src/Badge';
import { Box } from '../../../../packages/components/src/Box';
import { Button, type ButtonProps } from '../../../../packages/components/src/Button';
import { BarChart } from '../../../../packages/components/src/Charts';
import { Inline } from '../../../../packages/components/src/Inline';
import { Label } from '../../../../packages/components/src/Label';
import { List, ListItem, ListItemLabel } from '../../../../packages/components/src/List';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../packages/components/src/Stack';
import { Tag, type TagProps } from '../../../../packages/components/src/Tag';
import { DarkTheme, LightTheme, ThemeProvider } from '../../../../packages/components/src/Theme';
import type { Pair, PairGroups } from '../components/Pairs';
import '../samples/color.css';

const showTags = (...tags: TagProps[]) =>
  function Tags() {
    return (
      <Inline gap="spacing-component-small">
        {tags.map((tag, index) => (
          <Tag key={index} {...tag} />
        ))}
      </Inline>
    );
  };

const showOrders = (...rows: [string, TagProps['variant'], string][]) =>
  function Orders() {
    return (
      <List>
        {rows.map(([name, variant, word]) => (
          <ListItem key={name} sublist endEnhancer={<Tag variant={variant}>{word}</Tag>}>
            <ListItemLabel>{name}</ListItemLabel>
          </ListItem>
        ))}
      </List>
    );
  };

const showActions = (...kinds: ButtonProps['kind'][]) =>
  function Actions() {
    return (
      <Inline gap="spacing-component-small" justify="center">
        {['Add to cart', 'Compare', 'Save'].map((name, index) => (
          <Button key={name} size="small" kind={kinds[index] ?? kinds.at(-1)}>
            {name}
          </Button>
        ))}
      </Inline>
    );
  };

const LANGUAGES = ['English', 'French', 'Spanish'];
const DAYS = ['Monday', 'Tuesday', 'Wednesday'];

/** Three rows, with the second one chosen. */
const showChoice = (names: string[], look: 'chosen' | 'faint' | 'loud') =>
  function Choice() {
    const [hasCheck, isLoud] = [look !== 'faint', look === 'loud'];
    return (
      <List>
        {names.map((name, index) => {
          const isChosen = index === 1;
          const className = isLoud ? 'docs-color-row--chosen docs-color-row--loud' : `docs-color-row--${look}`;
          return (
            <ListItem
              key={name}
              sublist
              className={isChosen ? className : undefined}
              artwork={isChosen && isLoud ? <Badge dot aria-label="Chosen" /> : undefined}
              endEnhancer={isChosen && hasCheck ? <CheckIcon size={20} /> : undefined}
            >
              {isChosen && isLoud ? <strong>{name}</strong> : name}
            </ListItem>
          );
        })}
      </List>
    );
  };

/** The same card in both themes. */
const showCards = (Text: () => React.ReactElement) =>
  function Cards() {
    return (
      <Inline gap="spacing-component-medium" justify="center">
        {[LightTheme, DarkTheme].map((theme) => (
          <ThemeProvider key={theme.colorScheme} theme={theme}>
            <Box padding="spacing-component-medium" background="color-background-default" border="color-border-default" radius="radius-component-medium">
              <Stack gap="spacing-component-xsmall">
                <Label>Team lunch</Label>
                <Text />
              </Stack>
            </Box>
          </ThemeProvider>
        ))}
      </Inline>
    );
  };

const showGuests = (className?: string) =>
  function Guests() {
    return (
      <div className={className}>
        <BarChart
          title="People in the course"
          summary="In 2026, 41 women and 39 men took the course. Both are more than a year before."
          data={[
            { year: '2025', women: 34, men: 28 },
            { year: '2026', women: 41, men: 39 },
          ]}
          x="year"
          xName="Year"
          y={[
            { key: 'women', name: 'Women' },
            { key: 'men', name: 'Men' },
          ]}
          size="small"
        />
      </div>
    );
  };

export default [] satisfies Pair[];

export const groups: PairGroups = {
  Meaning: [
    {
      do: {
        show: showTags({ variant: 'success', children: 'Paid' }, { variant: 'danger', children: 'Overdue' }),
        reason: 'The words carry the meaning, so everyone gets it.',
      },
      dont: {
        show: showTags({ variant: 'success', children: 'Invoice 1' }, { variant: 'danger', children: 'Invoice 2' }),
        reason: 'Two spots of color look the same to many people.',
      },
      hasBox: true,
    },
    {
      isFull: true,
      do: {
        show: showOrders(['Desk lamp', 'neutral', 'Offer'], ['Bookshelf', 'danger', 'Late']),
        reason: 'Red is only for what is late, so that is what people look at first.',
      },
      dont: {
        show: showOrders(['Desk lamp', 'danger', 'Offer'], ['Bookshelf', 'danger', 'Late']),
        reason: 'The offer is red because it looks good. It reads like a second problem.',
      },
      hasBox: true,
    },
    {
      isFull: true,
      do: { show: showGuests(), reason: 'Two colors that say nothing about people. The names above the bars say who is who.' },
      dont: {
        show: showGuests('docs-color-pink-and-blue'),
        reason: 'Pink and blue repeat an old idea about women and men.',
      },
    },
  ],
  Hierarchy: [
    {
      do: { show: showActions('primary', 'tertiary'), reason: 'One button has the strong color, so people see it first.' },
      dont: { show: showActions('primary'), reason: 'Three strong buttons, and none stands out.' },
    },
  ],
  Selection: [
    {
      isFull: true,
      do: { show: showChoice(LANGUAGES, 'chosen'), reason: 'A check mark and a gray background. People see the choice at a glance.' },
      dont: { show: showChoice(LANGUAGES, 'faint'), reason: 'One row is a little grayer. On many screens nobody can tell.' },
      hasBox: true,
    },
    {
      isFull: true,
      do: { show: showChoice(DAYS, 'chosen'), reason: 'Two signs are enough.' },
      dont: {
        show: showChoice(DAYS, 'loud'),
        reason: 'A dot, a thick line, bold text, a background and a check mark say the same thing five times.',
      },
      hasBox: true,
    },
  ],
  'Your own colors': [
    {
      do: {
        show: () => <Button colors={{ background: '#0e5c3a', text: '#ffffff' }}>Order</Button>,
        reason: 'White on dark green is easy to read, also outside in the sun.',
      },
      dont: {
        show: () => <Button colors={{ background: '#f6bc2f', text: '#ffffff' }}>Order</Button>,
        reason: 'White on yellow almost disappears.',
      },
    },
    {
      do: {
        show: showCards(() => <Paragraph size="small" color="color-text-subtle">Friday, 12:30</Paragraph>),
        reason: 'Its job is “subtle text”, so it gets a lighter gray in the dark.',
      },
      dont: {
        show: showCards(() => <Paragraph size="small" className="docs-color-fixed">Friday, 12:30</Paragraph>),
        reason: 'One fixed gray. On the dark card, the time is hard to read.',
      },
    },
  ],
};
