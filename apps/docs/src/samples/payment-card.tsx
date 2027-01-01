/* The live examples on the page of Payment card. Only well-known numbers for testing, never a real one. */
import React, { useState } from 'react';
import { Box } from '../../../../packages/components/src/Box';
import { Button } from '../../../../packages/components/src/Button';
import { FieldGroup } from '../../../../packages/components/src/FormControl';
import { Grid } from '../../../../packages/components/src/Grid';
import { Inline } from '../../../../packages/components/src/Inline';
import { Input } from '../../../../packages/components/src/Input';
import { getCardType, PaymentCard, type PaymentCardProps } from '../../../../packages/components/src/PaymentCard';
import { PaymentCardCode } from '../../../../packages/components/src/PaymentCardCode';
import { PaymentCardExpiry } from '../../../../packages/components/src/PaymentCardExpiry';
import { Field } from './form-field';

/** The number, the date and the code in one frame. */
export function CardFields({ start = '', ...rest }: PaymentCardProps & { start?: string }): React.ReactElement {
  const [number, setNumber] = useState(start);
  return (
    <FieldGroup>
      <PaymentCard value={number} onChange={setNumber} {...rest} />
      <PaymentCardExpiry />
      <PaymentCardCode cardType={getCardType(number)} />
    </FieldGroup>
  );
}

/** The one on top. */
export function CardField(): React.ReactElement {
  return (
    <Field label="Card">
      <CardFields />
    </Field>
  );
}

export function DeclinedCard(): React.ReactElement {
  return (
    <Field label="Card" error="Your bank said no. Try another card.">
      <CardFields start="4111111111111111" />
    </Field>
  );
}

/** For `NamedSamples`. */
export const cardStates = [
  {
    name: 'Empty',
    sample: (
      <Field label="Card number">
        <PaymentCard />
      </Field>
    ),
  },
  {
    name: 'Filled',
    sample: (
      <Field label="Card number">
        <PaymentCard defaultValue="4242424242424242" />
      </Field>
    ),
  },
  {
    name: 'Error',
    sample: (
      <Field label="Card number" error="Check the card number. A digit may be missing.">
        <PaymentCard defaultValue="424242424242" />
      </Field>
    ),
  },
  {
    name: 'Success',
    sample: (
      <Field label="Card number" success="Your bank said yes.">
        <PaymentCard defaultValue="4242424242424242" />
      </Field>
    ),
  },
  {
    name: 'Read-only',
    sample: (
      <Field label="Card number" readOnly>
        <PaymentCard defaultValue="4242424242424242" />
      </Field>
    ),
  },
  {
    name: 'Disabled',
    sample: (
      <Field label="Card number" hint="Choose to pay by card first." disabled>
        <PaymentCard />
      </Field>
    ),
  },
];

/** For `NamedSamples`. */
export const cardLoading = [
  {
    name: 'Loading',
    sample: (
      <Field label="Card number" readOnly>
        <PaymentCard defaultValue="5555555555554444" loading />
      </Field>
    ),
  },
  {
    name: 'Complete',
    sample: (
      <Field label="Card number">
        <PaymentCard defaultValue="5555555555554444" complete />
      </Field>
    ),
  },
  {
    name: 'Incomplete',
    sample: (
      <Field label="Card number" error="We couldn’t reach your bank. Try again.">
        <PaymentCard defaultValue="5555555555554444" incomplete />
      </Field>
    ),
  },
];

const name = (
  <Field label="Name on the card">
    <Input autoComplete="off" />
  </Field>
);

/** A checkout on a phone. The number has a row of its own, and the short answers share one. */
export function NarrowCheckout(): React.ReactElement {
  return (
    <Box border="color-border-default" radius="radius-component-large" padding="spacing-component-large">
      <CardField />
      {name}
      <Button fullWidth>Pay €64</Button>
    </Box>
  );
}

/** The same checkout on a wide screen, with the name beside the card. */
export function WideCheckout(): React.ReactElement {
  return (
    <Box isContainer>
      <Grid columns={{ base: 1, medium: 2 }} colGap="spacing-component-large">
        <CardField />
        {name}
      </Grid>
      <Inline>
        <Button>Pay €64</Button>
      </Inline>
    </Box>
  );
}
