import React from 'react';
import { SearchIcon } from '@superuikit/icons/SearchIcon';
import { Avatar } from '../../../../packages/components/src/Avatar';
import { Button } from '../../../../packages/components/src/Button';
import { Inline } from '../../../../packages/components/src/Inline';
import { Label } from '../../../../packages/components/src/Label';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../packages/components/src/Stack';
import type { Pair, PairGroups } from '../components/Pairs';
import { Backpack, DoorSign, Garland, Lake } from '../samples/alternative-text';
import { Heard } from '../samples/screen-readers';

/** A picture, and what people hear in its place. */
const show = (picture: React.ReactElement, ...heard: string[]) =>
  function SeenAndHeard() {
    return (
      <Stack gap="spacing-component-large">
        {picture}
        <Heard>{heard}</Heard>
      </Stack>
    );
  };

const party = (
  <Stack gap="spacing-component-medium">
    <Garland />
    <Label size="large">Street party on May 2</Label>
  </Stack>
);

const Ada = ({ isSilent = false }: { isSilent?: boolean }) => (
  <Inline gap="spacing-component-medium" wrap={false}>
    <Avatar name="Ada Reed" aria-hidden={isSilent || undefined} />
    <Label>Ada Reed, project lead</Label>
  </Inline>
);

const search = (name: string) => (
  <Inline justify="center">
    <Button kind="secondary" shape="square" aria-label={name}>
      <SearchIcon size={20} />
    </Button>
  </Inline>
);

const hours = (
  <Stack gap="spacing-component-small">
    <Label size="large">Opening hours</Label>
    <Paragraph>Monday to Friday, 9 AM to 6 PM</Paragraph>
    <Paragraph>Saturday, 10 AM to 2 PM</Paragraph>
  </Stack>
);

/** Most examples here are gray or have thin lines, so all of them get the box. */
export const hasBox = true;

export default [
  {
    isFull: true,
    do: {
      show: show(hours, 'Opening hours', 'Monday to Friday, 9 AM to 6 PM', 'Saturday, 10 AM to 2 PM'),
      reason: 'Real text. Everyone can hear it, make it larger or translate it.',
    },
    dont: { show: show(<DoorSign />, 'Door, image'), reason: 'The hours are only in the photo. They are small, and nobody hears them.' },
  },
] satisfies Pair[];

export const content: PairGroups = {
  'Repeated text': [
    {
      isFull: true,
      do: { show: show(<Ada isSilent />, 'Ada Reed, project lead'), reason: 'The name is beside the photo, so the photo stays silent.' },
      dont: { show: show(<Ada />, 'Ada Reed, image', 'Ada Reed, project lead'), reason: 'People hear the name twice. In a list of 20 people, that is tiring.' },
    },
  ],
  'Content guidelines': [
    {
      isFull: true,
      do: {
        show: show(<Backpack />, 'Blue backpack with two side pockets, image'),
        reason: 'In a shop, people want to know what they get.',
      },
      dont: { show: show(<Backpack />, 'Picture of a bag, image'), reason: 'That it is a picture is said anyway. The rest fits any bag.' },
    },
    {
      isFull: true,
      do: { show: show(party, 'Street party on May 2'), reason: 'The flags are only nice, so nobody has to hear about them.' },
      dont: {
        show: show(party, 'Line with six small flags, image', 'Street party on May 2'),
        reason: 'The flags come first, and people wait for the news.',
      },
    },
    {
      isFull: true,
      do: {
        show: show(<Lake />, 'A quiet lake between mountains, with nobody around, image'),
        reason: 'The photo is there for its calm. Now everyone feels it.',
      },
      dont: { show: show(<Lake />, 'Water, trees and mountains, image'), reason: 'All true, and still nobody knows why they would go there.' },
    },
    {
      isFull: true,
      do: { show: show(search('Search'), 'Search, button'), reason: 'It says what happens when people press it.' },
      dont: { show: show(search('Magnifying glass'), 'Magnifying glass, button'), reason: 'It says what the picture looks like. What does it do?' },
    },
  ],
};
