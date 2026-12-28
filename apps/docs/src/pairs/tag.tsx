import React, { useState } from 'react';
import { Box } from '../../../../packages/components/src/Box';
import { Inline } from '../../../../packages/components/src/Inline';
import { Label } from '../../../../packages/components/src/Label';
import { Stack } from '../../../../packages/components/src/Stack';
import { Tag, type TagProps } from '../../../../packages/components/src/Tag';
import { TagGroup } from '../../../../packages/components/src/TagGroup';
import type { Pair, PairGroups } from '../components/Pairs';

const show = (...tags: TagProps[]) =>
  function Tags() {
    return (
      <Inline gap="spacing-component-xsmall">
        {tags.map((tag, index) => (
          <Tag key={index} {...tag} />
        ))}
      </Inline>
    );
  };

const showFile = (...tags: TagProps[]) => {
  const Tags = show(...tags);
  return function File() {
    return (
      <Stack gap="spacing-component-small">
        <Label>Brand guide</Label>
        <Tags />
      </Stack>
    );
  };
};

const TOPICS = ['Design', 'Finance', 'Research'].map((label) => ({ id: label, label }));

function MyTopics({ canAdd = false }: { canAdd?: boolean }): React.ReactElement {
  const [gone, setGone] = useState(['Research']);
  return (
    <TagGroup
      aria-label="My topics"
      tags={TOPICS.filter(({ id }) => !gone.includes(id))}
      onRemove={(id) => setGone([...gone, id])}
      onAdd={canAdd ? () => setGone(gone.slice(1)) : undefined}
      addLabel="Add topic"
    />
  );
}

const showSteps = (maxWidth?: string) =>
  function Steps() {
    return (
      <Box width="size-container-xsmall">
        <Inline gap="spacing-component-xsmall">
          {['Customer interviews', 'First drawings', 'Accessibility test'].map((step) => (
            <Tag key={step} maxWidth={maxWidth}>
              {step}
            </Tag>
          ))}
        </Inline>
      </Box>
    );
  };

/** Most examples here are gray or have thin lines, so all of them get the box. */
export const hasBox = true;

export default [
  {
    do: {
      show: show({ emphasis: 'strong', variant: 'info', children: 'New' }, { children: 'Report' }, { children: 'Finance' }),
      reason: 'One strong tag shows where to look first.',
    },
    dont: {
      show: show(
        { emphasis: 'strong', variant: 'info', children: 'New' },
        { emphasis: 'strong', children: 'Report' },
        { emphasis: 'strong', children: 'Finance' },
      ),
      reason: 'With three strong tags, none stands out.',
    },
  },
  {
    do: {
      show: showFile({ variant: 'success', children: 'Approved' }, { children: 'Design' }),
      reason: 'One or two tags help people choose.',
    },
    dont: {
      show: showFile(
        { variant: 'success', children: 'Approved' },
        { children: 'Design' },
        { children: 'Shared' },
        { children: 'Large file' },
        { children: 'Last week' },
        { children: 'English' },
      ),
      reason: 'So many tags take longer to read than the name.',
    },
  },
  {
    do: {
      show: show({ variant: 'success', children: 'Paid' }, { variant: 'danger', children: 'Overdue' }),
      reason: 'The words are enough for people who don’t see the color.',
    },
    dont: {
      show: show({ variant: 'success', children: 'Invoice' }, { variant: 'danger', children: 'Invoice' }),
      reason: 'Without color, these two look the same.',
    },
  },
  {
    do: {
      show: show({ children: 'Design' }, { children: 'Research' }, { children: 'Sales' }),
      reason: 'Topics are gray, so a color still means something.',
    },
    dont: {
      show: show(
        { variant: 'success', children: 'Design' },
        { variant: 'warning', children: 'Research' },
        { variant: 'danger', children: 'Sales' },
      ),
      reason: 'It looks as if something is wrong with Sales.',
    },
  },
  {
    do: { show: () => <MyTopics canAdd />, reason: 'With “Add topic”, people can bring back what they took away.' },
    dont: { show: () => <MyTopics />, reason: 'Research is gone, and nothing here brings it back.' },
  },
  {
    do: { show: showSteps(), reason: 'A tag that doesn’t fit goes on the next line, whole.' },
    dont: { show: showSteps('4.5rem'), reason: 'All on one line, but nobody can read them.' },
  },
] satisfies Pair[];

export const content: PairGroups = {
  Labels: [
    {
      do: { show: show({ variant: 'warning', children: 'Last two' }), reason: 'People read one to three words at a glance.' },
      dont: {
        show: show({ variant: 'warning', children: 'Only two of these are left' }),
        reason: 'A sentence isn’t a tag. Put it in the text.',
      },
    },
    {
      do: { show: showFile({ children: 'Draft' }), reason: 'It says what the file is.' },
      dont: { show: showFile({ children: 'Finish writing' }), reason: 'It sounds like a button, but nothing happens.' },
    },
    {
      do: {
        show: show({ children: 'Design' }, { children: 'Research' }),
        reason: 'With one idea in each tag, people can read and remove them one by one.',
      },
      dont: {
        show: show({ children: 'Design, research' }),
        reason: 'People can’t take away only one half of it.',
      },
    },
  ],
  'Group names': [
    {
      do: {
        show: () => (
          <Stack gap="spacing-component-small">
            <Label>Topic</Label>
            <TagGroup aria-label="Topic" tags={TOPICS} />
          </Stack>
        ),
        reason: 'The name says what the tags have in common.',
      },
      dont: { show: () => <TagGroup aria-label="Topic" tags={TOPICS} />, reason: 'Without a name, these could be topics, teams or jobs.' },
    },
  ],
};
