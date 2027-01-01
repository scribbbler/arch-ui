import React from 'react';
import { AddIcon } from '@superuikit/icons/AddIcon';
import { DeleteIcon } from '@superuikit/icons/DeleteIcon';
import { EditIcon } from '@superuikit/icons/EditIcon';
import { HomeIcon } from '@superuikit/icons/HomeIcon';
import { PersonIcon } from '@superuikit/icons/PersonIcon';
import { SearchIcon } from '@superuikit/icons/SearchIcon';
import { ShareIcon } from '@superuikit/icons/ShareIcon';
import { StarIcon } from '@superuikit/icons/StarIcon';
import { BottomNavigation } from '../../../../packages/components/src/BottomNavigation';
import { Button } from '../../../../packages/components/src/Button';
import { FloatingButton, type FloatingButtonProps } from '../../../../packages/components/src/FloatingButton';
import { FormControl, FormLabel } from '../../../../packages/components/src/FormControl';
import { Input } from '../../../../packages/components/src/Input';
import { Stack } from '../../../../packages/components/src/Stack';
import { PhotoSample } from '../components/Samples';
import type { Pair, PairGroups } from '../components/Pairs';
import { Screen } from '../samples/button-dock';
import { Entries, NOTES } from '../samples/floating-button';

/** In a corner of the nearest screen or photo. */
const floating = (label: string, icon: React.ReactNode, props?: Partial<FloatingButtonProps>) => (
  <FloatingButton within="parent" label={label} icon={icon} {...props} />
);

const newNote = (props?: Partial<FloatingButtonProps>) => floating('New note', <EditIcon />, props);
const notes = <Entries title="Notes" entries={NOTES} />;

const fields = (
  <Stack gap="spacing-component-medium">
    {[
      ['Name', 'Ada Reed'],
      ['Phone', '555 0134'],
      ['City', 'Lisbon'],
    ].map(([label, value]) => (
      <FormControl key={label}>
        <FormLabel>{label}</FormLabel>
        <Input size="small" defaultValue={value} />
      </FormControl>
    ))}
  </Stack>
);

const places = (
  <BottomNavigation
    aria-label="Main places"
    activeKey="home"
    items={[
      { key: 'home', label: 'Home', icon: <HomeIcon /> },
      { key: 'search', label: 'Search', icon: <SearchIcon /> },
      { key: 'me', label: 'Me', icon: <PersonIcon /> },
    ]}
  />
);

export const groups: PairGroups = {
  Purpose: [
    {
      isStill: true,
      isFull: true,
      do: {
        show: () => <Screen bar={newNote()}>{notes}</Screen>,
        reason: 'One button for the thing people do most.',
      },
      dont: {
        show: () => (
          <Screen
            bar={
              <div className="docs-floating-stack">
                <FloatingButton corner="none" kind="neutral" label="Share" icon={<ShareIcon />} />
                <FloatingButton corner="none" kind="neutral" label="Search" icon={<SearchIcon />} />
                <FloatingButton corner="none" label="New note" icon={<EditIcon />} />
              </div>
            }
          >
            {notes}
          </Screen>
        ),
        reason: 'Three buttons fight for attention, and cover the list.',
      },
    },
    {
      isStill: true,
      isFull: true,
      do: {
        show: () => (
          <Screen hasAnyHeight>
            <Stack gap="spacing-component-large">
              {fields}
              <Button fullWidth>Save contact</Button>
            </Stack>
          </Screen>
        ),
        reason: 'The last step of a form stands at its end.',
      },
      dont: {
        show: () => (
          <Screen hasAnyHeight bar={floating('Save contact', <AddIcon />, { showLabel: true })}>
            {fields}
          </Screen>
        ),
        reason: 'It floats over the fields, and hides the last one.',
      },
    },
    {
      do: {
        show: () => <FloatingButton corner="none" icon={<AddIcon />} label="Add photos" showLabel />,
        reason: 'Adding is safe, and people do it all day.',
      },
      dont: {
        show: () => <FloatingButton corner="none" icon={<DeleteIcon />} label="Delete all" showLabel />,
        reason: 'It’s always under the thumb, so one slip is enough.',
      },
    },
  ],
  Placement: [
    {
      isStill: true,
      isFull: true,
      do: {
        show: () => (
          <Screen isAtEnd bar={newNote({ showLabel: true })}>
            {notes}
            <div className="docs-floating-end" />
          </Screen>
        ),
        reason: 'Free space at the end lets people read and press the last note.',
      },
      dont: {
        show: () => (
          <Screen isAtEnd bar={newNote({ showLabel: true })}>
            {notes}
          </Screen>
        ),
        reason: 'The last note stays under the button.',
      },
    },
    {
      isStill: true,
      isFull: true,
      do: {
        show: () => (
          <Screen
            bar={
              <div className="docs-floating-frame">
                {places}
                <div className="docs-floating-above-bar">
                  <FloatingButton corner="none" label="New note" icon={<EditIcon />} />
                </div>
              </div>
            }
          >
            {notes}
          </Screen>
        ),
        reason: 'Above the bar, people hit what they want.',
      },
      dont: {
        show: () => (
          <Screen
            bar={
              <>
                {places}
                <div className="docs-floating-on-bar">
                  <FloatingButton corner="none" label="New note" icon={<EditIcon />} />
                </div>
              </>
            }
          >
            {notes}
          </Screen>
        ),
        reason: 'It lies on the bar, and nobody can press “Me”.',
      },
    },
  ],
  Icons: [
    {
      do: {
        show: () => <FloatingButton corner="none" icon={<EditIcon />} label="Write a note" showLabel />,
        reason: 'A pen and three words leave no doubt.',
      },
      dont: {
        show: () => <FloatingButton corner="none" icon={<StarIcon />} label="Write a note" />,
        reason: 'A star alone could save, rate or collect something.',
      },
    },
  ],
  Color: [
    {
      isFull: true,
      do: {
        show: () => (
          <PhotoSample>
            <div className="docs-floating-space" />
            {floating('Add a place', <AddIcon />, { showLabel: true, kind: 'neutral', isSeeThrough: true })}
          </PhotoSample>
        ),
        reason: 'The button brings its own background, so the words stay readable.',
      },
      dont: {
        show: () => (
          <PhotoSample>
            <div className="docs-floating-space" />
            <div className="docs-floating-in-corner">
              <Button kind="tertiary" startEnhancer={<AddIcon />}>
                Add a place
              </Button>
            </div>
          </PhotoSample>
        ),
        reason: 'Bare words get lost in the picture.',
      },
    },
  ],
};

export default [] satisfies Pair[];
