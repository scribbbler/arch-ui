import React from 'react';
import { Avatar } from '../../../../packages/components/src/Avatar';
import { Divider } from '../../../../packages/components/src/Divider';
import { Inline } from '../../../../packages/components/src/Inline';
import { Label } from '../../../../packages/components/src/Label';
import { List, ListItem, ListItemLabel } from '../../../../packages/components/src/List';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../packages/components/src/Stack';
import type { Pair } from '../components/Pairs';

/** Lines between all of them, or also before the first and after the last. */
function Lined({ children, hasEnds = false, weight }: { children: React.ReactNode[]; hasEnds?: boolean; weight?: 'thick' }): React.ReactElement {
  return (
    <Stack>
      {hasEnds && <Divider weight={weight} />}
      {children.map((child, index) => (
        <React.Fragment key={index}>
          {index > 0 && <Divider weight={weight} />}
          {child}
        </React.Fragment>
      ))}
      {hasEnds && <Divider weight={weight} />}
    </Stack>
  );
}

const PROFILE = [
  ['Name', 'Mei Tanaka'],
  ['Address', '12 Mill Lane'],
  ['Birthday', 'May 4'],
].map(([name, value]) => (
  <Stack key={name}>
    <Label size="small" color="color-text-subtle">
      {name}
    </Label>
    <Paragraph>{value}</Paragraph>
  </Stack>
));

const SONGS = ['Rain on the roof', 'Morning train', 'Two rivers'].map((song) => <Paragraph key={song}>{song}</Paragraph>);

const TASKS = [
  { time: 'Today', tasks: ['Call the bank', 'Book a room'] },
  { time: 'Later', tasks: ['Order chairs', 'Write to Omar'] },
];

const showTasks = (weight?: 'thick') =>
  function Tasks() {
    return (
      <Lined weight="thick">
        {TASKS.map(({ time, tasks }) => (
          <Stack key={time} gap="spacing-component-small">
            <Label>{time}</Label>
            <Lined weight={weight}>
              {tasks.map((task) => (
                <Paragraph key={task}>{task}</Paragraph>
              ))}
            </Lined>
          </Stack>
        ))}
      </Lined>
    );
  };

const PEOPLE = ['Mei Tanaka', 'Omar Haddad', 'Ana Souza'];

function Contacts(): React.ReactElement {
  return (
    <List>
      {PEOPLE.map((name) => (
        <ListItem key={name} artwork={<Avatar name={name} size="small" aria-hidden />}>
          <ListItemLabel>{name}</ListItemLabel>
        </ListItem>
      ))}
    </List>
  );
}

function ContactsEdgeToEdge(): React.ReactElement {
  return (
    <Lined hasEnds>
      {PEOPLE.map((name) => (
        <Inline key={name} gap="spacing-component-medium">
          <Avatar name={name} size="small" aria-hidden />
          <span>{name}</span>
        </Inline>
      ))}
    </Lined>
  );
}

const showFacts = (hasEnds: boolean) =>
  function Facts() {
    return (
      <div>
        {hasEnds && <Divider orientation="vertical" />}
        <span>4 people</span>
        <Divider orientation="vertical" />
        <span>30 minutes</span>
        <Divider orientation="vertical" />
        <span>Easy</span>
        {hasEnds && <Divider orientation="vertical" />}
      </div>
    );
  };

/** Most examples here are gray or have thin lines, so all of them get the box. */
export const hasBox = true;

export default [
  {
    isFull: true,
    do: {
      show: () => (
        <Stack gap="spacing-component-small">
          <strong>Address</strong>
          <span>12 Mill Lane</span>
          <Divider />
          <strong>Payment</strong>
          <span>Visa, ends in 4242</span>
        </Stack>
      ),
      reason: 'A heading tells everyone that a new part starts.',
    },
    dont: {
      show: () => (
        <Stack gap="spacing-component-small">
          <span>12 Mill Lane</span>
          <Divider />
          <span>Visa, ends in 4242</span>
        </Stack>
      ),
      reason: 'Some people won’t see the faint line.',
    },
  },
  {
    isFull: true,
    do: {
      show: () => <Stack gap="spacing-component-large">{PROFILE}</Stack>,
      reason: 'Space alone keeps the three parts apart.',
    },
    dont: {
      show: () => <Lined hasEnds>{PROFILE}</Lined>,
      reason: 'Four lines cut a short text into strips.',
    },
  },
  {
    isFull: true,
    do: { show: () => <Lined>{SONGS}</Lined>, reason: 'Two lines for three songs, and the list ends with a song.' },
    dont: {
      show: () => (
        <Stack>
          <Lined>{SONGS}</Lined>
          <Divider />
        </Stack>
      ),
      reason: 'A line after the last song looks as if one is missing.',
    },
  },
  {
    isFull: true,
    isStill: true,
    do: { show: () => <Contacts />, reason: 'The lines start where the names start. A list does this by itself.' },
    dont: { show: () => <ContactsEdgeToEdge />, reason: 'From edge to edge, the lines are stronger than the names.' },
  },
  {
    isFull: true,
    do: { show: showTasks(), reason: 'The thick line shows where Today ends.' },
    dont: { show: showTasks('thick'), reason: 'All lines are thick, so nobody sees the two groups.' },
  },
  {
    do: { show: showFacts(false), reason: 'The lines keep three short facts apart.' },
    dont: { show: showFacts(true), reason: 'Lines at the start and at the end put the facts in a cage.' },
  },
] satisfies Pair[];
