import React from 'react';
import { Box } from '../../../../packages/components/src/Box';
import { Inline } from '../../../../packages/components/src/Inline';
import { Label } from '../../../../packages/components/src/Label';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../packages/components/src/Stack';
import { SystemBanner, type SystemBannerProps } from '../../../../packages/components/src/SystemBanner';
import type { Pair, PairGroups } from '../components/Pairs';
import '../samples/system-banner.css';

const navigation = (
  <Box paddingX="spacing-component-large" paddingY="spacing-component-large" background="color-background-subtle">
    <Inline justify="space-between" wrap={false}>
      <Label>Lamp shop</Label>
      <Paragraph size="small">Menu</Paragraph>
    </Inline>
  </Box>
);

/** The top of an online shop. What is given goes above the navigation. */
const page = (top: React.ReactNode) => (
  <Box border="color-border-default">
    {top}
    {navigation}
    <Box padding="spacing-component-large">
      <Paragraph size="small">Lamps for the kitchen, the desk and the garden</Paragraph>
    </Box>
  </Box>
);

const show = (...banners: SystemBannerProps[]) => () =>
  page(
    banners.map((banner, index) => (
      <SystemBanner key={index} icon {...banner} />
    )),
  );

const payments = { variant: 'error', emphasis: 'strong', children: 'Payments don’t work right now' } as const;
const SLOW_ORDERS = 'Orders take a day longer';

/** Most examples here are gray or have thin lines, so all of them get the box. */
export const hasBox = true;

export default [
  {
    isFull: true,
    do: {
      show: show({ variant: 'error', children: 'Payments don’t work right now' }),
      reason: 'It’s true for everyone, on every page of the shop.',
    },
    dont: {
      show: show({ variant: 'success', children: 'Your photo was saved' }),
      reason: 'It’s news for one person, for a moment. A toast is enough.',
    },
  },
  {
    isFull: true,
    do: { show: show(), reason: 'The top is quiet, so people look when something is there.' },
    dont: {
      show: show({ variant: 'info', children: '20% off all lamps' }),
      reason: 'People learn to look past it, also on the day when it matters.',
    },
  },
  {
    isFull: true,
    do: { show: show({ children: SLOW_ORDERS }), reason: 'It’s good to know, and nothing is broken. The soft look is enough.' },
    dont: {
      show: show({ emphasis: 'strong', children: SLOW_ORDERS }),
      reason: 'It’s as loud as a real problem. Keep strong for the worst days.',
    },
  },
  {
    isFull: true,
    isStill: true,
    do: { show: show(payments), reason: 'The banner is on top, and the navigation moves down.' },
    dont: {
      show: () => (
        <div className="docs-system-banner__covered">
          {page(null)}
          <Stack>
            <SystemBanner icon {...payments} />
          </Stack>
        </div>
      ),
      reason: 'The banner covers the name of the shop and the menu.',
    },
  },
  {
    isFull: true,
    isStill: true,
    do: { show: show(payments), reason: 'The worst news stands alone.' },
    dont: {
      show: show(
        payments,
        { variant: 'warning', children: SLOW_ORDERS },
        { variant: 'info', children: 'New hours on Monday' },
      ),
      reason: 'With three banners, nobody reads the third, and the page is far down.',
    },
  },
  {
    isFull: true,
    do: {
      show: show({ variant: 'success', children: 'Payments work again' }),
      reason: 'People who left can come back and pay.',
    },
    dont: { show: show(), reason: 'The bad news is just gone, and people don’t dare to try.' },
  },
] satisfies Pair[];

export const content: PairGroups = {
  Messages: [
    {
      isFull: true,
      do: {
        show: show({ variant: 'warning', href: '#messages', children: 'Uploads are slow right now. See the status.' }),
        reason: 'One sentence, and the rest is one press away.',
      },
      dont: {
        show: show({
          variant: 'warning',
          children:
            'Since 9 AM, uploads take longer than usual. Our team found the cause and works on it. Photos that you sent before are safe. We write here again at noon, or earlier if there is news.',
        }),
        reason: 'It pushes the whole page down, and few people read to the end.',
      },
    },
  ],
};
