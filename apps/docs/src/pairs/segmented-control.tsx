import React, { useState } from 'react';
import { ListIcon } from '@superuikit/icons/ListIcon';
import { MapIcon } from '@superuikit/icons/MapIcon';
import { Box } from '../../../../packages/components/src/Box';
import { Button } from '../../../../packages/components/src/Button';
import { FormControl, FormLabel } from '../../../../packages/components/src/FormControl';
import { Grid } from '../../../../packages/components/src/Grid';
import { Inline } from '../../../../packages/components/src/Inline';
import { Label } from '../../../../packages/components/src/Label';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { SegmentedControl, type SegmentedControlOption } from '../../../../packages/components/src/SegmentedControl';
import { Select } from '../../../../packages/components/src/Select';
import { Stack } from '../../../../packages/components/src/Stack';
import { Toggle } from '../../../../packages/components/src/Toggle';
import type { Pair, PairGroups } from '../components/Pairs';

/** Options that are only words. */
const toOptions = (...labels: string[]): SegmentedControlOption[] => labels.map((label) => ({ id: label, label }));

const show = (name: string, options: SegmentedControlOption[]) => () => (
  <SegmentedControl aria-label={name} defaultActiveId={options[0].id} options={options} />
);

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August'];
const FILES = ['Budget', 'Brand guide', 'Logo'];

/** The same files, under each other or beside each other. */
function Files(): React.ReactElement {
  const [view, setView] = useState('List');
  return (
    <Stack gap="spacing-component-large">
      <SegmentedControl aria-label="Show files as" activeId={view} onChange={setView} options={toOptions('List', 'Tiles')} />
      <Grid columns={view === 'List' ? 1 : 3} gap="spacing-component-small">
        {FILES.map((file) => (
          <Box
            key={file}
            border="color-border-default"
            radius="radius-component-medium"
            padding="spacing-component-small"
          >
            <Label size="small">{file}</Label>
          </Box>
        ))}
      </Grid>
    </Stack>
  );
}

const WORDS: Record<string, string> = { Day: '2 meetings today', Week: '9 meetings this week', Month: '31 meetings this month' };

function Period({ start }: { start: string }): React.ReactElement {
  const [period, setPeriod] = useState(start);
  return (
    <Stack gap="spacing-component-large">
      <SegmentedControl
        aria-label="Period"
        activeId={period}
        onChange={setPeriod}
        options={toOptions('Day', 'Week', 'Month')}
      />
      <Paragraph>{WORDS[period] ?? '9 meetings'}</Paragraph>
    </Stack>
  );
}

const PLACES = [
  { id: 'list', label: 'List', artwork: <ListIcon size={20} />, activeArtwork: <ListIcon size={20} filled /> },
  { id: 'map', label: 'Map', artwork: <MapIcon size={20} />, activeArtwork: <MapIcon size={20} filled /> },
];

/** Most examples here are gray or have thin lines, so all of them get the box. */
export const hasBox = true;

export default [
  {
    do: { show: () => <Toggle defaultChecked>Show weekends</Toggle>, reason: 'One switch, on or off.' },
    dont: {
      show: () => (
        <Stack gap="spacing-component-small">
          <Label>Show weekends</Label>
          <SegmentedControl aria-label="Show weekends" defaultActiveId="Yes" options={toOptions('Yes', 'No')} />
        </Stack>
      ),
      reason: '“Yes” and “No” aren’t two ways to see something.',
    },
  },
  {
    isFull: true,
    do: { show: () => <Files />, reason: 'The files stay the same. Only the way people see them changes.' },
    dont: {
      show: () => (
        <Stack gap="spacing-component-large">
          <SegmentedControl aria-label="Account" defaultActiveId="Profile" options={toOptions('Profile', 'Invoices')} />
          <Stack gap="spacing-component-xsmall">
            <Label size="small">Ada Reed</Label>
            <Paragraph size="small">ada@example.com</Paragraph>
          </Stack>
        </Stack>
      ),
      reason: 'A profile and invoices are two different things. Use tabs.',
    },
  },
  {
    isFull: true,
    do: {
      show: () => (
        <FormControl>
          <FormLabel>Month</FormLabel>
          <Select defaultValue="January">
            {MONTHS.map((month) => (
              <option key={month}>{month}</option>
            ))}
          </Select>
        </FormControl>
      ),
      reason: 'More than five options fit in one field.',
    },
    dont: {
      show: () => (
        <SegmentedControl aria-label="Month" defaultActiveId="January" options={toOptions(...MONTHS)} />
      ),
      reason: 'Eight months run off the side, and people miss the last ones.',
    },
  },
  {
    do: { show: () => <Period start="Week" />, reason: '“Week” is on, so people know what they look at.' },
    dont: { show: () => <Period start="" />, reason: 'Nothing is on. Are these the meetings of a day or of a month?' },
  },
  {
    do: { show: show('Show places as', PLACES), reason: 'The words say it at once.' },
    dont: {
      show: show('Show places as', PLACES.map((view) => ({ ...view, isLabelHidden: true }))),
      reason: 'Two small drawings make people guess.',
    },
  },
  {
    do: { show: () => <Period start="Month" />, reason: 'One press, and the number is there.' },
    dont: {
      show: () => (
        <Stack gap="spacing-component-large">
          <SegmentedControl aria-label="Period" defaultActiveId="Month" options={toOptions('Day', 'Week', 'Month')} />
          <Inline justify="space-between" gap="spacing-component-medium">
            <Paragraph>{WORDS.Day}</Paragraph>
            <Button size="small">Show</Button>
          </Inline>
        </Stack>
      ),
      reason: '“Month” is on, but the page shows today until people press “Show”.',
    },
  },
] satisfies Pair[];

export const content: PairGroups = {
  Labels: [
    {
      do: {
        show: show('View', toOptions('List', 'Board', 'Map')),
        reason: 'One or two words for each option are quick to read.',
      },
      dont: {
        show: show('View', toOptions('Show as a list', 'Show as a board', 'Show on a map')),
        reason: 'Long words hide the last option.',
      },
    },
  ],
};
