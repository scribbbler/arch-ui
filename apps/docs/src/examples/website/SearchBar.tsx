import React from 'react';
import { SearchIcon } from '@superuikit/icons/SearchIcon';
import { Box } from '../../../../../packages/components/src/Box';
import { Button } from '../../../../../packages/components/src/Button';
import { Combobox } from '../../../../../packages/components/src/Combobox';
import { DateRangePicker, type DateRangePickerProps } from '../../../../../packages/components/src/Datepicker';
import { FormControl, FormLabel } from '../../../../../packages/components/src/FormControl';
import { Grid, GridItem } from '../../../../../packages/components/src/Grid';
import { Stepper } from '../../../../../packages/components/src/Stepper';
import { addDays, formatMinutes, TODAY } from '../travel/format';
import { stops } from '../travel/stays';

export type DateRange = NonNullable<DateRangePickerProps['value']>;

export interface TripSearch {
  /** The id of a stop, or empty for the whole line. */
  stop: string;
  dates: DateRange;
  guests: number;
}

const options = stops.map(({ id, name, minutes, text }) => ({
  id,
  label: name,
  description: `${formatMinutes(minutes)} by train. ${text}`,
}));

const friday = addDays(TODAY, 1);
const quickChoices = [
  { label: 'This weekend', value: { start: friday, end: addDays(friday, 2) } },
  { label: 'Next weekend', value: { start: addDays(friday, 7), end: addDays(friday, 9) } },
  { label: 'Next week', value: { start: addDays(TODAY, 4), end: addDays(TODAY, 11) } },
];

export interface SearchBarProps {
  search: TripSearch;
  onChange: (search: TripSearch) => void;
  onSearch: () => void;
  isLoading?: boolean;
  /** Without a card around it, for in a sheet. */
  isPlain?: boolean;
}

/** Where, when and with how many. The same bar is on the home page and above the results. */
export function SearchBar({ search, onChange, onSearch, isLoading, isPlain }: SearchBarProps) {
  const { stop, dates, guests } = search;
  return (
    <Box
      as="form"
      role="search"
      aria-label="Stays"
      padding={isPlain ? undefined : { base: 'spacing-component-large', large: 'spacing-component-xlarge' }}
      background="color-surface-raised"
      radius="radius-component-large"
      shadow={isPlain ? undefined : 'shadow-floating-large'}
      onSubmit={(event: React.FormEvent) => {
        event.preventDefault();
        onSearch();
      }}
    >
      <Grid className="travel-search" columns={{ base: 1, large: 2, xlarge: 12 }} colGap="spacing-component-large" rowGap="spacing-component-small" align="end">
        <GridItem span={{ base: 1, xlarge: 4 }}>
          <FormControl>
            <FormLabel>Place</FormLabel>
            <Combobox options={options} value={stop} onChange={(value) => onChange({ ...search, stop: value as string })} placeholder="Any stop on the line" />
          </FormControl>
        </GridItem>
        <GridItem span={{ base: 1, xlarge: 4 }}>
          <FormControl>
            <FormLabel>Dates</FormLabel>
            <DateRangePicker
              value={dates}
              onChange={(next) => onChange({ ...search, dates: next })}
              minDate={TODAY}
              quickChoices={quickChoices}
              formatString="DD/MM/YYYY"
              isOneField
              clearable
            />
          </FormControl>
        </GridItem>
        <GridItem span={{ base: 1, xlarge: 2 }}>
          <FormControl>
            <FormLabel>Guests</FormLabel>
            <Stepper fullWidth aria-label="Guests" value={guests} min={1} max={6} onChange={(next) => onChange({ ...search, guests: next })} />
          </FormControl>
        </GridItem>
        <GridItem span={{ base: 1, xlarge: 2 }}>
          <FormControl>
            <Button type="submit" fullWidth startEnhancer={<SearchIcon />} isLoading={isLoading}>
              Search
            </Button>
          </FormControl>
        </GridItem>
      </Grid>
    </Box>
  );
}
