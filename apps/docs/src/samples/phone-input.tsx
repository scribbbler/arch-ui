/* The live examples on the page of Phone input. */
import React from 'react';
import { Box } from '../../../../packages/components/src/Box';
import { Button } from '../../../../packages/components/src/Button';
import { Grid } from '../../../../packages/components/src/Grid';
import { Inline } from '../../../../packages/components/src/Inline';
import { Input } from '../../../../packages/components/src/Input';
import { PhoneInput } from '../../../../packages/components/src/PhoneInput';
import { Field } from './form-field';

/** The one on top. */
export function DeliveryPhone(): React.ReactElement {
  return (
    <Field label="Your phone number" hint="We only call about your delivery.">
      <PhoneInput defaultCountry="GB" />
    </Field>
  );
}

export function NordicPhone(): React.ReactElement {
  return (
    <Field label="Work phone">
      <PhoneInput countries={['DK', 'FI', 'IS', 'NO', 'SE']} />
    </Field>
  );
}

export function IndianPhone(): React.ReactElement {
  return (
    <Field label="Mobile number">
      <PhoneInput countries={['IN']} />
    </Field>
  );
}

const german = {
  phoneNumber: 'Telefonnummer',
  searchCountries: 'Land oder Vorwahl suchen',
  countryMenu: 'Land wählen',
  countryList: 'Länder',
  noCountries: 'Kein Land gefunden',
};

export function GermanPhone(): React.ReactElement {
  return (
    <Field label="Telefonnummer">
      <PhoneInput locale="de" defaultCountry="AT" labels={german} />
    </Field>
  );
}

/** For `NamedSamples`. */
export const phoneStates = [
  {
    name: 'Empty',
    sample: (
      <Field label="Phone number">
        <PhoneInput defaultCountry="PT" />
      </Field>
    ),
  },
  {
    name: 'Filled',
    sample: (
      <Field label="Phone number">
        <PhoneInput defaultCountry="GB" defaultValue="7700900123" />
      </Field>
    ),
  },
  {
    name: 'Error',
    sample: (
      <Field label="Phone number" error="Check your number. It looks too short.">
        <PhoneInput defaultCountry="GB" defaultValue="7700" />
      </Field>
    ),
  },
  {
    name: 'Success',
    sample: (
      <Field label="Phone number" success="We sent you a code.">
        <PhoneInput defaultCountry="GB" defaultValue="7700900123" />
      </Field>
    ),
  },
  {
    name: 'Read-only',
    sample: (
      <Field label="Phone number" readOnly>
        <PhoneInput defaultCountry="GB" defaultValue="7700900123" />
      </Field>
    ),
  },
  {
    name: 'Disabled',
    sample: (
      <Field label="Phone number" hint="Turn on text messages first." disabled>
        <PhoneInput defaultCountry="GB" />
      </Field>
    ),
  },
];

/** For `NamedSamples`. */
export const phoneLoading = [
  {
    name: 'Loading',
    sample: (
      <Field label="Phone number">
        <PhoneInput defaultCountry="GB" defaultValue="7700900123" loading />
      </Field>
    ),
  },
  {
    name: 'Complete',
    sample: (
      <Field label="Phone number">
        <PhoneInput defaultCountry="GB" defaultValue="7700900123" complete />
      </Field>
    ),
  },
  {
    name: 'Incomplete',
    sample: (
      <Field label="Phone number" error="We couldn’t send a code. Check your number.">
        <PhoneInput defaultCountry="GB" defaultValue="7700900" incomplete />
      </Field>
    ),
  },
];

const name = (
  <Field label="Full name">
    <Input autoComplete="off" />
  </Field>
);
const phone = (
  <Field label="Phone number" hint="We only call if the driver can’t find you.">
    <PhoneInput defaultCountry="NL" />
  </Field>
);

/** A delivery on a phone: one field in each row. */
export function NarrowDelivery(): React.ReactElement {
  return (
    <Box border="color-border-default" radius="radius-component-large" padding="spacing-component-large">
      {name}
      {phone}
      <Button fullWidth>Continue</Button>
    </Box>
  );
}

/** The same delivery on a wide screen, with both fields in a row. */
export function WideDelivery(): React.ReactElement {
  return (
    <Box isContainer>
      <Grid columns={{ base: 1, medium: 2 }} colGap="spacing-component-large">
        {name}
        {phone}
      </Grid>
      <Inline>
        <Button>Continue</Button>
      </Inline>
    </Box>
  );
}
