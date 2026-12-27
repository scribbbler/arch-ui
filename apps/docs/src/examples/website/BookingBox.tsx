import React, { useState } from 'react';
import { Button } from '../../../../../packages/components/src/Button';
import { DateRangePicker } from '../../../../../packages/components/src/Datepicker';
import { Divider } from '../../../../../packages/components/src/Divider';
import { FormControl, FormErrorMessage, FormLabel } from '../../../../../packages/components/src/FormControl';
import { Heading } from '../../../../../packages/components/src/Heading';
import { Inline } from '../../../../../packages/components/src/Inline';
import { Label } from '../../../../../packages/components/src/Label';
import { Paragraph } from '../../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../../packages/components/src/Stack';
import { Stepper } from '../../../../../packages/components/src/Stepper';
import { countNights, formatCount, formatPrice, TODAY } from '../travel/format';
import type { Stay } from '../travel/stays';
import { isFree, isTaken } from './filters';
import type { TripSearch } from './SearchBar';

/** Once for each booking, for the sheets and the towels. */
const CLEANING = 35;

export function getPrice(stay: Stay, { dates: { start, end } }: TripSearch) {
  const nights = start && end ? countNights(start, end) : 0;
  return { nights, stay: nights * stay.price, cleaning: CLEANING, total: nights * stay.price + CLEANING };
}

const Row = ({ name, amount, isTotal }: { name: string; amount: number; isTotal?: boolean }) => (
  <Inline justify="space-between">
    {isTotal ? <Label>{name}</Label> : <Paragraph as="span">{name}</Paragraph>}
    {isTotal ? <Label>{formatPrice(amount)}</Label> : <Paragraph as="span">{formatPrice(amount)}</Paragraph>}
  </Inline>
);

/** What it costs, line by line. */
export function PriceList({ stay, search }: { stay: Stay; search: TripSearch }) {
  const price = getPrice(stay, search);
  return (
    <Stack gap="spacing-component-small">
      <Row name={`${formatPrice(stay.price)} for ${formatCount(price.nights, 'night')}`} amount={price.stay} />
      <Row name="Cleaning" amount={price.cleaning} />
      <Divider />
      <Row name="Total" amount={price.total} isTotal />
    </Stack>
  );
}

export interface BookingBoxProps {
  stay: Stay;
  search: TripSearch;
  onChange: (search: TripSearch) => void;
  onBook: () => void;
}

/** Dates, guests and the price, on the page of a stay. */
export function BookingBox({ stay, search, onChange, onBook }: BookingBoxProps) {
  const [isAsked, setIsAsked] = useState(false);
  const { dates, guests } = search;
  const { nights } = getPrice(stay, search);
  const free = isFree(stay, dates);
  const problem = !free ? 'Someone else has one of these nights. Choose other dates.' : !nights ? 'Choose a first and a last day.' : '';
  return (
    <Stack gap="spacing-component-medium">
      <Inline gap="spacing-component-xsmall" align="baseline">
        <Heading level={2} size="small">
          {formatPrice(stay.price)}
        </Heading>
        <Paragraph as="span">a night</Paragraph>
      </Inline>
      <div>
        <FormControl invalid={!free || (isAsked && Boolean(problem))}>
          <FormLabel>Dates</FormLabel>
          <DateRangePicker
            value={dates}
            onChange={(next) => onChange({ ...search, dates: next })}
            minDate={TODAY}
            isDateBlocked={(date) => isTaken(stay, date)}
            months={1}
            formatString="DD/MM/YYYY"
            isOneField
            clearable
          />
          <FormErrorMessage>{problem}</FormErrorMessage>
        </FormControl>
        <FormControl>
          <FormLabel>Guests</FormLabel>
          <Stepper
            fullWidth
            aria-label="Guests"
            value={Math.min(guests, stay.sleeps)}
            min={1}
            max={stay.sleeps}
            onChange={(next) => onChange({ ...search, guests: next })}
          />
        </FormControl>
      </div>
      {nights > 0 && free && <PriceList stay={stay} search={search} />}
      <Button size="large" fullWidth onClick={() => (problem ? setIsAsked(true) : onBook())}>
        Book
      </Button>
      <Paragraph size="small" color="color-text-subtle">
        You pay in the next step. Free to cancel up to 7 days before.
      </Paragraph>
    </Stack>
  );
}
