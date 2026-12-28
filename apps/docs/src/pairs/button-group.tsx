import React from 'react';
import { Button } from '../../../../packages/components/src/Button';
import { ButtonGroup, type ButtonGroupProps } from '../../../../packages/components/src/ButtonGroup';
import { FormControl, FormLabel } from '../../../../packages/components/src/FormControl';
import { Inline } from '../../../../packages/components/src/Inline';
import { SegmentedControl } from '../../../../packages/components/src/SegmentedControl';
import { Select } from '../../../../packages/components/src/Select';
import type { Pair, PairGroups } from '../components/Pairs';

const show = (name: string, words: string[], props?: Partial<ButtonGroupProps>) => () => (
  <ButtonGroup aria-label={name} {...props}>
    {words.map((word) => (
      <Button key={word}>{word}</Button>
    ))}
  </ButtonGroup>
);

const SUBJECTS = ['Art', 'Biology', 'Chemistry', 'Drama', 'French', 'History', 'Math', 'Music', 'Physics', 'Spanish'];
const TOOLS = ['Pans and lids', 'Kitchen knives', 'Wooden spoons', 'Cutting boards', 'Measuring cups'];

/** Most examples here are gray or have thin lines, so all of them get the box. */
export const hasBox = true;

export default [
  {
    do: {
      show: show('This photo', ['Rotate', 'Crop', 'Copy'], { overflow: 'wrap' }),
      reason: 'All three do something with the same photo.',
    },
    dont: {
      show: show('This photo', ['Rotate', 'Crop', 'Log out'], { overflow: 'wrap' }),
      reason: '“Log out” has nothing to do with the photo.',
    },
  },
  {
    do: {
      show: show('This page', ['Print', 'Share', 'Copy'], { overflow: 'wrap' }),
      reason: 'The same height and corners say that they belong together.',
    },
    dont: {
      show: () => (
        <Inline gap="spacing-component-small">
          <Button size="large">Print</Button>
          <Button kind="secondary" size="xsmall">
            Share
          </Button>
          <Button kind="tertiary" shape="pill">
            Copy
          </Button>
        </Inline>
      ),
      reason: 'Loose buttons that all differ look like three accidents.',
    },
  },
  {
    do: {
      show: () => (
        <SegmentedControl
          aria-label="Show shops as"
          defaultActiveId="list"
          options={[
            { id: 'list', label: 'List' },
            { id: 'map', label: 'Map' },
          ]}
        />
      ),
      reason: 'One frame around both says that one is always on.',
    },
    dont: {
      show: show('Show shops as', ['List', 'Map'], { defaultSelected: 0 }),
      reason: 'Loose buttons look as if people could turn on both.',
    },
  },
  {
    isFull: true,
    do: {
      show: () => (
        <FormControl>
          <FormLabel>Subject</FormLabel>
          <Select defaultValue="Art">
            {SUBJECTS.map((subject) => (
              <option key={subject}>{subject}</option>
            ))}
          </Select>
        </FormControl>
      ),
      reason: 'Ten subjects fit in one field.',
    },
    dont: {
      show: show('Subject', SUBJECTS, { defaultSelected: 0, overflow: 'wrap' }),
      reason: 'Ten buttons fill the screen, and people read all of them.',
    },
  },
  {
    isFull: true,
    do: {
      show: show('Kitchen tools', TOOLS, { mode: 'checkbox', defaultSelected: [0], overflow: 'wrap' }),
      reason: 'With room for a new line, everything is in sight.',
    },
    dont: {
      show: show('Kitchen tools', TOOLS, { mode: 'checkbox', defaultSelected: [0], overflow: 'scroll' }),
      reason: 'The last ones hide at the side, with empty space below.',
    },
  },
] satisfies Pair[];

export const content: PairGroups = {
  Labels: [
    {
      isFull: true,
      do: {
        show: show('Time of day', ['Morning', 'Noon', 'Evening'], { defaultSelected: 0, overflow: 'scroll' }),
        reason: 'Short words keep every choice in sight.',
      },
      dont: {
        show: show('Time of day', ['Early in the morning before work', 'Noon', 'Evening'], {
          defaultSelected: 0,
          overflow: 'scroll',
        }),
        reason: 'One long button hides that there are more.',
      },
    },
    {
      do: {
        show: show('This letter', ['Print', 'Share', 'Copy'], { overflow: 'wrap' }),
        reason: 'Three verbs are quick to read.',
      },
      dont: {
        show: show('This letter', ['Print', 'Sharing', 'To copy'], { overflow: 'wrap' }),
        reason: 'Three kinds of words make people look three times.',
      },
    },
  ],
};
