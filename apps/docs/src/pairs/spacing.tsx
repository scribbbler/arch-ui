import React from 'react';
import useBaseUrl from '@docusaurus/useBaseUrl';
import { Button } from '../../../../packages/components/src/Button';
import { Label } from '../../../../packages/components/src/Label';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../packages/components/src/Stack';
import type { Pair } from '../components/Pairs';
import '../samples/spacing.css';

const showPhotos = (inside: string, between: string) =>
  function Photos() {
    const [lake, mountains] = [useBaseUrl('/img/components/landscape.svg'), useBaseUrl('/img/components/mountains.svg')];
    return (
      <Stack gap={between}>
        {[
          { src: lake, words: 'The lake in May' },
          { src: mountains, words: 'On the way up' },
        ].map(({ src, words }) => (
          <Stack key={words} gap={inside}>
            <img className="docs-spacing-photo" src={src} alt="" />
            <Paragraph size="small">{words}</Paragraph>
          </Stack>
        ))}
      </Stack>
    );
  };

const BAGS = [
  { name: 'Hand luggage', things: ['Passport', 'Headphones'] },
  { name: 'Suitcase', things: ['Rain coat', 'Hiking boots'] },
];

const showBags = (inside: string, between: string) => () => (
  <Stack gap={between}>
    {BAGS.map(({ name, things }) => (
      <Stack key={name} gap={inside}>
        <Label>{name}</Label>
        {things.map((thing) => (
          <Paragraph key={thing} size="small">
            {thing}
          </Paragraph>
        ))}
      </Stack>
    ))}
  </Stack>
);

const showTasks = (density: 'comfortable' | 'compact') => () => (
  <div data-density={density}>
    <Stack gap="spacing-component-small">
      {['Accept', 'Move', 'Decline'].map((name) => (
        <div key={name} className={name === 'Move' ? 'docs-spacing-press' : undefined}>
          <Button fullWidth kind="secondary">
            {name}
          </Button>
        </div>
      ))}
    </Stack>
  </div>
);

export default [
  {
    isFull: true,
    do: { show: showPhotos('spacing-component-xsmall', 'spacing-component-xlarge'), reason: 'The words are close to their photo, so nobody has to think.' },
    dont: { show: showPhotos('spacing-component-large', 'spacing-component-large'), reason: '“The lake in May” is in the middle. Is it about the photo above or below?' },
  },
  {
    isFull: true,
    do: { show: showBags('spacing-component-xsmall', 'spacing-component-xlarge'), reason: 'Small spaces inside, a large one between. People see two bags at once.' },
    dont: { show: showBags('spacing-14', 'spacing-18'), reason: 'The two sizes are almost equal. It looks like a mistake, and like one long list.' },
  },
  {
    isFull: true,
    isStill: true,
    do: { show: showTasks('comfortable'), reason: 'On a phone, use Comfortable. A finger that lands too low still hits one button.' },
    dont: { show: showTasks('compact'), reason: 'Compact is for a mouse. Here the finger is on two buttons.' },
    hasBox: true,
  },
] satisfies Pair[];
