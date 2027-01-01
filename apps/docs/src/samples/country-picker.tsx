/* The live examples on the page of Country picker. */
import React from 'react';
import { Box } from '../../../../packages/components/src/Box';
import { Button } from '../../../../packages/components/src/Button';
import { CountryPicker } from '../../../../packages/components/src/CountryPicker';
import { Grid } from '../../../../packages/components/src/Grid';
import { Inline } from '../../../../packages/components/src/Inline';
import { Input } from '../../../../packages/components/src/Input';
import { Field } from './form-field';

/** The one on top. */
export function CountryField(): React.ReactElement {
  return (
    <Field label="Country">
      <CountryPicker />
    </Field>
  );
}

export function NordicCountry(): React.ReactElement {
  return (
    <Field label="Where should we send your order?">
      <CountryPicker countries={['DK', 'FI', 'IS', 'NO', 'SE']} defaultValue="SE" />
    </Field>
  );
}

export function FrenchCountry(): React.ReactElement {
  return (
    <Field label="Pays">
      <CountryPicker locale="fr" defaultValue="DE" placeholder="Choisir un pays" />
    </Field>
  );
}

/** For `NamedSamples`. */
export const countryStates = [
  {
    name: 'Empty',
    sample: (
      <Field label="Country">
        <CountryPicker />
      </Field>
    ),
  },
  {
    name: 'Filled',
    sample: (
      <Field label="Country">
        <CountryPicker defaultValue="PT" />
      </Field>
    ),
  },
  {
    name: 'Error',
    sample: (
      <Field label="Country" error="Choose the country of your address.">
        <CountryPicker />
      </Field>
    ),
  },
  {
    name: 'Success',
    sample: (
      <Field label="Country" success="We deliver there in two days.">
        <CountryPicker defaultValue="PT" />
      </Field>
    ),
  },
  {
    name: 'Read-only',
    sample: (
      <Field label="Country" readOnly>
        <CountryPicker defaultValue="PT" />
      </Field>
    ),
  },
  {
    name: 'Disabled',
    sample: (
      <Field label="Country" hint="Choose a kind of delivery first." disabled>
        <CountryPicker />
      </Field>
    ),
  },
];

const street = (
  <Field label="Street and number">
    <Input autoComplete="off" />
  </Field>
);
const city = (
  <Field label="City">
    <Input autoComplete="off" />
  </Field>
);
const country = (isPhone: boolean) => (
  <Field label="Country">
    <CountryPicker defaultValue="PT" phoneLayout={isPhone ? 'sheet' : 'list'} />
  </Field>
);

/** An address on a phone. The list of countries opens in a sheet. */
export function NarrowAddress(): React.ReactElement {
  return (
    <Box border="color-border-default" radius="radius-component-large" padding="spacing-component-large">
      {country(true)}
      {street}
      {city}
      <Button fullWidth>Continue</Button>
    </Box>
  );
}

/** The same address on a wide screen, where two fields share a row. */
export function WideAddress(): React.ReactElement {
  return (
    <Box isContainer>
      {street}
      <Grid columns={{ base: 1, medium: 2 }} colGap="spacing-component-large">
        {city}
        {country(false)}
      </Grid>
      <Inline>
        <Button>Continue</Button>
      </Inline>
    </Box>
  );
}
