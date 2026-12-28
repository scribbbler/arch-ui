import React from 'react';
import { SearchIcon } from '@superuikit/icons/SearchIcon';
import { Button } from '../../../../packages/components/src/Button';
import { Inline } from '../../../../packages/components/src/Inline';
import { Label } from '../../../../packages/components/src/Label';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../packages/components/src/Stack';
import { BadgeIllustration } from '../components/BadgeIllustration';
import type { Pair, PairGroups } from '../components/Pairs';
import '../samples/illustrations.css';

/** One message with its pictures above it. */
const showMessage = (names: string[], title: string, text: string) => () => (
  <Stack gap="spacing-component-medium" align="center">
    <Inline gap="spacing-component-medium" justify="center">
      {names.map((name) => (
        <BadgeIllustration key={name} name={name} size={64} />
      ))}
    </Inline>
    <Stack gap="spacing-component-xsmall" align="center">
      <Label size="large">{title}</Label>
      <Paragraph size="small">{text}</Paragraph>
    </Stack>
  </Stack>
);

/** A title with a picture beside it. */
const showTitle = (className?: string) => () => (
  <Inline gap="spacing-component-medium" align="center" wrap={false}>
    <BadgeIllustration name="calendar" className={className} />
    <Label size="large">Plan your week</Label>
  </Inline>
);

const showGlobe = (className?: string) => () => <BadgeIllustration name="globe" size={96} className={className} />;

export default [] satisfies Pair[];

export const groups: PairGroups = {
  Purpose: [
    {
      do: { show: showMessage(['shopping'], 'Your order is ready', 'Pick it up by May 2.'), reason: 'One picture for one message. People get it at a glance.' },
      dont: {
        show: showMessage(['shopping', 'bell', 'gift'], 'Your order is ready', 'Pick it up by May 2.'),
        reason: 'Three pictures want to be looked at. Is it an order, a reminder or a present?',
      },
    },
    {
      do: { show: showMessage(['warning'], 'Your card didn’t work', 'Try another one.'), reason: 'The picture says that something needs attention, and it stays calm.' },
      dont: { show: showMessage(['ribbon'], 'Your card didn’t work', 'Try another one.'), reason: 'A prize next to bad news feels like a joke.' },
    },
  ],
  Placement: [
    {
      do: { show: () => <Button startEnhancer={<SearchIcon size={20} />}>Find a room</Button>, reason: 'A button has a simple icon in the color of its text.' },
      dont: {
        show: () => <Button startEnhancer={<BadgeIllustration name="search" size={40} />}>Find a room</Button>,
        reason: 'A picture is too much for a button, and its black parts vanish.',
      },
    },
  ],
  Size: [
    {
      do: { show: showTitle(), reason: 'At 48, people see the page of a calendar, and the clock on it.' },
      dont: { show: showTitle('docs-illustrations-tiny'), reason: 'This small, the lines run together. Use an icon here.' },
    },
    {
      do: { show: showGlobe(), reason: 'It is as wide as it is high, so the globe is round.' },
      dont: { show: showGlobe('docs-illustrations-stretched'), reason: 'Pulled wide to fill the space, it looks broken.' },
    },
  ],
};
