/* The live examples on the page of Segmented control. */
import React, { useState } from 'react';
import { CalendarMonthIcon } from '@superuikit/icons/CalendarMonthIcon';
import { FormatAlignCenterIcon } from '@superuikit/icons/FormatAlignCenterIcon';
import { FormatAlignLeftIcon } from '@superuikit/icons/FormatAlignLeftIcon';
import { FormatAlignRightIcon } from '@superuikit/icons/FormatAlignRightIcon';
import { ListIcon } from '@superuikit/icons/ListIcon';
import { MapIcon } from '@superuikit/icons/MapIcon';
import { Box } from '../../../../packages/components/src/Box';
import { Divider } from '../../../../packages/components/src/Divider';
import { Heading } from '../../../../packages/components/src/Heading';
import { Inline } from '../../../../packages/components/src/Inline';
import { Label } from '../../../../packages/components/src/Label';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { SegmentedControl } from '../../../../packages/components/src/SegmentedControl';
import { Stack } from '../../../../packages/components/src/Stack';
import { NamedSamples } from '../components/Samples';

export const PERIODS = [
  { id: 'day', label: 'Day' },
  { id: 'week', label: 'Week' },
  { id: 'month', label: 'Month' },
];

export const VIEWS = [
  { id: 'list', label: 'List', artwork: <ListIcon size={20} />, activeArtwork: <ListIcon size={20} filled /> },
  { id: 'map', label: 'Map', artwork: <MapIcon size={20} />, activeArtwork: <MapIcon size={20} filled /> },
  {
    id: 'dates',
    label: 'Dates',
    artwork: <CalendarMonthIcon size={20} />,
    activeArtwork: <CalendarMonthIcon size={20} filled />,
  },
];

/** Icons that people know from every program they write in. */
export const ALIGNMENTS = [
  { id: 'left', label: 'Left', artwork: <FormatAlignLeftIcon size={20} />, isLabelHidden: true },
  { id: 'center', label: 'Center', artwork: <FormatAlignCenterIcon size={20} />, isLabelHidden: true },
  { id: 'right', label: 'Right', artwork: <FormatAlignRightIcon size={20} />, isLabelHidden: true },
];

export function SegmentStates(): React.ReactElement {
  return (
    <NamedSamples
      columns={3}
      items={[
        {
          name: 'Selected, and enabled',
          sample: <SegmentedControl aria-label="Units" defaultActiveId="a" options={[{ id: 'a', label: 'Metric' }, { id: 'b', label: 'US' }]} />,
        },
        {
          name: 'One option disabled',
          sample: (
            <SegmentedControl
              aria-label="Units, one disabled"
              defaultActiveId="a"
              options={[
                { id: 'a', label: 'Metric' },
                { id: 'b', label: 'US', disabled: true },
              ]}
            />
          ),
        },
        {
          name: 'Disabled',
          sample: (
            <SegmentedControl
              aria-label="Units, disabled"
              defaultActiveId="a"
              disabled
              options={[
                { id: 'a', label: 'Metric' },
                { id: 'b', label: 'US' },
              ]}
            />
          ),
        },
      ]}
    />
  );
}

const MEETINGS = [
  { name: 'Design review', time: 'Today, 10 AM', isToday: true },
  { name: 'Call with Mei Tanaka', time: 'Today, 2:30 PM', isToday: true },
  { name: 'Budget for spring', time: 'Wednesday, 9 AM', isToday: false },
  { name: 'Team lunch', time: 'Friday, noon', isToday: false },
];

/** The same meetings, for a day or for the whole week. */
function Meetings({ name, isNarrow = false }: { name: string; isNarrow?: boolean }): React.ReactElement {
  const [period, setPeriod] = useState('day');
  const shown = MEETINGS.filter(({ isToday }) => isToday || period === 'week');
  return (
    <Stack gap="spacing-component-large">
      <Inline justify="space-between" gap="spacing-component-medium">
        <Heading level={4} size="xsmall">
          Meetings
        </Heading>
        <SegmentedControl
          aria-label={name}
          size={isNarrow ? 'medium' : 'small'}
          fullWidth={isNarrow}
          activeId={period}
          onChange={setPeriod}
          options={PERIODS.slice(0, 2)}
        />
      </Inline>
      <Stack gap="spacing-component-medium">
        {shown.map((meeting, index) => (
          <React.Fragment key={meeting.name}>
            {index > 0 && <Divider />}
            <Inline justify="space-between" gap="spacing-component-small">
              <Label>{meeting.name}</Label>
              <Paragraph size="small" color="color-text-subtle">
                {meeting.time}
              </Paragraph>
            </Inline>
          </React.Fragment>
        ))}
      </Stack>
    </Stack>
  );
}

export const NarrowMeetings = () => (
  <Box border="color-border-default" radius="radius-component-large" padding="spacing-component-large">
    <Meetings name="Meetings on a phone" isNarrow />
  </Box>
);

export const WideMeetings = () => <Meetings name="Meetings on a computer" />;
