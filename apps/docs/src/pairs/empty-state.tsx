import React from 'react';
import { EventIcon } from '@superuikit/icons/EventIcon';
import { Button } from '../../../../packages/components/src/Button';
import { EmptyState, type EmptyStateProps } from '../../../../packages/components/src/EmptyState';
import { Inline } from '../../../../packages/components/src/Inline';
import { ExampleBadge } from '../components/ExampleBadge';
import type { Pair, PairGroups } from '../components/Pairs';

/** Small, and silent, because the page shows it all the time. */
const show = (props: EmptyStateProps) =>
  function Empty() {
    return <EmptyState size="small" level={3} isAnnounced={false} {...props} />;
  };

const button = (label: string, kind: 'primary' | 'secondary' = 'secondary') => (
  <Button size="small" kind={kind}>
    {label}
  </Button>
);

export default [
  {
    do: {
      show: show({
        title: 'No files yet',
        description: 'Files that you upload show up here.',
        action: button('Upload', 'primary'),
      }),
      reason: 'It says what goes here, and has one button.',
    },
    dont: {
      show: show({ title: 'You haven’t added anything' }),
      reason: 'It sounds like blame, and shows no next step.',
    },
  },
  {
    do: {
      show: show({
        kind: 'notFound',
        title: 'No match for “bycicle”',
        description: 'Check the spelling, or try another word.',
        action: button('Clear search'),
      }),
      reason: 'It repeats the word, so people spot the typing mistake. The button is a way back.',
    },
    dont: { show: show({ kind: 'notFound', title: 'No results' }), reason: 'Two words, and people are stuck.' },
    hasBox: true,
  },
  {
    do: {
      show: show({
        title: 'No contacts yet',
        description: 'Add the people you write to most.',
        action: button('Add contact', 'primary'),
      }),
      reason: 'The button takes people straight to the first contact.',
    },
    dont: {
      show: show({ title: 'No contacts yet', description: 'Add the people you write to most.' }),
      reason: 'Add them where? People have to look for the button.',
    },
  },
  {
    do: {
      show: show({ kind: 'allDone', title: 'All done for today', description: 'Your next task is on Friday.' }),
      reason: 'There is nothing to do, so there is no button.',
    },
    dont: {
      show: show({
        kind: 'allDone',
        title: 'All done for today',
        description: 'Your next task is on Friday.',
        action: button('Got it'),
      }),
      reason: 'The button does nothing, and asks for one more press.',
    },
    hasBox: true,
  },
  {
    do: {
      show: show({
        illustration: <ExampleBadge name="calendar" />,
        title: 'No events yet',
        description: 'Events that you add show up here.',
      }),
      reason: 'One small badge is enough. The words do the work.',
    },
    dont: {
      show: show({
        illustration: <ExampleBadge name="calendar" />,
        title: (
          <Inline justify="center" gap="spacing-component-small">
            <EventIcon /> No events yet
          </Inline>
        ),
        description: 'Events that you add show up here.',
      }),
      reason: 'A badge and an icon say the same thing twice.',
    },
  },
  {
    isFull: true,
    do: {
      show: show({ isLoading: true, title: 'Contacts' }),
      reason: 'While contacts load, gray shapes say that something is on its way.',
    },
    dont: {
      show: show({ title: 'No contacts yet', description: 'Add the people you write to most.' }),
      reason: 'While contacts load, this gives people a fright. Are they all gone?',
    },
    hasBox: true,
  },
] satisfies Pair[];

export const content: PairGroups = {
  Titles: [
    {
      do: { show: show({ kind: 'allDone', title: 'Nothing to do today' }), reason: 'It sounds like a person.' },
      dont: { show: show({ kind: 'allDone', title: '0 items' }), reason: 'It sounds like a machine.' },
    },
    {
      do: {
        show: show({ kind: 'allDone', title: 'You have read everything' }),
        reason: 'It’s good news for someone who has just read forty messages.',
      },
      dont: {
        show: show({ title: 'No messages yet' }),
        reason: 'This is for the first day. After forty messages, it’s wrong.',
      },
    },
  ],
  Text: [
    {
      do: {
        show: show({ title: 'No receipts yet', description: 'Take a photo of one, and we file it here.' }),
        reason: 'The text says what people can do.',
      },
      dont: {
        show: show({ title: 'No receipts yet', description: 'You have no receipts.' }),
        reason: 'The text only says the title again.',
      },
    },
    {
      do: {
        show: show({ title: 'This album is empty', description: 'Add your first photo. Everyone in the group can see it.' }),
        reason: 'Two short sentences at most, each with a period.',
      },
      dont: {
        show: show({
          title: 'This album is empty',
          description:
            'Albums help you keep your photos in order. You can make as many as you like, give each one a name, and share them with other people, who can then add photos of their own if you let them',
        }),
        reason: 'Nobody reads this much on an empty page.',
      },
    },
  ],
  Errors: [
    {
      do: {
        show: show({
          kind: 'error',
          title: 'We couldn’t load your photos',
          description: 'Check your connection, then try again.',
          action: button('Try again'),
        }),
        reason: 'It says what to do. Keep a light word for good news.',
      },
      dont: {
        show: show({ kind: 'error', title: 'Oops, our hamster fell asleep', description: 'We are waking it up.' }),
        reason: 'A joke doesn’t help people who want their photos.',
      },
      hasBox: true,
    },
  ],
};
