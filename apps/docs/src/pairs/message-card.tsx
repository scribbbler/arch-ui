import React from 'react';
import { Grid } from '../../../../packages/components/src/Grid';
import { Label } from '../../../../packages/components/src/Label';
import { MessageCard, type MessageCardProps } from '../../../../packages/components/src/MessageCard';
import { Stack } from '../../../../packages/components/src/Stack';
import { nothing } from '../components/Anatomy/types';
import type { Pair } from '../components/Pairs';
import { PictureCard } from '../samples/message-card';

const album = {
  heading: 'Share an album',
  paragraph: 'Your family can add photos too.',
  buttonLabel: 'Share an album',
  onClose: nothing,
};

const TIPS = [
  { day: 'Monday', tip: { heading: 'Water in the morning', paragraph: 'The soil stays wet longer.', onClose: nothing } },
  { day: 'Tuesday', tip: { heading: 'Cut roses in March', paragraph: 'Before the first leaves.', onClose: nothing } },
];

/** A place with a name above it, so two cards are not together on one page. */
const Frame = ({ name, children }: { name: string; children: React.ReactNode }) => (
  <Stack gap="spacing-component-small">
    <Label size="small">{name}</Label>
    {children}
  </Stack>
);

/** The same card in a light and in a dark theme. */
const BothThemes = ({ colors }: Pick<MessageCardProps, 'colors'>) => (
  <Stack gap="spacing-component-medium">
    {(['light', 'dark'] as const).map((theme) => (
      <Frame key={theme} name={theme === 'light' ? 'Light theme' : 'Dark theme'}>
        <div data-theme={theme}>
          <MessageCard colors={colors} heading="Autumn sale" paragraph="All desk lamps at half the price." onClose={nothing} />
        </div>
      </Frame>
    ))}
  </Stack>
);

export default [
  {
    isFull: true,
    do: {
      show: () => (
        <PictureCard
          picture="landscape"
          imagePlacement="end"
          heading="Your photo book is ready"
          paragraph="Pick it up before Friday."
        />
      ),
      reason: 'This is nice to read, and it can wait.',
    },
    dont: {
      show: () => (
        <PictureCard
          picture="landscape"
          imagePlacement="end"
          heading="Payment failed"
          paragraph="Your card has expired."
        />
      ),
      reason: 'A problem in a pretty box looks like an ad. Use an alert.',
    },
  },
  {
    isFull: true,
    do: { show: () => <MessageCard {...album} />, reason: 'Plain words, and one thing to do.' },
    dont: {
      show: () => (
        <MessageCard
          colors={{ background: '#7a1f1f', text: '#ffffff' }}
          heading="ONLY TODAY: SHARE MORE"
          paragraph="Don’t miss out on the best way to share."
          buttonLabel="Get it now"
        />
      ),
      reason: 'It looks like an ad, so people look past it.',
    },
  },
  {
    isFull: true,
    do: { show: () => <MessageCard {...album} />, reason: 'One message gets read.' },
    dont: {
      show: () => (
        <Stack gap="spacing-component-small">
          <MessageCard {...album} />
          <MessageCard
            heading="Invite a friend"
            paragraph="Your friend gets the first month for free."
            buttonLabel="Send an invite"
            onClose={nothing}
          />
        </Stack>
      ),
      reason: 'With two in a row, people stop reading.',
    },
  },
  {
    isFull: true,
    do: {
      show: () => (
        <Grid columns={2} gap="spacing-component-small">
          {TIPS.map(({ day, tip }) => (
            <Frame key={day} name={day}>
              <PictureCard picture="landscape" imagePlacement="top" {...tip} />
            </Frame>
          ))}
        </Grid>
      ),
      reason: 'Each day the picture is on top, and the words are in the same place.',
    },
    dont: {
      show: () => (
        <Stack gap="spacing-component-medium">
          <Frame name={TIPS[0].day}>
            <PictureCard picture="landscape" imagePlacement="start" {...TIPS[0].tip} />
          </Frame>
          <Frame name={TIPS[1].day}>
            <PictureCard picture="landscape" imagePlacement="end" {...TIPS[1].tip} />
          </Frame>
        </Stack>
      ),
      reason: 'The picture jumps from side to side, and so do the words.',
    },
  },
  {
    isFull: true,
    isStill: true,
    do: {
      show: () => <BothThemes colors={{ background: '#7a2e1d', text: '#fff4ec' }} />,
      reason: 'Your own colors stay the same in dark mode. These can be read in both.',
    },
    dont: {
      show: () => <BothThemes colors={{ background: '#ffe14d', text: '#ffffff' }} />,
      reason: 'White on yellow is hard to read, and the card is much too bright at night.',
    },
    hasBox: true,
  },
  {
    isFull: true,
    do: {
      show: () => (
        <MessageCard
          heading="Try the new calendar"
          paragraph="It shows two weeks at once."
          buttonLabel="Open the calendar"
          onClose={() => {}}
        />
      ),
      reason: 'People can close it, and it never comes back.',
    },
    dont: {
      show: () => (
        <MessageCard
          heading="Try the new calendar"
          paragraph="It shows two weeks at once."
          buttonLabel="Open the calendar"
        />
      ),
      reason: 'The same tip is there every morning, and nobody can put it away.',
    },
  },
] satisfies Pair[];
