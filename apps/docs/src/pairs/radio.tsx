import React from 'react';
import { ChevronRightIcon } from '@superuikit/icons/ChevronRightIcon';
import { Box } from '../../../../packages/components/src/Box';
import { Button } from '../../../../packages/components/src/Button';
import { Checkbox } from '../../../../packages/components/src/Checkbox';
import { CheckboxGroup } from '../../../../packages/components/src/CheckboxGroup';
import { FormControl, FormLabel } from '../../../../packages/components/src/FormControl';
import { Inline } from '../../../../packages/components/src/Inline';
import { List, ListItem } from '../../../../packages/components/src/List';
import { Radio } from '../../../../packages/components/src/Radio';
import { RadioGroup } from '../../../../packages/components/src/RadioGroup';
import { RadioV2 } from '../../../../packages/components/src/RadioV2';
import { Select } from '../../../../packages/components/src/Select';
import { Stack } from '../../../../packages/components/src/Stack';
import type { Pair, PairGroups } from '../components/Pairs';
import '../samples/checkbox.css';

interface Question {
  /** No other set on the page has this name, or they turn each other off. */
  name: string;
  legend: string;
  options: string[];
  /** The one that is picked. */
  picked?: string;
  direction?: 'horizontal';
}

function Choice({ name, legend, options, picked, direction }: Question): React.ReactElement {
  return (
    <RadioGroup legend={legend} name={`pair-${name}`} defaultValue={picked} direction={direction}>
      {options.map((option) => (
        <Radio key={option} value={option}>
          {option}
        </Radio>
      ))}
    </RadioGroup>
  );
}

const show = (question: Question) => () => <Choice {...question} />;

const SIZES = ['Small', 'Medium', 'Large'];
const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];
const WAYS = ['By email', 'By phone', 'By text message'];
const PLACES = ['Home', 'Office'];

const showContact = (direction?: 'horizontal') => () => (
  <Box width="size-container-xsmall">
    <Choice name={`contact-${direction}`} legend="How should we reach you?" options={WAYS} picked="By phone" direction={direction} />
  </Box>
);

export default [] satisfies Pair[];

export const groups: PairGroups = {
  Purpose: [
    {
      do: {
        show: show({ name: 'frame', legend: 'Frame size', options: SIZES, picked: 'Medium' }),
        reason: 'People see at once that they pick one.',
      },
      dont: {
        show: () => (
          <CheckboxGroup legend="Frame size" defaultValue={['Medium', 'Large']}>
            {SIZES.map((size) => (
              <Checkbox key={size} value={size}>
                {size}
              </Checkbox>
            ))}
          </CheckboxGroup>
        ),
        reason: 'Boxes invite people to check two sizes.',
      },
    },
    {
      isFull: true,
      do: {
        show: () => (
          <FormControl>
            <FormLabel>Birth month</FormLabel>
            <Select placeholder="Choose a month">
              {MONTHS.map((month) => (
                <option key={month}>{month}</option>
              ))}
            </Select>
          </FormControl>
        ),
        reason: 'Twelve months fit in one field.',
      },
      dont: {
        show: show({ name: 'month', legend: 'Birth month', options: MONTHS }),
        reason: 'Twelve rows push the rest of the form off the screen.',
      },
    },
    {
      do: {
        show: () => <Checkbox defaultChecked>Gift wrap</Checkbox>,
        reason: 'For one yes or no, people can also uncheck it.',
      },
      dont: {
        show: () => (
          <Radio name="pair-gift" value="gift" defaultChecked>
            Gift wrap
          </Radio>
        ),
        reason: 'People can’t turn off a single radio again.',
      },
    },
    {
      do: {
        show: show({ name: 'seat', legend: 'Seat', options: ['Window', 'Aisle', 'No preference'], picked: 'No preference' }),
        reason: 'People can say that they don’t mind.',
      },
      dont: {
        show: show({ name: 'seat-dont', legend: 'Seat', options: ['Window', 'Aisle'], picked: 'Window' }),
        reason: 'Once people pick one, they can’t go back to none.',
      },
    },
    {
      do: {
        show: () => (
          <Stack gap="spacing-component-large">
            <Choice name="place" legend="Where should we deliver?" options={PLACES} picked="Home" />
            <Inline>
              <Button size="small">Next</Button>
            </Inline>
          </Stack>
        ),
        reason: 'People pick, look again, and go on when they are ready.',
      },
      dont: {
        show: () => (
          <RadioGroup legend="Where should we deliver?" name="pair-place-dont">
            {PLACES.map((place) => (
              <Radio key={place} value={place}>
                <Inline as="span" gap="spacing-component-xsmall">
                  {place} <ChevronRightIcon size={20} />
                </Inline>
              </Radio>
            ))}
          </RadioGroup>
        ),
        reason: 'One press on a circle opens the next page, before people can change their mind.',
      },
    },
  ],
  Placement: [
    {
      do: { show: showContact(), reason: 'Below each other, each circle clearly belongs to its words.' },
      dont: { show: showContact('horizontal'), reason: 'In a row, a circle seems to belong to the words before it.' },
    },
    {
      do: {
        show: () => (
          <RadioGroup legend="Delivery" name="pair-delivery" defaultValue="standard">
            <RadioV2 value="standard" label="Standard" description="In 3 to 5 days. Free." />
            <RadioV2 value="fast" label="Fast" description="Tomorrow. €6." />
          </RadioGroup>
        ),
        reason: 'The second line says when it comes and what it costs.',
      },
      dont: {
        show: show({
          name: 'delivery-dont',
          legend: 'Delivery',
          options: ['Standard, in 3 to 5 days, free', 'Fast, tomorrow, €6'],
          picked: 'Standard, in 3 to 5 days, free',
        }),
        reason: 'All on one line, the prices are hard to find.',
      },
    },
    {
      isFull: true,
      do: {
        show: () => (
          <RadioGroup legend="Your order" name="pair-row" defaultValue="shop">
            <div className="docs-press-area docs-press-area--row">
              <List>
                <ListItem control={<Radio value="shop" />}>Pick up in the shop</ListItem>
                <ListItem control={<Radio value="home" />}>Send it to me</ListItem>
              </List>
            </div>
          </RadioGroup>
        ),
        reason: 'The colored part can be pressed, so a finger can land anywhere on the row.',
      },
      dont: {
        show: () => (
          <RadioGroup legend="Your order" name="pair-row-dont" defaultValue="shop">
            <List>
              {[
                ['shop', 'Pick up in the shop'],
                ['home', 'Send it to me'],
              ].map(([value, words]) => (
                <ListItem
                  key={value}
                  endEnhancer={
                    <span className="docs-press-area">
                      <Radio value={value} />
                    </span>
                  }
                >
                  {words}
                </ListItem>
              ))}
            </List>
          </RadioGroup>
        ),
        reason: 'Only the small circle works, and it is easy to miss.',
      },
      hasBox: true,
    },
  ],
};

export const content: PairGroups = {
  Labels: [
    {
      do: {
        show: show({
          name: 'summary',
          legend: 'Send the summary',
          options: ['Every day', 'Every week', 'Every month'],
          picked: 'Every week',
        }),
        reason: 'All three are written the same way, so only the difference stands out.',
      },
      dont: {
        show: show({
          name: 'summary-dont',
          legend: 'Send the summary',
          options: ['Daily', 'I want it weekly', 'Month'],
          picked: 'I want it weekly',
        }),
        reason: 'Three ways to say it are hard to compare.',
      },
    },
  ],
  'Group labels': [
    {
      do: {
        show: show({ name: 'chair', legend: 'Which desk do you like?', options: ['By the window', 'Near the door'] }),
        reason: 'The question gives the answers a meaning.',
      },
      dont: {
        show: show({ name: 'chair-dont', legend: 'Options', options: ['By the window', 'Near the door'] }),
        reason: '“Options” could be about anything.',
      },
    },
    {
      do: {
        show: show({ name: 'time', legend: 'When does it suit you?', options: ['Morning', 'Afternoon', 'Evening'] }),
        reason: 'The question is enough. The circles say that people pick one.',
      },
      dont: {
        show: show({
          name: 'time-dont',
          legend: 'When does it suit you? Choose only one.',
          options: ['Morning', 'Afternoon', 'Evening'],
        }),
        reason: 'It says what people already see.',
      },
    },
  ],
};
