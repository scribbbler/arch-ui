/* The live examples on the page of Input mask. A test loads some for the pairs, so this file can't use `Samples`. */
import React from 'react';
import { Box } from '../../../../packages/components/src/Box';
import { Button } from '../../../../packages/components/src/Button';
import { Grid } from '../../../../packages/components/src/Grid';
import { Inline } from '../../../../packages/components/src/Inline';
import { Input } from '../../../../packages/components/src/Input';
import { useInputMask } from '../../../../packages/components/src/input-mask';
import { Field, type FieldProps } from './form-field';

export interface MaskedProps extends FieldProps {
  mask: string;
  /** What is in the field, without the signs between. */
  start?: string;
}

/** A field that adds the signs between while people type. */
export function Masked({ mask, start, ...field }: MaskedProps): React.ReactElement {
  const { field: input } = useInputMask({ mask, defaultValue: start });
  return (
    <Field {...field}>
      <Input autoComplete="off" {...input} />
    </Field>
  );
}

/** The one on top. */
export function TripDate(): React.ReactElement {
  return <Masked label="First day of your trip" mask="00/00/0000" hint="Day, month and year, like 24/09/2027." />;
}

export function OrderNumber(): React.ReactElement {
  return (
    <Masked
      label="Order number"
      mask="aa-0000"
      hint="Two letters and four digits, like AB-2041. It’s on your receipt."
      start="ab20"
    />
  );
}

/** For `NamedSamples`. */
export const maskStates = [
  { name: 'Empty', sample: <Masked label="Library card" mask="0000 0000" hint="Like 2041 7788." /> },
  { name: 'Halfway', sample: <Masked label="Library card" mask="0000 0000" hint="Like 2041 7788." start="20417" /> },
  { name: 'Full', sample: <Masked label="Library card" mask="0000 0000" hint="Like 2041 7788." start="20417788" /> },
  {
    name: 'Error',
    sample: <Masked label="Library card" mask="0000 0000" error="Enter all 8 digits of your card." start="20417" />,
  },
];

const card = <Masked label="Library card" mask="0000 0000" hint="8 digits, like 2041 7788." />;
const birthday = <Masked label="Date of birth" mask="00/00/0000" hint="Day, month and year, like 24/09/1990." />;

/** Signing in at a library on a phone: one field in each row. */
export function NarrowLibrary(): React.ReactElement {
  return (
    <Box border="color-border-default" radius="radius-component-large" padding="spacing-component-large">
      {card}
      {birthday}
      <Button fullWidth>Sign in</Button>
    </Box>
  );
}

/** The same on a wide screen. Both answers are short, so they share a row. */
export function WideLibrary(): React.ReactElement {
  return (
    <Box isContainer>
      <Grid columns={{ base: 1, medium: 2 }} colGap="spacing-component-large">
        {card}
        {birthday}
      </Grid>
      <Inline>
        <Button>Sign in</Button>
      </Inline>
    </Box>
  );
}
