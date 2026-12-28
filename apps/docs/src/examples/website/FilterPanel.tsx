import React from 'react';
import { Button } from '../../../../../packages/components/src/Button';
import { CheckboxGroup } from '../../../../../packages/components/src/CheckboxGroup';
import { CheckboxV2 } from '../../../../../packages/components/src/CheckboxV2';
import { FormControl, FormLabel } from '../../../../../packages/components/src/FormControl';
import { RangeSlider } from '../../../../../packages/components/src/RangeSlider';
import { Slider } from '../../../../../packages/components/src/Slider';
import { Stack } from '../../../../../packages/components/src/Stack';
import { facilities } from '../travel/facilities';
import { formatPrice } from '../travel/format';
import type { Facility, StayKind } from '../travel/stays';
import { KINDS, LONGEST_WALK, NO_FILTERS, PRICES, type Filters } from './filters';

export interface FilterPanelProps {
  filters: Filters;
  onChange: (filters: Filters) => void;
}

/** The filters, beside the results on a wide screen and in a sheet on a phone. */
export function FilterPanel({ filters, onChange }: FilterPanelProps) {
  const { walk, price, kinds } = filters;
  return (
    <Stack gap="spacing-component-small">
      <div>
        <FormControl>
          <FormLabel endContent={`Up to ${walk} min`}>Walk from the train</FormLabel>
          <Slider min={5} max={LONGEST_WALK} value={walk} onChange={(value) => onChange({ ...filters, walk: value })} />
        </FormControl>
        <FormControl>
          <FormLabel endContent={`${formatPrice(price[0])} to ${formatPrice(price[1])}`}>Price a night</FormLabel>
          <RangeSlider
            min={PRICES[0]}
            max={PRICES[1]}
            step={5}
            value={price}
            formatValue={formatPrice}
            onChange={(value) => onChange({ ...filters, price: value })}
          />
        </FormControl>
      </div>
      <Stack gap="spacing-component-xlarge">
        <CheckboxGroup legend="Type of stay" value={kinds} onChange={(value) => onChange({ ...filters, kinds: value as StayKind[] })}>
          {KINDS.map((kind) => (
            <CheckboxV2 key={kind} value={kind} label={kind} />
          ))}
        </CheckboxGroup>
        <CheckboxGroup legend="Facilities" value={filters.facilities} onChange={(value) => onChange({ ...filters, facilities: value as Facility[] })}>
          {Object.entries(facilities).map(([id, { name }]) => (
            <CheckboxV2 key={id} value={id} label={name} />
          ))}
        </CheckboxGroup>
        <Button kind="secondary" size="small" onClick={() => onChange(NO_FILTERS)}>
          Clear filters
        </Button>
      </Stack>
    </Stack>
  );
}
