/* The live examples on the page of Textarea. A test loads some for the pairs, so this file can't use `Samples`. */
import React from 'react';
import { Box } from '../../../../packages/components/src/Box';
import { Button } from '../../../../packages/components/src/Button';
import { Inline } from '../../../../packages/components/src/Inline';
import { Textarea } from '../../../../packages/components/src/Textarea';
import { Field } from './form-field';

/** The one on top. */
export function TableNote(): React.ReactElement {
  return (
    <Field label="Anything we should know?" hint="Allergies, or if you’d like to sit near the door.">
      <Textarea />
    </Field>
  );
}

export function PackingList(): React.ReactElement {
  return (
    <Field label="Packing list">
      <Textarea autoResize defaultValue={'Passport\nTickets\nPhone charger\nRain jacket'} />
    </Field>
  );
}

export function DriverNote(): React.ReactElement {
  return (
    <Field label="Note for the driver">
      <Textarea clearable defaultValue="Please ring twice." />
    </Field>
  );
}

const problem = 'The lamp arrived with a crack in the shade.';

/** For `NamedSamples`. */
export const textareaStates = [
  {
    name: 'Empty',
    sample: (
      <Field label="What happened?">
        <Textarea />
      </Field>
    ),
  },
  {
    name: 'Filled',
    sample: (
      <Field label="What happened?">
        <Textarea defaultValue={problem} />
      </Field>
    ),
  },
  {
    name: 'Error',
    sample: (
      <Field label="What happened?" error="Write a few words, so we can help.">
        <Textarea />
      </Field>
    ),
  },
  {
    name: 'Success',
    sample: (
      <Field label="What happened?" success="Thanks. That’s all we need.">
        <Textarea defaultValue={problem} />
      </Field>
    ),
  },
  {
    name: 'Read-only',
    sample: (
      <Field label="What happened?" readOnly>
        <Textarea defaultValue={problem} />
      </Field>
    ),
  },
  {
    name: 'Disabled',
    sample: (
      <Field label="What happened?" hint="Choose an order first." disabled>
        <Textarea />
      </Field>
    ),
  },
];

/** For `NamedSamples`. */
export const textareaLoading = [
  {
    name: 'Loading',
    sample: (
      <Field label="Note">
        <Textarea defaultValue="Call Omar about the keys." loading />
      </Field>
    ),
  },
  {
    name: 'Complete',
    sample: (
      <Field label="Note">
        <Textarea defaultValue="Call Omar about the keys." complete />
      </Field>
    ),
  },
  {
    name: 'Incomplete',
    sample: (
      <Field label="Note" error="We couldn’t save it. Try again.">
        <Textarea defaultValue="Call Omar about the keys." incomplete />
      </Field>
    ),
  },
];

const question = (
  <Field label="What did you like best?" hint="Two or three sentences are enough.">
    <Textarea rows={4} />
  </Field>
);

export function NarrowFeedback(): React.ReactElement {
  return (
    <Box border="color-border-default" radius="radius-component-large" padding="spacing-component-large">
      {question}
      <Button fullWidth>Send</Button>
    </Box>
  );
}

export function WideFeedback(): React.ReactElement {
  return (
    <div>
      {question}
      <Inline>
        <Button>Send</Button>
      </Inline>
    </div>
  );
}
