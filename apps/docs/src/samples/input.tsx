/* The live examples on the page of Input. A test loads some for the pairs, so this file can't use `Samples`. */
import React, { useState } from 'react';
import { SearchIcon } from '@superuikit/icons/SearchIcon';
import { Box } from '../../../../packages/components/src/Box';
import { Button } from '../../../../packages/components/src/Button';
import { Grid } from '../../../../packages/components/src/Grid';
import { Inline } from '../../../../packages/components/src/Inline';
import { Input, type InputProps } from '../../../../packages/components/src/Input';
import { Field } from './form-field';

/** The one on top. */
export function NameField(): React.ReactElement {
  return (
    <Field label="Full name">
      <Input autoComplete="name" />
    </Field>
  );
}

/** A search with a clear button, as soon as there is text. */
export function FileSearch(props: InputProps): React.ReactElement {
  const [text, setText] = useState('Budget');
  return (
    <Field label="Find a file">
      <Input clearable leftElement={<SearchIcon />} value={text} onChange={(event) => setText(event.target.value)} {...props} />
    </Field>
  );
}

export function PasswordField(): React.ReactElement {
  return (
    <Field label="Password">
      <Input type="password" autoComplete="off" revealable defaultValue="blue-lake-9" />
    </Field>
  );
}

export function PriceField(): React.ReactElement {
  return (
    <Field label="Price">
      <Input leftElement="€" inputMode="decimal" defaultValue="24" />
    </Field>
  );
}

export function LongTitle(): React.ReactElement {
  return (
    <Field label="Title">
      <Input defaultValue="Notes from the meeting about the new office in Lisbon" />
    </Field>
  );
}

/** For `NamedSamples`. */
export const inputStates = [
  {
    name: 'Empty',
    sample: (
      <Field label="Company">
        <Input autoComplete="off" />
      </Field>
    ),
  },
  {
    name: 'Filled',
    sample: (
      <Field label="Company">
        <Input autoComplete="off" defaultValue="North Street Books" />
      </Field>
    ),
  },
  {
    name: 'Error',
    sample: (
      <Field label="Email" error="Add the @ sign, like mia@example.com.">
        <Input autoComplete="off" defaultValue="mia.example.com" />
      </Field>
    ),
  },
  {
    name: 'Success',
    sample: (
      <Field label="User name" success="That name is free.">
        <Input autoComplete="off" defaultValue="mia-reads" />
      </Field>
    ),
  },
  {
    name: 'Read-only',
    sample: (
      <Field label="Customer number" readOnly>
        <Input defaultValue="4711" />
      </Field>
    ),
  },
  {
    name: 'Disabled',
    sample: (
      <Field label="Apartment" hint="Choose a street first." disabled>
        <Input defaultValue="12" />
      </Field>
    ),
  },
];

/** For `NamedSamples`. */
export const inputLoading = [
  {
    name: 'Loading',
    sample: (
      <Field label="Discount code">
        <Input autoComplete="off" defaultValue="SPRING" loading />
      </Field>
    ),
  },
  {
    name: 'Complete',
    sample: (
      <Field label="Discount code">
        <Input autoComplete="off" defaultValue="SPRING" complete />
      </Field>
    ),
  },
  {
    name: 'Incomplete',
    sample: (
      <Field label="Discount code" error="This code has ended. Try another one.">
        <Input autoComplete="off" defaultValue="WINTER" incomplete />
      </Field>
    ),
  },
];

const name = (
  <Field label="Full name">
    <Input autoComplete="off" />
  </Field>
);
const email = (
  <Field label="Email" hint="We’ll send your ticket here.">
    <Input type="email" autoComplete="off" />
  </Field>
);
const company = (
  <Field label="Company" optional>
    <Input autoComplete="off" />
  </Field>
);

/** A sign-up on a phone: one field in each row. */
export function NarrowSignUp(): React.ReactElement {
  return (
    <Box border="color-border-default" radius="radius-component-large" padding="spacing-component-large">
      {name}
      {email}
      {company}
      <Button fullWidth>Get my ticket</Button>
    </Box>
  );
}

/** The same sign-up on a wide screen: two short fields share a row. */
export function WideSignUp(): React.ReactElement {
  return (
    <Box isContainer>
      <Grid columns={{ base: 1, medium: 2 }} colGap="spacing-component-large">
        {name}
        {company}
      </Grid>
      {email}
      <Inline>
        <Button>Get my ticket</Button>
      </Inline>
    </Box>
  );
}
