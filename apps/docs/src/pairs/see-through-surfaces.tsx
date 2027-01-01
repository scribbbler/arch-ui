import React from 'react';
import { MyLocationIcon } from '@superuikit/icons/MyLocationIcon';
import { Button } from '../../../../packages/components/src/Button';
import { FloatingButton } from '../../../../packages/components/src/FloatingButton';
import { Label } from '../../../../packages/components/src/Label';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../packages/components/src/Stack';
import { PictureMap } from '../../../../packages/components/src/test-utils/PictureMap';
import type { Pair, PairGroups } from '../components/Pairs';
import { Photo, Surface, type Level } from '../samples/see-through-surfaces';

/* ─── Where ──────────────────────────────────────────────────────────────────── */

const findMe = (
  <div>
    <FloatingButton corner="none" kind="neutral" isSeeThrough showLabel size="small" icon={<MyLocationIcon />} label="Find me" />
  </div>
);

const OnMap = (): React.ReactElement => (
  <div className="docs-guidance__over docs-guidance__over--bottom">
    <PictureMap />
    {findMe}
  </div>
);

const OnPage = (): React.ReactElement => (
  <Stack gap="spacing-component-large">
    <Label size="large">Your nearest shop</Label>
    <Paragraph size="small">We need to know where you are to find it.</Paragraph>
    {findMe}
  </Stack>
);

const GUIDE = [
  'The path starts behind the station and follows the water.',
  'After an hour, you reach a small beach. Bring something to eat.',
  'The way back is shorter, through the forest.',
];

const guide = GUIDE.map((text) => (
  <Paragraph key={text} size="small">
    {text}
  </Paragraph>
));

const TitleOnPhoto = (): React.ReactElement => (
  <div className="docs-see-through-surfaces-guide">
    <Photo isLow>
      <div>
        <Surface level="medium">
          <Label>Around the lake</Label>
        </Surface>
      </div>
    </Photo>
    <div className="docs-see-through-surfaces-guide__text">
      <Stack gap="spacing-component-small">{guide}</Stack>
    </div>
  </div>
);

const PageOnPhoto = (): React.ReactElement => (
  <Photo>
    <Surface level="thin">
      <Stack gap="spacing-component-small">
        <Label>Around the lake</Label>
        {guide}
      </Stack>
    </Surface>
  </Photo>
);

/* ─── Layers ─────────────────────────────────────────────────────────────────── */

const showTicket = (button: React.ReactElement) => () => (
  <Photo name="mountains">
    <Surface level="medium">
      <Stack gap="spacing-component-medium" align="start">
        <Label>Two tickets for the cable car</Label>
        {button}
      </Stack>
    </Surface>
  </Photo>
);

/* ─── Words ──────────────────────────────────────────────────────────────────── */

const showSave = (color?: string) => () => (
  <Photo name="mountains">
    <Surface level="thin">
      <Label color={color}>Save this place</Label>
    </Surface>
  </Photo>
);

const showAddress = (level: Level, color?: string) => () => (
  <Photo>
    <Surface level={level}>
      <Label color={color}>Cabin 7</Label>
      <Paragraph size="small" color={color}>
        12 Shore Road
      </Paragraph>
      <Paragraph size="small" color={color}>
        The key is under the blue bucket.
      </Paragraph>
    </Surface>
  </Photo>
);

export default [] satisfies Pair[];

export const groups: PairGroups = {
  Placement: [
    {
      isFull: true,
      do: { show: () => <OnMap />, reason: 'The streets shine through, so the button hides less of the map.' },
      dont: { show: () => <OnPage />, reason: 'There is nothing to see through it. It looks weak, as if it were off.' },
      hasBox: true,
    },
    {
      isFull: true,
      do: { show: () => <TitleOnPhoto />, reason: 'Only the title floats on the photo. The text has a plain background.' },
      dont: { show: () => <PageOnPhoto />, reason: 'The whole text lies on the photo. That is tiring to read.' },
    },
  ],
  Layers: [
    {
      isFull: true,
      do: { show: showTicket(<Button size="small">Show tickets</Button>), reason: 'One see-through panel, with a solid button on it.' },
      dont: {
        show: showTicket(
          <Surface level="thin">
            <Surface level="thin">Show tickets</Surface>
          </Surface>,
        ),
        reason: 'See-through on see-through. The layers run together, and the button is lost.',
      },
    },
  ],
  Words: [
    {
      isFull: true,
      do: { show: showSave(), reason: 'The default text color can be read on every photo.' },
      dont: { show: showSave('color-text-danger'), reason: 'Red words on a photo with a red sky are hard to read.' },
    },
    {
      isFull: true,
      do: { show: showAddress('thick'), reason: 'Three lines need a quiet place, so they stand on Thick.' },
      dont: { show: showAddress('thin', 'color-text-subtle'), reason: 'Three gray lines on Thin. The photo comes through, and the words get lost.' },
    },
  ],
};
