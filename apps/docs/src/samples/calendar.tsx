/* The live examples on the page of Calendar. The dates are fixed, so the page looks the same every day. */
import React, { useState } from 'react';
import { Box } from '../../../../packages/components/src/Box';
import { Button } from '../../../../packages/components/src/Button';
import { Calendar, RangeCalendar } from '../../../../packages/components/src/Calendar';
import { Grid } from '../../../../packages/components/src/Grid';
import { Label } from '../../../../packages/components/src/Label';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Radio } from '../../../../packages/components/src/Radio';
import { RadioGroup } from '../../../../packages/components/src/RadioGroup';
import { Stack } from '../../../../packages/components/src/Stack';

/** A day in March 2026. */
const march = (day: number) => new Date(2026, 2, day);
const isSunday = (date: Date) => date.getDay() === 0;

/** The one on top: some days are taken, and the page says why. */
export const PickupDate = () => (
  <Stack gap="spacing-component-large" align="start">
    <Label>Pickup date</Label>
    <Calendar aria-label="Pickup date" defaultValue={march(12)} minDate={march(4)} isDateBlocked={isSunday} />
    <Paragraph size="small" color="color-text-subtle">
      We are closed on Sundays.
    </Paragraph>
  </Stack>
);

export const Vacation = () => (
  <RangeCalendar aria-label="Vacation" months={2} defaultValue={{ start: march(24), end: new Date(2026, 3, 8) }} />
);

export const QuickPickup = () => (
  <Calendar
    aria-label="Pickup day"
    defaultValue={march(12)}
    minDate={march(11)}
    quickChoices={[
      { label: 'Thursday', value: march(12) },
      { label: 'Friday', value: march(13) },
    ]}
  />
);

export const MarkedDays = () => (
  <Stack gap="spacing-component-large" align="start">
    <Calendar
      aria-label="Your meetings"
      cellSize="small"
      defaultValue={march(12)}
      getDayMark={(date) => (date.getMonth() === 2 && [10, 17, 24].includes(date.getDate()) ? 'Team meeting' : null)}
    />
    <Paragraph size="small" color="color-text-subtle">
      A dot means that your team meets.
    </Paragraph>
  </Stack>
);

const TIMES = ['9:30 AM', '11 AM', '2 PM'];
const getDay = (date: Date) => date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

/** A day, then one of its free times. On a wide screen they are beside each other. */
export function Interview({ isNarrow = false }: { isNarrow?: boolean }): React.ReactElement {
  const [date, setDate] = useState(march(17));
  const [time, setTime] = useState('11 AM');
  const [message, setMessage] = useState('');
  return (
    <Box
      isContainer
      border={isNarrow ? 'color-border-default' : undefined}
      radius="radius-component-large"
      padding={isNarrow ? 'spacing-component-large' : undefined}
    >
      <Grid columns={{ base: 1, medium: 2 }} gap="spacing-component-xlarge">
        <Calendar
          aria-label={isNarrow ? 'Day of the interview' : 'Day of the job interview'}
          value={date}
          onChange={(day) => {
            setDate(day);
            setMessage('');
          }}
          minDate={march(16)}
          maxDate={new Date(2026, 3, 30)}
          isDateBlocked={(day) => day.getDay() % 6 === 0}
          showMonthLists={false}
        />
        <Stack gap="spacing-component-large" align="start">
          <RadioGroup
            legend={`Free on ${getDay(date)}`}
            name={isNarrow ? 'interview-narrow' : 'interview-wide'}
            value={time}
            onChange={(free) => {
              setTime(free);
              setMessage('');
            }}
          >
            {TIMES.map((free) => (
              <Radio key={free} value={free}>
                {free}
              </Radio>
            ))}
          </RadioGroup>
          <Button fullWidth={isNarrow} onClick={() => setMessage(`See you on ${getDay(date)} at ${time}.`)}>
            Book interview
          </Button>
          <div role="status">
            <Paragraph size="small">
              {message}
            </Paragraph>
          </div>
        </Stack>
      </Grid>
    </Box>
  );
}
