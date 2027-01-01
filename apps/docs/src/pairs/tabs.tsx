import React from 'react';
import { CalendarMonthIcon } from '@superuikit/icons/CalendarMonthIcon';
import { FolderIcon } from '@superuikit/icons/FolderIcon';
import { Box } from '../../../../packages/components/src/Box';
import { Grid } from '../../../../packages/components/src/Grid';
import { Label } from '../../../../packages/components/src/Label';
import { List, ListItem } from '../../../../packages/components/src/List';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { ProgressSteps } from '../../../../packages/components/src/ProgressSteps';
import { Stack } from '../../../../packages/components/src/Stack';
import { Tabs, type TabItem, type TabsProps } from '../../../../packages/components/src/Tabs';
import type { Pair, PairGroups } from '../components/Pairs';

/** A row of tabs. The first one is open. */
const showTabs = (labels: string[], props: Partial<TabsProps> & { getMore?: (index: number) => Partial<TabItem> } = {}) =>
  function Row() {
    const { getMore, ...rest } = props;
    return (
      <Tabs
        aria-label="Sections"
        tabs={labels.map((label, index) => ({ value: label.toLowerCase().replaceAll(' ', '-'), label, content: '', ...getMore?.(index) }))}
        {...rest}
      />
    );
  };

const ICONS = [FolderIcon, CalendarMonthIcon];
const showIcons = (isEveryFilled: boolean) =>
  showTabs(['Files', 'Dates'], {
    getMore: (index) => {
      const Icon = ICONS[index];
      return { artwork: <Icon filled={isEveryFilled} />, activeArtwork: <Icon filled /> };
    },
  });

const Rows = ({ names }: { names: string[] }) => (
  <List>
    {names.map((name) => (
      <ListItem key={name} sublist>
        {name}
      </ListItem>
    ))}
  </List>
);

const TaskTabs = showTabs(['Open', 'Done']);
const OPEN_TASKS = <Rows names={['Call the printer', 'Book a room']} />;

const PLANS = [
  { name: 'Basic', price: '€4 a month', room: '10 GB' },
  { name: 'Team', price: '€9 a month', room: '100 GB' },
];
const Plan = ({ price, room }: { price: string; room: string }) => (
  <Stack gap="spacing-component-xsmall">
    <Paragraph>{price}</Paragraph>
    <Paragraph>{room}</Paragraph>
  </Stack>
);

const Group = ({ name, people }: { name: string; people: string }) => (
  <Stack gap="spacing-component-xsmall">
    <Label>{name}</Label>
    <Paragraph>{people}</Paragraph>
  </Stack>
);

/** Most examples here are gray or have thin lines, so all of them get the box. */
export const hasBox = true;

export default [] satisfies Pair[];

export const groups: PairGroups = {
  Purpose: [
    {
      isFull: true,
      do: { show: showTabs(['Orders', 'Invoices', 'Notes']), reason: 'All three are about the same customer.' },
      dont: {
        show: showTabs(['Orders', 'Invoices', 'Language']),
        reason: 'The language is about the whole app. Nobody looks for it here.',
      },
    },
    {
      isFull: true,
      do: {
        show: () => (
          <Grid columns={2} gap="spacing-component-medium">
            {PLANS.map((plan) => (
              <Box key={plan.name} border="color-border-default" radius="radius-component-medium" padding="spacing-component-medium">
                <Stack gap="spacing-component-small">
                  <Label>{plan.name}</Label>
                  <Plan {...plan} />
                </Stack>
              </Box>
            ))}
          </Grid>
        ),
        reason: 'Both plans are in view, so people can compare them.',
      },
      dont: {
        show: () => (
          <Tabs
            aria-label="Plans"
            tabs={PLANS.map((plan) => ({ value: plan.name, label: plan.name, content: <Plan {...plan} /> }))}
          />
        ),
        reason: 'People go back and forth, and have to remember the prices.',
      },
    },
    {
      isFull: true,
      do: {
        show: () => (
          <ProgressSteps currentStep={1} steps={[{ label: 'Address' }, { label: 'Payment' }, { label: 'Review' }]} />
        ),
        reason: 'Steps show what is done, and what comes next.',
      },
      dont: {
        show: showTabs(['Address', 'Payment', 'Review']),
        reason: 'It looks as if people could start with the last one.',
      },
    },
  ],
  Placement: [
    {
      isFull: true,
      do: {
        show: showTabs(['Open', 'Done'], { getMore: () => ({ content: OPEN_TASKS }) }),
        reason: 'The list is right below its tab, so people see it change.',
      },
      dont: {
        show: () => (
          <div>
            <TaskTabs />
            <Paragraph>Tasks are for the whole team. Give each one a date, so that nobody forgets it.</Paragraph>
            {OPEN_TASKS}
          </div>
        ),
        reason: 'With a text in between, people don’t notice that the list changed.',
      },
    },
    {
      isFull: true,
      do: {
        show: showTabs(['Members', 'Settings'], {
          getMore: () => ({
            content: (
              <Stack gap="spacing-component-medium">
                <Group name="Team" people="Ada Reed, Omar Haddad" />
                <Group name="Guests" people="Mei Tanaka" />
              </Stack>
            ),
          }),
        }),
        reason: 'One row of tabs, and headings inside it.',
      },
      dont: {
        show: showTabs(['Members', 'Settings'], {
          getMore: () => ({
            content: (
              <Tabs
                aria-label="Members"
                tabs={[
                  { value: 'team', label: 'Team', content: 'Ada Reed, Omar Haddad' },
                  { value: 'guests', label: 'Guests', content: '' },
                ]}
              />
            ),
          }),
        }),
        reason: 'Two rows look the same, and people don’t know which one to press.',
      },
    },
  ],
  Icons: [
    {
      isFull: true,
      do: { show: showIcons(false), reason: 'The filled icon shows which tab is open.' },
      dont: { show: showIcons(true), reason: 'All icons are filled, so only the line shows which tab is open.' },
    },
  ],
  Size: [
    {
      isFull: true,
      do: { show: showTabs(['Files', 'Tasks', 'Team']), reason: 'Three tabs fit side by side.' },
      dont: {
        show: showTabs(['Files', 'Tasks', 'Team', 'Invoices', 'Messages', 'Meetings', 'Reports', 'Settings']),
        reason: 'People miss the tabs that are out of sight.',
      },
    },
    {
      isFull: true,
      do: {
        show: showTabs(['Day', 'Week', 'Month'], { fill: 'fixed' }),
        reason: 'Three short names share the row, each with the same room.',
      },
      dont: {
        show: showTabs(['Day', 'Week', 'Month', 'From the first to the last day'], { fill: 'fixed' }),
        reason: 'The long name needs more room. The tabs aren’t equal, and the last one is out of sight.',
      },
    },
  ],
};

export const content: PairGroups = {
  Labels: [
    {
      isFull: true,
      do: { show: showTabs(['Profile', 'Payment', 'Security']), reason: 'With one word each, people see all three.' },
      dont: {
        show: showTabs(['Your personal profile', 'Ways to pay for things', 'Security']),
        reason: 'The long names push the last tab out of the row.',
      },
    },
  ],
};
