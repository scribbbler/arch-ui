/* The live examples on the page of Slider. */
import React, { useState } from 'react';
import { Box } from '../../../../packages/components/src/Box';
import { Divider } from '../../../../packages/components/src/Divider';
import { FormControl, FormLabel } from '../../../../packages/components/src/FormControl';
import { Grid } from '../../../../packages/components/src/Grid';
import { Inline } from '../../../../packages/components/src/Inline';
import { Label } from '../../../../packages/components/src/Label';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { RangeSlider } from '../../../../packages/components/src/RangeSlider';
import { Slider, type SliderProps } from '../../../../packages/components/src/Slider';
import { Stack } from '../../../../packages/components/src/Stack';
import { NamedSamples } from '../components/Samples';

const state = (name: string, props?: SliderProps) => ({
  name,
  sample: <Slider aria-label={name} defaultValue={60} {...props} />,
});

export function SliderStates(): React.ReactElement {
  return (
    <NamedSamples
      columns={2}
      items={[
        state('Enabled'),
        state('Error', { isError: true }),
        state('Read-only', { readOnly: true }),
        state('Disabled', { disabled: true }),
      ]}
    />
  );
}

const STAYS = [
  { name: 'Room by the station', price: 45 },
  { name: 'Apartment with a balcony', price: 80 },
  { name: 'House near the lake', price: 135 },
  { name: 'Hotel on the square', price: 170 },
];

/** Places to stay, for the price people want to pay. */
function useStays() {
  const [[low, high], setPrice] = useState<[number, number]>([40, 140]);
  const shown = STAYS.filter(({ price }) => price >= low && price <= high);
  const filter = (
    <FormControl>
      <FormLabel>Price per night</FormLabel>
      <RangeSlider
        min={0}
        max={200}
        step={5}
        value={[low, high]}
        onChange={setPrice}
        showValue="always"
        formatValue={(value) => `€${value}`}
      />
    </FormControl>
  );
  const places = (
    <Stack gap="spacing-component-medium">
      <div role="status">
        <Paragraph size="small" color="color-text-subtle">
          {shown.length === 1 ? '1 place' : `${shown.length} places`}
      </Paragraph>
      </div>
      {shown.map(({ name, price }) => (
        <React.Fragment key={name}>
          <Divider />
          <Inline justify="space-between" gap="spacing-component-small">
            <Label>{name}</Label>
            <Paragraph size="small">€{price}</Paragraph>
          </Inline>
        </React.Fragment>
      ))}
    </Stack>
  );
  return { filter, places };
}

export function NarrowStays(): React.ReactElement {
  const { filter, places } = useStays();
  return (
    <Box border="color-border-default" radius="radius-component-large" padding="spacing-component-large">
      <Stack gap="spacing-component-large">
        {filter}
        {places}
      </Stack>
    </Box>
  );
}

export function WideStays(): React.ReactElement {
  const { filter, places } = useStays();
  return (
    <Box isContainer>
      <Grid columns={{ base: 1, medium: 2 }} gap="spacing-component-xlarge">
        {filter}
        {places}
      </Grid>
    </Box>
  );
}
