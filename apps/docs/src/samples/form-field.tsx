/*
 * The live examples on the page of Form field. The other pages about fields use `Field` too, and so
 * do the do and don't pairs. A test loads those without the site, so this file can't use `Samples`.
 */
import React, { useState } from 'react';
import { Box } from '../../../../packages/components/src/Box';
import { Button } from '../../../../packages/components/src/Button';
import {
  FieldGroup,
  FormControl,
  type FormControlProps,
  FormCounter,
  FormErrorMessage,
  FormHelperText,
  FormLabel,
  FormSuccessMessage,
} from '../../../../packages/components/src/FormControl';
import { Grid } from '../../../../packages/components/src/Grid';
import { Inline } from '../../../../packages/components/src/Inline';
import { Input } from '../../../../packages/components/src/Input';
import { Select } from '../../../../packages/components/src/Select';
import { Textarea } from '../../../../packages/components/src/Textarea';

export interface FieldProps extends Omit<FormControlProps, 'invalid' | 'positive'> {
  label: string;
  /** At the other end of the label, such as a counter. */
  end?: React.ReactNode;
  hint?: string;
  /** With a message, the field turns red or green. */
  error?: string;
  success?: string;
}

/** A field with its label and messages. */
export function Field({ label, end, hint, error, success, children, ...rest }: FieldProps): React.ReactElement {
  return (
    <FormControl invalid={Boolean(error)} positive={Boolean(success)} {...rest}>
      <FormLabel endContent={end}>{label}</FormLabel>
      {children}
      {hint && <FormHelperText>{hint}</FormHelperText>}
      {error && <FormErrorMessage>{error}</FormErrorMessage>}
      {success && <FormSuccessMessage>{success}</FormSuccessMessage>}
    </FormControl>
  );
}

/** The one on top. */
export function ReceiptField(): React.ReactElement {
  return (
    <Field label="Email" hint="We’ll send your receipt here.">
      <Input type="email" autoComplete="email" />
    </Field>
  );
}

export function RequiredFields(): React.ReactElement {
  return (
    <>
      <Field label="Full name" required>
        <Input />
      </Field>
      <Field label="Nickname" optional>
        <Input />
      </Field>
    </>
  );
}

/** For `NamedSamples`. */
export const fieldStates = [
  {
    name: 'Enabled',
    sample: (
      <Field label="Company" hint="As it is on your invoices.">
        <Input defaultValue="North Street Books" />
      </Field>
    ),
  },
  {
    name: 'Error',
    sample: (
      <Field label="Email" error="Add the @ sign, like mia@example.com.">
        <Input defaultValue="mia.example.com" />
      </Field>
    ),
  },
  {
    name: 'Success',
    sample: (
      <Field label="Team name" success="That name is free.">
        <Input defaultValue="Blue team" />
      </Field>
    ),
  },
  {
    name: 'Read-only',
    sample: (
      <Field label="Member number" readOnly>
        <Input defaultValue="AB-2041" />
      </Field>
    ),
  },
  {
    name: 'Disabled',
    sample: (
      <Field label="Locker number" hint="Choose a building first." disabled>
        <Input defaultValue="12" />
      </Field>
    ),
  },
];

/** A text with a limit. People can go over it, and then make it shorter. */
export function AboutYou(): React.ReactElement {
  const [text, setText] = useState('I design websites, and I write about lakes and long walks.');
  const isOver = text.length > 60;
  return (
    <Field
      label="About you"
      end={<FormCounter count={text.length} max={60} />}
      error={isOver ? 'Make it a little shorter.' : undefined}
    >
      <Textarea value={text} onChange={(event) => setText(event.target.value)} />
    </Field>
  );
}

export function JoinedFields(): React.ReactElement {
  return (
    <>
      <Field label="Weight">
        <FieldGroup>
          <Input inputMode="decimal" defaultValue="12.5" />
          <Select aria-label="Unit">
            <option>kg</option>
            <option>pounds</option>
          </Select>
        </FieldGroup>
      </Field>
      <Field label="Invite link" readOnly>
        <FieldGroup>
          <Input defaultValue="example.com/join/2041" />
          <Button kind="secondary">Copy</Button>
        </FieldGroup>
      </Field>
    </>
  );
}

const name = (
  <Field label="Full name">
    <Input autoComplete="off" defaultValue="Omar Haddad" />
  </Field>
);
const street = (
  <Field label="Street and number">
    <Input autoComplete="off" defaultValue="12 Mill Lane" />
  </Field>
);
const zipCode = (
  <Field label="Zip code">
    <Input autoComplete="off" defaultValue="10115" />
  </Field>
);
const city = (
  <Field label="City">
    <Input autoComplete="off" defaultValue="Berlin" />
  </Field>
);
const note = (
  <Field label="Note for the driver" hint="Such as a door code, or a neighbor." optional>
    <Input />
  </Field>
);

/** An address on a phone: one field in each row, and the button fills the width. */
export function NarrowAddress(): React.ReactElement {
  return (
    <Box border="color-border-default" radius="radius-component-large" padding="spacing-component-large">
      {name}
      {street}
      {zipCode}
      {city}
      {note}
      <Button fullWidth>Save address</Button>
    </Box>
  );
}

/** The same address on a wide screen: short fields share a row, and the button is as wide as its words. */
export function WideAddress(): React.ReactElement {
  return (
    <Box isContainer>
      <Grid columns={{ base: 1, medium: 2 }} colGap="spacing-component-large">
        {name}
        {street}
        {zipCode}
        {city}
      </Grid>
      {note}
      <Inline>
        <Button>Save address</Button>
      </Inline>
    </Box>
  );
}
