/* The live examples on the page of Pin code. */
import React, { useEffect, useState } from 'react';
import { Box } from '../../../../packages/components/src/Box';
import { Button } from '../../../../packages/components/src/Button';
import { Heading } from '../../../../packages/components/src/Heading';
import { Inline } from '../../../../packages/components/src/Inline';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { PinCode } from '../../../../packages/components/src/PinCode';
import { Stack } from '../../../../packages/components/src/Stack';
import { Field } from './form-field';

const RIGHT = '246810';

/** A code that is checked when the last digit is in. */
export function MessageCode(): React.ReactElement {
  const [value, setValue] = useState('');
  const [state, setState] = useState<'typing' | 'checking' | 'right' | 'wrong'>('typing');
  useEffect(() => {
    if (state !== 'checking') return undefined;
    const timer = setTimeout(() => {
      setState(value === RIGHT ? 'right' : 'wrong');
      if (value !== RIGHT) setValue('');
    }, 1000);
    return () => clearTimeout(timer);
  }, [state, value]);

  return (
    <Field
      label="Code from your message"
      error={state === 'wrong' ? 'That code doesn’t match. Try again.' : undefined}
      success={state === 'right' ? 'That’s the right code.' : undefined}
    >
      <PinCode
        length={6}
        value={value}
        onChange={(next) => {
          setValue(next);
          setState('typing');
        }}
        onComplete={() => setState('checking')}
        loading={state === 'checking'}
        readOnly={state === 'checking'}
      />
    </Field>
  );
}

/** For `NamedSamples`. */
export const pinStates = [
  {
    name: 'Empty',
    sample: (
      <Field label="Code">
        <PinCode />
      </Field>
    ),
  },
  {
    name: 'Filled',
    sample: (
      <Field label="Code">
        <PinCode defaultValue="1234" />
      </Field>
    ),
  },
  {
    name: 'Error',
    sample: (
      <Field label="Code" error="That code doesn’t match. Try again.">
        <PinCode defaultValue="1234" />
      </Field>
    ),
  },
  {
    name: 'Success',
    sample: (
      <Field label="Code" success="That’s the right code.">
        <PinCode defaultValue="1234" />
      </Field>
    ),
  },
  {
    name: 'Read-only',
    sample: (
      <Field label="Code" readOnly>
        <PinCode defaultValue="1234" />
      </Field>
    ),
  },
  {
    name: 'Disabled',
    sample: (
      <Field label="Code" hint="Ask for a code first." disabled>
        <PinCode />
      </Field>
    ),
  },
];

export function CheckingCode(): React.ReactElement {
  return (
    <Field label="Code from your message">
      <PinCode defaultValue="1234" loading readOnly />
    </Field>
  );
}

const signIn = (
  <Field label="Code from your email" hint="We sent it to mia@example.com.">
    <PinCode length={6} />
  </Field>
);

/** Signing in on a phone. The boxes get narrower, so all six stay in one row. */
export function NarrowSignIn(): React.ReactElement {
  return (
    <Box border="color-border-default" radius="radius-component-large" padding="spacing-component-large">
      {signIn}
      <Button kind="secondary" fullWidth>
        Send a new code
      </Button>
    </Box>
  );
}

/** The same page on a wide screen. The boxes keep their size, and stay at the start. */
export function WideSignIn(): React.ReactElement {
  return (
    <div>
      <Stack gap="spacing-component-large">
        <div>
          <Heading level={4} size="xsmall">
            Sign in
          </Heading>
          <Paragraph>Look in your inbox. It can take a minute.</Paragraph>
        </div>
        <div>
          {signIn}
          <Inline>
            <Button kind="secondary">Send a new code</Button>
          </Inline>
        </div>
      </Stack>
    </div>
  );
}
